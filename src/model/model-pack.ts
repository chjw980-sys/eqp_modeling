import type { Part } from './parts.ts';
import type { ExplosionMove } from './explosion.ts';

export const modelIds=['cg6300','semvision','verity'] as const;
export type ModelId=(typeof modelIds)[number];
export const layerNames=['Exterior Shell','Exterior Details','Interior Assemblies','Concept Motion'] as const;
export const supportNames=['FOUP','ETU Arm','Load Lock Wafer Support','ITU Arm','Chamber Stage'] as const;
export type Point=[number,number,number];
export type Spec={label:string;value:string;source?:string};
type PartOverride=Partial<Pick<Part,'parent'|'label'|'confidence'|'note'>> & {specs?:Spec[]};
type TransferFrame={at:number;position:Point;support:(typeof supportNames)[number];atmosphere:number;vacuum:number};
export type PackTransfer={clip:string;durationSeconds:number;stages:{label:string;at:number}[];frames:TransferFrame[]};
export type EquipmentOverride={glb?:string;parts?:Record<string,PartOverride>;hotspots?:{id:string;anchor:Point}[];explosion?:ExplosionMove[];transfer?:PackTransfer};
export type ModelPack={schemaVersion:1;equipment:Partial<Record<ModelId,EquipmentOverride>>};

function fail(path:string,requirement:string):never {throw new Error(`${path}: ${requirement}`);}
function record(value:unknown,path:string):Record<string,unknown>{
  if(value===null||typeof value!=='object'||Array.isArray(value))fail(path,'expected an object');
  return value as Record<string,unknown>;
}
function list(value:unknown,path:string):unknown[]{
  if(!Array.isArray(value))fail(path,'expected an array');
  return value;
}
function requiredText(value:unknown,path:string):string{
  if(typeof value!=='string'||!value.trim())fail(path,'expected non-empty text');
  return value;
}
function tuple(value:unknown,path:string):Point{
  if(!Array.isArray(value)||value.length!==3||!value.every(Number.isFinite))fail(path,'expected three finite coordinates in meters');
  return value as Point;
}
function fraction(value:unknown,path:string):number{
  if(typeof value!=='number'||!Number.isFinite(value)||value<0||value>1)fail(path,'expected a number between 0 and 1');
  return value;
}
function ordered(positions:number[],path:string,last?:number){
  if(positions.length<2||positions[0]!==0||(last!==undefined&&positions.at(-1)!==last)||positions.some((value,i)=>i>0&&value<=positions[i-1]))
    fail(path,last===undefined?'expected increasing positions starting at 0':'expected increasing positions from 0 to 1');
}

function readTransfer(input:unknown,path:string):PackTransfer{
  const {clip,durationSeconds,stages,frames}=record(input,path);
  if(typeof durationSeconds!=='number'||!Number.isFinite(durationSeconds)||durationSeconds<=0)fail(`${path}.durationSeconds`,'expected a positive number');
  const parsedStages=list(stages,`${path}.stages`).map((entry,i)=>{
    const key=`${path}.stages[${i}]`;
    const {label,at}=record(entry,key);
    return {label:requiredText(label,`${key}.label`),at:fraction(at,`${key}.at`)};
  });
  const parsedFrames=list(frames,`${path}.frames`).map((entry,i)=>{
    const key=`${path}.frames[${i}]`;
    const {at,position,support,atmosphere,vacuum}=record(entry,key);
    if(!supportNames.includes(support as TransferFrame['support']))fail(`${key}.support`,'unknown wafer support');
    return {at:fraction(at,`${key}.at`),position:tuple(position,`${key}.position`),support:support as TransferFrame['support'],
      atmosphere:fraction(atmosphere,`${key}.atmosphere`),vacuum:fraction(vacuum,`${key}.vacuum`)};
  });
  ordered(parsedStages.map(stage=>stage.at),`${path}.stages`);
  ordered(parsedFrames.map(frame=>frame.at),`${path}.frames`,1);
  return {clip:requiredText(clip,`${path}.clip`),durationSeconds,stages:parsedStages,frames:parsedFrames};
}

