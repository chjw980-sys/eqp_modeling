import { describe, expect, it } from 'vitest';
import { Box3, Mesh, Vector3 } from 'three';
import { createSemvision, semvisionParts, semvisionSources, semvisionHotspots, semvisionTransferPose } from './semvision';

describe('SEMVision representative two-port configuration',()=>{
  it('assigns every mesh to an English part with a connected evidence trail',()=>{
    const {root}=createSemvision();
    const parts=new Map(semvisionParts.map(part=>[part.id,part]));
    const meshParts=new Set<string>();
    root.traverse(node=>{
      if(!(node instanceof Mesh))return;
      let ancestor=node.parent;
      while(ancestor&&!ancestor.userData.componentId)ancestor=ancestor.parent;
      expect(ancestor).toBeTruthy();
      meshParts.add(ancestor!.userData.componentId);
    });
    expect(parts.size).toBe(semvisionParts.length);
    for(const id of meshParts)expect(parts.has(id),id).toBe(true);
    for(const part of semvisionParts){
      const ancestry=new Set<string>();
      let current:string|null=part.id;
      while(current){
        expect(ancestry.has(current)).toBe(false);
        ancestry.add(current);
        expect(parts.has(current)).toBe(true);
        current=parts.get(current)!.parent;
      }
      expect(ancestry.has('semvision')).toBe(true);
      if(part.parent)expect(root.getObjectByName(part.id),part.id).toBeTruthy();
      for(const id of part.evidence)expect(semvisionSources[id]).toBeTruthy();
    }
    for(const {id} of semvisionHotspots)expect(parts.has(id)).toBe(true);
    expect(root.getObjectByName('sv-load-ports')!.children.map(port=>port.name)).toEqual(['sv-port-a','sv-port-b']);
  });

  it('moves a 300 mm wafer through both gate openings, holds at the review stage and returns',()=>{
    const model=createSemvision();
    const lock=model.root.getObjectByName('sv-lock')!;
    const wafer=model.root.getObjectByName('sv-wafer')!;
    const size=new Box3().setFromObject(wafer).getSize(new Vector3());
    expect(size.x).toBeCloseTo(.3);
    expect(size.z).toBeCloseTo(.3);
    expect(semvisionTransferPose(.54).distanceTo(semvisionTransferPose(.69))).toBe(0);
    expect(semvisionTransferPose(0).distanceTo(semvisionTransferPose(1))).toBe(0);
    // The disk must fit between the two posts as any part of it crosses either gate.
    for(let frame=0;frame<=120;frame++){
      const time=frame/120;
      model.setProgress(time);
      const center=lock.worldToLocal(wafer.getWorldPosition(new Vector3()));
      if(Math.abs(Math.abs(center.z)-.206)<.15+.019){
        expect(Math.abs(center.x)+.15).toBeLessThan(.185-.026);
        expect(center.y).toBeGreaterThan(.931+.029/2+.0015);
        expect(center.y).toBeLessThan(1.106-.039/2-.0015);
      }
      expect(wafer.position.distanceTo(semvisionTransferPose(time))).toBeCloseTo(0);
    }
  });
});
