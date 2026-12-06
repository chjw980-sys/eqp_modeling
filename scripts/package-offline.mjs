import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { createMachine } from '../src/model/machine.ts';
import { createSemvision, semvisionParts } from '../src/model/semvision.ts';
import { createVerity, verityParts } from '../src/model/verity.ts';
import { parts as cg6300Parts } from '../src/model/parts.ts';

const repository = fileURLToPath(new URL('../', import.meta.url));
const dist = resolve(repository, 'dist');
const out = resolve(process.argv[2] ?? resolve(repository,'release'));
await mkdir(out,{recursive:true});

const input = await readFile(resolve(dist,'index.html'),'utf8');
const jsTag = /<script\s+[^>]*src="(\.\/assets\/[^"]+\.js)"[^>]*><\/script>/;
const cssTag = /<link\s+[^>]*href="(\.\/assets\/[^"]+\.css)"[^>]*>/;
const js = input.match(jsTag)?.[1];
const css = input.match(cssTag)?.[1];
if (!js || !css) throw new Error('Expected a single local JavaScript and CSS bundle.');
const [code,style] = await Promise.all([readFile(resolve(dist,js),'utf8'),readFile(resolve(dist,css),'utf8')]);
const policy = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; connect-src 'none'; font-src 'none'; base-uri 'none'; form-action 'none'";
const html=input
  .replace('<meta charset="UTF-8" />',`<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${policy}">`)
  .replace(jsTag,'')
  .replace(cssTag,()=>`<style>${style}</style>`)
  .replace('</body>',()=>`<script type="module">${code.replace(/<\/script/gi,'<\\/script')}</script>\n</body>`);
if (/<(?:script|link)\b[^>]*(?:src|href)=/i.test(html)) throw new Error('Standalone HTML still refers to another file.');
const viewerName='Equipment-3D-OneView.html';
await writeFile(resolve(out,viewerName),html);

// The model has no textures, so the exporter needs only the Blob-to-buffer FileReader operation.
class BufferReader {
  result;
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buffer)=>{this.result=buffer;this.onloadend?.();},(error)=>this.onerror?.(error));
  }
}
globalThis.FileReader ??= BufferReader;
const models = [
  {name:'CG6300-visualization.glb', factory:createMachine, id:'cg6300', variant:'installed'},
  {name:'CG6300-FOUP.glb', factory:createMachine, id:'cg6300', variant:'loaded'},
  {name:'SEMVision-G6-G7.glb', factory:createSemvision, id:'semvision', variant:'two-port-family-reference'},
  {name:'VeritySEM-6i.glb', factory:createVerity, id:'verity', variant:'verity-6i-300mm-three-port'},
];
const exportedParts=new Map();
for (const {name,factory,id,variant} of models) {
  const machine=factory();
  machine.setPresentation?.(variant);
  const {root}=machine;
  root.userData={...root.userData,equipmentId:id,variantId:variant,units:'m',up:'Y',front:'+Z',status:'Mixed / visualization only'};
  const binary=Buffer.from(await new GLTFExporter().parseAsync(root,{binary:true}));
  if(binary.toString('ascii',0,4)!=='glTF'||binary.readUInt32LE(8)!==binary.length) throw new Error(`Invalid GLB header in ${name}`);
  const chunk=JSON.parse(binary.toString('utf8',20,20+binary.readUInt32LE(12)));
  if(chunk.buffers.some(buffer=>buffer.uri)) throw new Error(`External dependency in ${name}`);
  const mapped=exportedParts.get(id)??new Set();
  for(const node of chunk.nodes)if(node.extras?.componentId)mapped.add(node.extras.componentId);
  exportedParts.set(id,mapped);
  await writeFile(resolve(out,name),binary);
  console.log(`${name}: ${chunk.nodes.length} nodes`);
}
for(const [id,parts] of [['cg6300',cg6300Parts],['semvision',semvisionParts],['verity',verityParts]]) {
  const missing=parts.filter(part=>part.parent&&!exportedParts.get(id).has(part.id));
  if(missing.length)throw new Error(`Missing ${id} geometry: ${missing.map(part=>part.id).join(', ')}`);
}

const names=['three','react','react-dom','scheduler'];
const licenses=await Promise.all(names.map(async (name)=>{
  const pkg=JSON.parse(await readFile(resolve(repository,'node_modules',name,'package.json'),'utf8'));
  return `## ${name} ${pkg.version}\n\n${await readFile(resolve(repository,'node_modules',name,'LICENSE'),'utf8')}`;
}));
await writeFile(resolve(out,'THIRD-PARTY-NOTICES.md'),'# Included runtime licenses\n\n'+licenses.join('\n\n'));
const documents=['OFFLINE-README.md','ONEVIEW-VALIDATION.md'];
for(const name of ['CG6300-P1.md','SEMVISION-P1.md','VERITY-P1.md']){
  await rm(resolve(out,name),{force:true});
}
for(const name of documents)await writeFile(resolve(out,name),await readFile(resolve(repository,'docs',name)));
const checks=[viewerName,...models.map(model=>model.name),...documents,'THIRD-PARTY-NOTICES.md'];
const checksums=await Promise.all(checks.map(async(name)=>`${createHash('sha256').update(await readFile(resolve(out,name))).digest('hex')}  ${name}`));
await writeFile(resolve(out,'SHA256SUMS.txt'),checksums.join('\n')+'\n');
console.log(`Offline viewer and ${models.length} static GLBs in ${out}`);
