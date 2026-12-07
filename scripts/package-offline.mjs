import { mkdir, readFile, readdir, realpath, rm, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { equipmentCatalog } from '../src/model/equipment.ts';
import { modelPackParts, readModelPack, validateModelAsset } from '../src/model/model-pack.ts';

const repository = fileURLToPath(new URL('../', import.meta.url));
const dist = resolve(repository, 'dist');
const args=process.argv.slice(2);
const outputPath=args[0]&&!args[0].startsWith('--')?args.shift():undefined;
const internal=args[0]==='--model-pack'&&args.length===2;
if((args.length&&!internal)||(internal&&!outputPath))throw new Error('Usage: npm run package:offline -- [OUTPUT] [--model-pack MANIFEST]');
const out=resolve(outputPath??resolve(repository,'release'));
const inside=(parent,path)=>{
  const fragment=relative(parent,path);
  return !isAbsolute(fragment)&&fragment.split(/[\\/]/)[0]!=='..';
};

async function outputLocation(path){
  try {return await realpath(path);}
  catch(error){
    if(error.code!=='ENOENT')throw error;
    return resolve(await outputLocation(dirname(path)),relative(dirname(path),path));
  }
}

function glbDocument(binary,id){
  if(binary.length<20||binary.toString('ascii',0,4)!=='glTF'||binary.readUInt32LE(4)!==2||binary.readUInt32LE(8)!==binary.length||
    binary.toString('ascii',16,20)!=='JSON'||binary.readUInt32LE(12)>binary.length-20)throw new Error(`${id}: expected a valid GLB 2.0 file`);
  return JSON.parse(binary.toString('utf8',20,20+binary.readUInt32LE(12)));
}

const replacementAssets=new Map();
let manifest;
if(internal){
  const repoPath=await realpath(repository);
  const manifestPath=await realpath(resolve(args[1]));
  const output=await outputLocation(out);
  if(inside(repoPath,manifestPath)||inside(repoPath,output))throw new Error('Keep the internal manifest and output outside the viewer checkout.');
  const packDirectory=dirname(manifestPath);
  if(inside(packDirectory,output)||inside(output,packDirectory))throw new Error('Use separate directories for the input pack and the offline output.');
  const existing=await readdir(out).catch(error=>{if(error.code==='ENOENT')return [];throw error;});
  if(existing.length)throw new Error('Choose a new or empty directory for internal output.');
  manifest=readModelPack(JSON.parse((await readFile(manifestPath,'utf8')).replace(/^\uFEFF/,'')));
  for(const equipment of equipmentCatalog){
    const {id}=equipment;
    const entry=manifest.equipment[id];
    if(!entry)continue;
    let geometry;
    if(entry.glb){
      const path=await realpath(resolve(packDirectory,entry.glb));
      if(!inside(packDirectory,path)||inside(repoPath,path))throw new Error(`${id}: GLB must stay within the separate input pack.`);
      const bytes=await readFile(path);
      geometry=validateModelAsset(glbDocument(bytes,id),id,entry.transfer);
      if(entry.transfer&&!geometry.has(equipment.waferPartId))throw new Error(`${id}: include the ${equipment.waferPartId} component for transfer.`);
      replacementAssets.set(id,bytes);
    }
    const ids=new Set(modelPackParts(equipment.parts,entry,geometry).map(part=>part.id));
    const mappedIds=[...(entry.hotspots??[]).map(marker=>marker.id),...(entry.explosion??[]).flatMap(move=>move.ids)];
    for(const part of mappedIds)if(!ids.has(part)||(geometry&&!geometry.has(part)))throw new Error(`${id}: no matching component for ${part}`);
  }
}
await mkdir(out,{recursive:true});

const input = await readFile(resolve(dist,'index.html'),'utf8');
const jsTag = /<script\s+[^>]*src="(\.\/assets\/[^"]+\.js)"[^>]*><\/script>/;
const cssTag = /<link\s+[^>]*href="(\.\/assets\/[^"]+\.css)"[^>]*>/;
const js = input.match(jsTag)?.[1];
const css = input.match(cssTag)?.[1];
if (!js || !css) throw new Error('Expected a single local JavaScript and CSS bundle.');
const [code,style] = await Promise.all([readFile(resolve(dist,js),'utf8'),readFile(resolve(dist,css),'utf8')]);
const policy = `default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; connect-src ${internal?'blob:':"'none'"}; font-src 'none'; base-uri 'none'; form-action 'none'`;
const payload=manifest?`<script>window.oneViewModelPack=${JSON.stringify({manifest,assets:Object.fromEntries(
  [...replacementAssets].map(([id,bytes])=>[id,bytes.toString('base64')]),
)}).replace(/</g,'\\u003c')}</script>\n`:'';
const html=input
  .replace('<meta charset="UTF-8" />',`<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${policy}">`)
  .replace(jsTag,'')
  .replace(cssTag,()=>`<style>${style}</style>`)
  .replace('</body>',()=>`${payload}<script type="module">${code.replace(/<\/script/gi,'<\\/script')}</script>\n</body>`);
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
  {name:'CG6300-visualization.glb', id:'cg6300', variant:'installed'},
  {name:'CG6300-FOUP.glb', id:'cg6300', variant:'loaded'},
  {name:'SEMVision-G6-G7.glb', id:'semvision', variant:'two-port-family-reference'},
  {name:'VeritySEM-6i.glb', id:'verity', variant:'verity-6i-300mm-three-port'},
].filter(model=>model.variant!=='loaded'||!replacementAssets.has(model.id));
const exportedParts=new Map();
for (const {name,id,variant} of models) {
  const replacement=replacementAssets.get(id);
  if(replacement){
    await writeFile(resolve(out,name),replacement);
    console.log(`${name}: internal GLB`);
    continue;
  }
  const machine=equipmentCatalog.find(item=>item.id===id).createModel();
  machine.setPresentation?.(variant);
  const {root}=machine;
  root.userData={...root.userData,equipmentId:id,variantId:variant,units:'m',up:'Y',front:'+Z',status:'Mixed / visualization only'};
  const binary=Buffer.from(await new GLTFExporter().parseAsync(root,{binary:true}));
  const chunk=glbDocument(binary,name);
  if(chunk.buffers.some(buffer=>buffer.uri)) throw new Error(`External dependency in ${name}`);
  const mapped=exportedParts.get(id)??new Set();
  for(const node of chunk.nodes)if(node.extras?.componentId)mapped.add(node.extras.componentId);
  exportedParts.set(id,mapped);
  await writeFile(resolve(out,name),binary);
  console.log(`${name}: ${chunk.nodes.length} nodes`);
}
for(const {id,parts} of equipmentCatalog) {
  if(replacementAssets.has(id))continue;
  const missing=parts.filter(part=>part.parent&&!exportedParts.get(id).has(part.id));
  if(missing.length)throw new Error(`Missing ${id} geometry: ${missing.map(part=>part.id).join(', ')}`);
}

