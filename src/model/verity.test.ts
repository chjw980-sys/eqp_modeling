import { Box3, Object3D, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { createVerity, verityHotspots, verityParts, veritySources, verityTransferPose } from './verity';

describe('VeritySEM 6i 300 mm',()=>{
  it('maps every part to geometry, public evidence and a tree rooted at VeritySEM',()=>{
    const {root}=createVerity();
    const catalog=new Map(verityParts.map(part=>[part.id,part]));
    const ids=new Set<string>();
    root.traverse(node=>{if(node.userData.componentId)ids.add(node.userData.componentId);});
    expect(catalog.size).toBe(verityParts.length);
    for(const item of verityParts){
      if(item.parent)expect(ids.has(item.id),item.label).toBe(true);
      const seen=new Set([item.id]);let current=item;
      while(current.parent){
        expect(seen.has(current.parent)).toBe(false);
        current=catalog.get(current.parent)!;seen.add(current.id);
      }
      expect(current.id).toBe('verity');
      expect(item.evidence.length).toBeGreaterThan(0);
      for(const source of item.evidence)expect(veritySources[source]?.url).toMatch(/^https:/);
    }
    for(const point of verityHotspots)expect(catalog.has(point.id)).toBe(true);
  });
  it('models three independent FOUP load ports and keeps the review bay in the interior layer',()=>{
    const {fixed,interior,shell}=createVerity();
    const ports=fixed.getObjectByName('v-load')!.children.filter(node=>node.name.startsWith('v-port-'));
    expect(ports.map(node=>node.name)).toEqual(['v-port-a','v-port-b','v-port-c']);
    expect(new Set(ports.map(node=>node.position.x)).size).toBe(3);
    expect(['a','b','c'].map(id=>shell.getObjectByName('v-foup-'+id)?.name)).toEqual(['v-foup-a','v-foup-b','v-foup-c']);
    expect(interior.getObjectByName('v-metrology')).toBeInstanceOf(Object3D);
    expect(shell.getObjectByName('v-metrology')).toBeUndefined();
  });
  it('carries the 300 mm wafer through the slot, dwells at the stage and returns to Load Port A',()=>{
    const model=createVerity(), wafer=model.concept.getObjectByName('v-wafer')!;
    const size=new Box3().setFromObject(wafer).getSize(new Vector3());
    expect(size.x).toBeCloseTo(.3,2);expect(size.z).toBeCloseTo(.3,2);
    const slot=model.interior.getObjectByName('v-slit')!, stage=model.interior.getObjectByName('v-stage')!;
    expect(verityTransferPose(.35).distanceTo(slot.getWorldPosition(new Vector3()))).toBeCloseTo(0);
    const chuckCenter=stage.getWorldPosition(new Vector3()).setY(1.065);
    expect(verityTransferPose(.54).distanceTo(chuckCenter)).toBeCloseTo(0);
    expect(verityTransferPose(.54).distanceTo(verityTransferPose(.69))).toBeCloseTo(0,12);
    for(const t of [0,.15,.35,.54,.69,.82,1]){
      model.setProgress(t);expect(wafer.position.distanceTo(verityTransferPose(t))).toBeCloseTo(0);
    }
    expect(wafer.position.distanceTo(verityTransferPose(0))).toBeCloseTo(0,12);
  });
});
