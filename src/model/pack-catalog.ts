import { AnimationMixer, LoopOnce, Mesh, MeshBasicMaterial, MeshStandardMaterial, PropertyBinding, Vector3, type Object3D } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { equipmentCatalog, type Equipment } from './equipment';
import { layerNames, modelPackParts, readModelPack, type PackTransfer } from './model-pack.ts';

declare global {
  interface Window { oneViewModelPack?:{manifest:unknown;assets:Record<string,string>}; }
}

function sampleTransfer(transfer:PackTransfer,time:number){
  const nextIndex=transfer.frames.findIndex(frame=>frame.at>time);
  const next=transfer.frames[nextIndex];
  const current=transfer.frames.at(nextIndex===-1?-1:Math.max(0,nextIndex-1))!;
  const ratio=next?(time-current.at)/(next.at-current.at):0;
  return {
    position:new Vector3(...current.position).lerp(new Vector3(...(next??current).position),ratio),
    status:{support:current.support,atmosphere:current.atmosphere+((next??current).atmosphere-current.atmosphere)*ratio,
      vacuum:current.vacuum+((next??current).vacuum-current.vacuum)*ratio},
  };
}

function modelLayers(scene:Object3D){
  const layerGroup=scene.children.length===1&&!layerNames.some(name=>PropertyBinding.sanitizeNodeName(name)===scene.children[0].name)?scene.children[0]:scene;
  return layerNames.map(name=>{
    const layer=layerGroup.children.find(node=>node.name===PropertyBinding.sanitizeNodeName(name));
    if(!layer)throw new Error(`Missing GLB layer ${name}`);
    return layer;
  });
}

export async function loadEquipmentCatalog():Promise<Equipment[]>{
  const payload=window.oneViewModelPack;
  if(!payload)return equipmentCatalog;
  delete window.oneViewModelPack;
  const pack=readModelPack(payload.manifest);
  return Promise.all(equipmentCatalog.map(async equipment=>{
    const {id}=equipment;
    const entry=pack.equipment[id];
    if(!entry)return equipment;

    if(!entry.glb){
      const parts=modelPackParts(equipment.parts,entry);
      return {...equipment,parts,partById:new Map(parts.map(part=>[part.id,part])),
        hotspots:entry.hotspots??equipment.hotspots,explosionMoves:entry.explosion??equipment.explosionMoves,hasModelPack:true};
    }

    const binary=atob(payload.assets[id]);
    const bytes=new Uint8Array(binary.length);
    for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
    const gltf=await new GLTFLoader().parseAsync(bytes.buffer,'');
    const geometry=new Set<string>();
    gltf.scene.traverse(node=>{
      if(typeof node.userData.componentId==='string')geometry.add(node.userData.componentId);
      if(node instanceof Mesh){
        node.castShadow=true;node.receiveShadow=true;
        if(node.material instanceof MeshBasicMaterial){
          const {color,map,opacity,transparent,side,alphaTest}=node.material;
          node.material=new MeshStandardMaterial({color,map,opacity,transparent,side,alphaTest});
        }
      }
    });
    const parts=modelPackParts(equipment.parts,entry,geometry);
    const partById=new Map(parts.map(part=>[part.id,part]));
    const [,,interior,concept]=modelLayers(gltf.scene);
    const interiorRoots=new Set<string>();
    for(const layer of [interior,concept])layer.traverse(node=>{
      const id=node.userData.componentId as string|undefined;
      if(id)interiorRoots.add(id);
    });
    const transfer=entry.transfer;
    const clip=transfer&&gltf.animations.find(animation=>animation.name===transfer.clip);
    if(transfer&&!clip)throw new Error(`${id}: GLB animation ${transfer.clip} is missing`);
    return {...equipment,parts,partById,hasModelPack:true,hasPresentation:false,hasReplacementGeometry:true,
      interiorRoots:[...interiorRoots],hotspots:entry.hotspots??[],explosionMoves:entry.explosion??[],hasTransfer:!!clip,
      transferDuration:transfer?.durationSeconds??equipment.transferDuration,
      transferStages:transfer?.stages.map(stage=>stage.label)??[],stageStarts:transfer?.stages.map(stage=>stage.at)??[],
      transferPose:transfer?(time:number)=>sampleTransfer(transfer,time).position:equipment.transferPose,
      transferStatus:transfer?(time:number)=>sampleTransfer(transfer,time).status:equipment.transferStatus,
      createModel:()=>{
        const root=clone(gltf.scene);
        const [shell,fixed,interior,concept]=modelLayers(root);
        let wafer:Object3D|undefined;
        root.traverse(node=>{if(node.userData.componentId===equipment.waferPartId)wafer=node;});
        const mixer=clip&&new AnimationMixer(root);
        const action=mixer&&clip&&mixer.clipAction(clip).setLoop(LoopOnce,1).play();
        if(action)action.clampWhenFinished=true;
        return {root,shell,fixed,interior,concept,setProgress(progress:number,reveal=true,demonstrating=true){
          if(action&&mixer&&clip){action.paused=false;mixer.setTime(demonstrating&&reveal?progress*clip.duration:0);}
          if(wafer&&clip)wafer.visible=demonstrating;
        }};
      },
    };
  }));
}
