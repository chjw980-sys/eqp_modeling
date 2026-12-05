import { describe, expect, it } from 'vitest';
import { Box3, Object3D, Vector3 } from 'three';
import { createMachine, transferPose, waferDiameter } from './machine';
import { parts, partById, sourceLinks } from './parts';

describe('production CG6300 model', () => {
  it('maps every part and its evidence to a selectable model group', () => {
    const {root}=createMachine();
    const groups=new Set<string>();
    root.traverse((node)=>{if(node.userData.componentId)groups.add(node.userData.componentId);});
    expect(partById.size).toBe(parts.length);
    for(const part of parts){
      const lineage=new Set<string>();
      let id:string|null=part.id;
      while(id){
        expect(lineage.has(id)).toBe(false);
        lineage.add(id);
        expect(partById.has(id)).toBe(true);
        id=partById.get(id)!.parent;
      }
      expect(lineage.has('cg6300')).toBe(true);
      if(part.parent)expect(groups.has(part.id),part.label).toBe(true);
      for(const source of part.evidence)expect(sourceLinks[source],source).toBeDefined();
    }
  });

  it('contains three independent ports with separated interior and concept groups', () => {
    const model=createMachine();
    const bank=model.root.getObjectByName('load-port-assembly')!;
    expect(bank.children.map(({name})=>name)).toEqual(['load-port-a','load-port-b','load-port-c']);
    expect(model.interior.getObjectByName('sem-column')).toBeInstanceOf(Object3D);
    expect(model.shell.getObjectByName('sem-column')).toBeUndefined();
    expect(model.concept.getObjectByName('wafer-transfer-robot')).toBeInstanceOf(Object3D);
  });

  it('keeps the electrical cabinet outside the main body and routes the wafer through the load lock', () => {
    const {root, fixed, interior}=createMachine();
    const main=new Box3().setFromObject(fixed.getObjectByName('enclosure')!);
    const cabinet=new Box3().setFromObject(root.getObjectByName('rear-cabinet')!);
    cabinet.union(new Box3().setFromObject(fixed.getObjectByName('cabinet-enclosure')!));
    expect(cabinet.min.x-main.max.x).toBeGreaterThan(.1);

    const handling=interior.getObjectByName('wafer-handling')!;
    const lock=handling.getObjectByName('load-lock')!;
    expect(new Box3().setFromObject(lock).containsPoint(transferPose(.35))).toBe(true);
  });

  it('switches the upper facade and three docked carriers as one presentation', () => {
    const {shell,setPresentation}=createMachine();
    const visible=(id:string)=>{
      let object:Object3D|null=shell.getObjectByName(id)!;
      expect(object).toBeTruthy();
      while(object){if(!object.visible)return false;object=object.parent;}
      return true;
    };
    const carriers=['foup-a','foup-b','foup-c'];
    for(const variant of ['installed','loaded','installed'] as const) {
      setPresentation(variant);
      const loaded=variant==='loaded';
      expect(carriers.map(visible)).toEqual([loaded,loaded,loaded]);
      expect(visible('upper-fascia')).toBe(loaded);
      expect(visible('front-mesh')).toBe(!loaded);
      expect(visible('roof-beacon')).toBe(!loaded);
    }
  });

  it('returns the wafer to its dock and keeps the known wafer size', () => {
    const model=createMachine();
    const wafer=model.root.getObjectByName('wafer')!;
    const size=new Vector3();
    new Box3().setFromObject(wafer).getSize(size);
    expect(size.x).toBeCloseTo(waferDiameter,2);
    expect(size.z).toBeCloseTo(waferDiameter,2);
    expect(transferPose(0).distanceTo(transferPose(1))).toBeCloseTo(0);
    expect(transferPose(.54).distanceTo(transferPose(.69))).toBeCloseTo(0);
    model.setProgress(.54);
    expect(wafer.position.distanceTo(transferPose(.54))).toBeCloseTo(0);
    model.setProgress(1);
    expect(wafer.position.distanceTo(transferPose(0))).toBeCloseTo(0);
  });
});