const names=['three','react','react-dom','scheduler'];
const licenses=await Promise.all(names.map(async (name)=>{
  const pkg=JSON.parse(await readFile(resolve(repository,'node_modules',name,'package.json'),'utf8'));
  return `## ${name} ${pkg.version}\n\n${await readFile(resolve(repository,'node_modules',name,'LICENSE'),'utf8')}`;
}));
await writeFile(resolve(out,'THIRD-PARTY-NOTICES.md'),'# Included runtime licenses\n\n'+licenses.join('\n\n'));
const documents=internal?['INTERNAL-BUILD.md']:['OFFLINE-README.md','ONEVIEW-VALIDATION.md'];
for(const name of ['CG6300-P1.md','SEMVISION-P1.md','VERITY-P1.md']){
  await rm(resolve(out,name),{force:true});
}
if(internal){
  const modes=equipmentCatalog.map(({id,title})=>`- ${title} · ${replacementAssets.has(id)?'사내 GLB':manifest.equipment[id]?'사내 사양 / 공개 GLB':'공개 예제'}`);
  await writeFile(resolve(out,documents[0]),'# 사내 전용 Equipment 3D OneView\n\n`Equipment-3D-OneView.html`을 데스크톱 Chrome 또는 Edge에서 엽니다. 사내 사양과 모델은 HTML에 포함되어 있습니다.\n\n'+modes.join('\n')+'\n');
}else for(const name of documents)await writeFile(resolve(out,name),await readFile(resolve(repository,'docs',name)));
const checks=[viewerName,...models.map(model=>model.name),...documents,'THIRD-PARTY-NOTICES.md'];
const checksums=await Promise.all(checks.map(async(name)=>`${createHash('sha256').update(await readFile(resolve(out,name))).digest('hex')}  ${name}`));
await writeFile(resolve(out,'SHA256SUMS.txt'),checksums.join('\n')+'\n');
console.log(`Offline viewer and ${models.length} static GLBs in ${out}`);
