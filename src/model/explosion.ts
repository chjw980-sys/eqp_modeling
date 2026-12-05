import { Vector3, type Group, type Object3D } from 'three';

export type ExplosionMove = {
  ids: readonly string[];
  offset: readonly [number,number,number];
  holdDuringTransfer?: boolean;
  shellOnly?: boolean;
};

export function createExplosion({root,shell}:{root:Group;shell:Group}, moves:readonly ExplosionMove[]) {
  const nodesById=new Map<string,Object3D>();
  const shellNodes=new Set<Object3D>();
  shell.traverse(node=>shellNodes.add(node));
  const movesForNode=(id:string,node:Object3D)=>moves.find(move=>move.ids.includes(id)&&(move.shellOnly===undefined||move.shellOnly===shellNodes.has(node)));
  const offsets=new Map<Object3D,{assembled:Vector3; delta:Vector3; holdDuringTransfer:boolean}>();
  root.traverse(node=>{
    const id=node.userData.componentId as string|undefined;
    if(!id)return;
    if(!nodesById.has(id))nodesById.set(id,node);
    const move=movesForNode(id,node);
    if(move){
      offsets.set(node,{assembled:node.position.clone(),delta:new Vector3(...move.offset),holdDuringTransfer:!!move.holdDuringTransfer});
    }
  });
  return {
    apply(amount:number, transfer:boolean) {
      for(const [node,{assembled,delta,holdDuringTransfer}] of offsets){
        node.position.copy(assembled).addScaledVector(delta,transfer&&holdDuringTransfer?0:amount);
      }
    },
    offsetFor(id:string,target=new Vector3()):Vector3 {
      target.set(0,0,0);
      let node=nodesById.get(id)??null;
      while(node){
        const move=offsets.get(node);
        if(move)target.add(node.position).sub(move.assembled);
        node=node.parent;
      }
      return target;
    },
  };
}