export function readModelPack(input:unknown):ModelPack{
  const root=record(input,'manifest');
  if(root.schemaVersion!==1)fail('manifest.schemaVersion','expected version 1');
  const equipment:ModelPack['equipment']={};
  const entries=Object.entries(record(root.equipment,'manifest.equipment'));
  if(!entries.length)fail('manifest.equipment','include at least one equipment override');
  for(const [id,raw] of entries){
    if(!modelIds.includes(id as ModelId))fail('manifest.equipment',`unknown equipment ${id}`);
    const input=record(raw,id);
    const entry:EquipmentOverride={};
    if(input.glb!==undefined){
      const file=requiredText(input.glb,`${id}.glb`);
      if(!/^(?:[\w-]+\/)*[\w.-]+\.glb$/i.test(file))fail(`${id}.glb`,'expected a relative .glb path within the pack');
      entry.glb=file;
    }
    if(input.parts!==undefined){
      entry.parts=Object.fromEntries(Object.entries(record(input.parts,`${id}.parts`)).map(([key,raw])=>{
        if(!/^[a-z][a-z0-9-]*$/.test(key))fail(`${id}.parts`,'invalid component ID');
        const path=`${id}.parts.${key}`;
        const {parent,label,note,confidence,specs}=record(raw,path);
        const part:PartOverride={};
        if(parent!==undefined)part.parent=parent===null?null:requiredText(parent,`${path}.parent`);
        if(label!==undefined)part.label=requiredText(label,`${path}.label`);
        if(note!==undefined)part.note=requiredText(note,`${path}.note`);
        if(confidence!==undefined){
          if(confidence!=='Observed'&&confidence!=='Mixed'&&confidence!=='Concept / Inferred')fail(`${path}.confidence`,'unknown evidence state');
          part.confidence=confidence;
        }
        if(specs!==undefined)part.specs=list(specs,`${path}.specs`).map((raw,i)=>{
          const field=`${path}.specs[${i}]`;
          const spec=record(raw,field);
          return {label:requiredText(spec.label,`${field}.label`),value:requiredText(spec.value,`${field}.value`),
            ...(spec.source===undefined?{}:{source:requiredText(spec.source,`${field}.source`)})};
        });
        return [key,part];
      }));
    }
    if(input.hotspots!==undefined)entry.hotspots=list(input.hotspots,`${id}.hotspots`).map(raw=>{
      const {id:part,anchor}=record(raw,`${id}.hotspots`);
      return {id:requiredText(part,`${id}.hotspots.id`),anchor:tuple(anchor,`${id}.hotspots.anchor`)};
    });
    if(input.explosion!==undefined)entry.explosion=list(input.explosion,`${id}.explosion`).map(raw=>{
      const {ids,offset,holdDuringTransfer,shellOnly}=record(raw,`${id}.explosion`);
      for(const flag of [holdDuringTransfer,shellOnly])if(flag!==undefined&&typeof flag!=='boolean')fail(`${id}.explosion`,'expected boolean options');
      return {ids:list(ids,`${id}.explosion.ids`).map(id=>requiredText(id,'explosion component ID')),offset:tuple(offset,`${id}.explosion.offset`),
        holdDuringTransfer:holdDuringTransfer as boolean|undefined,shellOnly:shellOnly as boolean|undefined};
    });
    if(input.transfer!==undefined){
      if(!entry.glb)fail(`${id}.transfer`,'requires a replacement GLB with the matching animation');
      entry.transfer=readTransfer(input.transfer,`${id}.transfer`);
    }
    equipment[id as ModelId]=entry;
  }
  return {schemaVersion:1,equipment};
}

