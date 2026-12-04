import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { createMachine } from '../src/model/machine.ts';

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
await writeFile(resolve(out,'CG6300-OneView.html'),html);

// The model has no textures, so the exporter needs only the Blob-to-buffer FileReader operation.
class BufferReader {
  result;
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buffer)=>{this.result=buffer;this.onloadend?.();},(error)=>this.onerror?.(error));
  }
}
globalThis.FileReader ??= BufferReader;
const {root}=createMachine();
root.userData = {equipmentId:'hitachi-cg6300', variantId:'public-i-reference', units:'m', up:'Y', front:'+Z', status:'Mixed / visualization only'};
const glb = Buffer.from(await new GLTFExporter().parseAsync(root,{binary:true}));
if (glb.toString('ascii',0,4)!=='glTF'||glb.readUInt32LE(8)!==glb.length) throw new Error('Invalid GLB header.');
const chunk=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
if (chunk.buffers.some((buffer)=>buffer.uri)||!chunk.nodes.some((node)=>node.extras?.componentId==='load-port-assembly')) {
  throw new Error('GLB component mapping or asset packaging is incomplete.');
}
await writeFile(resolve(out,'CG6300-visualization.glb'),glb);

const names=['three','react','react-dom','scheduler'];
const licenses=await Promise.all(names.map(async (name)=>{
  const pkg=JSON.parse(await readFile(resolve(repository,'node_modules',name,'package.json'),'utf8'));
  return `## ${name} ${pkg.version}\n\n${await readFile(resolve(repository,'node_modules',name,'LICENSE'),'utf8')}`;
}));
await writeFile(resolve(out,'THIRD-PARTY-NOTICES.md'),'# Included runtime licenses\n\n'+licenses.join('\n\n'));
await writeFile(resolve(out,'CG6300-P1.md'),await readFile(resolve(repository,'docs/CG6300-P1.md')));
await writeFile(resolve(out,'CG6300-VALIDATION.md'),await readFile(resolve(repository,'docs/CG6300-VALIDATION.md')));
await writeFile(resolve(out,'OFFLINE-README.md'),await readFile(resolve(repository,'docs/OFFLINE-README.md')));
const checks=['CG6300-OneView.html','CG6300-visualization.glb','CG6300-P1.md','CG6300-VALIDATION.md','OFFLINE-README.md','THIRD-PARTY-NOTICES.md'];
const checksums=await Promise.all(checks.map(async(name)=>`${createHash('sha256').update(await readFile(resolve(out,name))).digest('hex')}  ${name}`));
await writeFile(resolve(out,'SHA256SUMS.txt'),checksums.join('\n')+'\n');
console.log(`Offline output at ${out}: ${glb.length} bytes GLB, ${chunk.nodes.length} nodes.`);