export function modelPackParts(defaults:Part[],entry:EquipmentOverride,geometry?:Set<string>):Part[]{
  const root=defaults[0].id;
  const parts=new Map(defaults.map(part=>[part.id,part]));
  for(const [id,changes] of Object.entries(entry.parts??{})){
    const previous=parts.get(id);
    if(previous&&!geometry&&changes.parent!==undefined&&changes.parent!==previous.parent)fail(id,'reparenting requires a replacement GLB');
    if(!previous&&(!geometry?.has(id)||!changes.parent||!changes.label||!changes.confidence||!changes.note))
      fail(id,'a new part requires matching GLB geometry, parent, label, confidence and note');
    parts.set(id,{...previous,...changes,id} as Part);
  }
  if(parts.get(root)?.parent!==null)fail(root,'root part must have a null parent');
  const kept=geometry?new Set([root,...geometry]):new Set(parts.keys());
  for(const id of kept){
    const visited=new Set([id]);
    let part=parts.get(id);
    while(part?.parent){
      const parent=part.parent;
      if(visited.has(parent))fail(id,'part hierarchy contains a cycle');
      visited.add(parent);
      kept.add(parent);
      part=parts.get(parent);
    }
    if(part?.id!==root)fail(id,'missing part metadata or parent');
  }
  for(const id of Object.keys(entry.parts??{}))if(!kept.has(id))fail(id,'spec part is absent from the GLB');
  return [...parts.values()].filter(part=>kept.has(part.id));
}

export function validateModelAsset(document:unknown,id:string,transfer?:PackTransfer){
  const gltf=record(document,id);
  for(const key of ['buffers','images']){
    for(const value of list(gltf[key]??[],`${id}.${key}`)){
      const item=record(value,`${id}.${key}`);
      if(item.uri!==undefined)fail(id,'GLB buffers and images must be embedded');
    }
  }
  const unsupported=['KHR_draco_mesh_compression','EXT_meshopt_compression','KHR_texture_basisu'];
  if(list(gltf.extensionsUsed??[],`${id}.extensionsUsed`).some(extension=>unsupported.includes(String(extension))))
    fail(id,'export the GLB without Draco, Meshopt or Basis compression');
  const nodes=list(gltf.nodes,`${id}.nodes`).map(value=>record(value,id));
  const scene=record(list(gltf.scenes,`${id}.scenes`)[Number(gltf.scene??0)],`${id}.scene`);
  let roots=list(scene.nodes,`${id}.scene.nodes`).map(index=>nodes[Number(index)]);
  if(roots.length===1&&!layerNames.includes(roots[0]?.name as (typeof layerNames)[number]))
    roots=list(roots[0]?.children??[],`${id}.root.children`).map(index=>nodes[Number(index)]);
  const missing=layerNames.filter(layer=>roots.filter(node=>node?.name===layer).length!==1);
  if(missing.length)fail(id,`expected exactly one scene layer named ${missing.join(', ')}`);
  const ids=new Set<string>();
  function visit(index:number,ancestors=new Set<number>()){
    if(!nodes[index]||ancestors.has(index))fail(id,'invalid GLB node hierarchy');
    const node=nodes[index];
    const component=record(node.extras??{},`${id}.extras`).componentId;
    if(component!==undefined)ids.add(requiredText(component,`${id}.componentId`));
    const next=new Set([...ancestors,index]);
    for(const child of list(node.children??[],`${id}.children`))visit(Number(child),next);
  }
  for(const index of list(scene.nodes,`${id}.scene.nodes`))visit(Number(index));
  if(!ids.size)fail(id,'GLB needs tagged nodes with extras.componentId');
  if(!list(gltf.meshes??[],`${id}.meshes`).length)fail(id,'GLB needs at least one mesh');
  if(transfer&&!list(gltf.animations??[],`${id}.animations`).some(clip=>record(clip,id).name===transfer.clip))
    fail(`${id}.transfer.clip`,`no GLB animation named ${transfer.clip}`);
  return ids;
}
