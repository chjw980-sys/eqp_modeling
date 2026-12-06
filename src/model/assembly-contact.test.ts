import { Box3, Mesh, Vector3, type Object3D } from 'three';
import { describe, expect, it } from 'vitest';
import { createMachine } from './machine';
import { createSemvision } from './semvision';
import { createVerity } from './verity';

const meshes=(node:Object3D,ownOnly:boolean)=>{
  const bounds:Box3[]=[];
  node.traverse(child=>{
    if(child instanceof Mesh&&(!ownOnly||child.parent===node))bounds.push(new Box3().setFromObject(child));
  });
  return bounds;
};
describe.each([
  {name:'CG6300',model:createMachine,base:'enclosure',deck:'handling-deck',robot:'robot-base',chamber:'vacuum-chamber',column:'column-stack',wafer:'wafer'},
  {name:'SEMVision',model:createSemvision,base:'sv-base',deck:'sv-transfer',robot:'sv-robot',chamber:'sv-chamber',column:'sv-column',wafer:'sv-wafer'},
  {name:'VeritySEM',model:createVerity,base:'v-base',deck:'v-transfer',robot:'v-robot',chamber:'v-housing',column:'v-column',wafer:'v-wafer'},
])('$name mechanical support',({model,base,deck,robot,chamber,column,wafer})=>{
  it('connects the robot, transfer deck and metrology hardware to the chassis',()=>{
    const machine=model();
    machine.root.updateMatrixWorld(true);
    const part=(id:string)=>machine.root.getObjectByName(id)!;
    const chassis=machine.fixed.getObjectByName(base)!;
    const touches=(a:Object3D,b:Object3D,bOwn=false)=>{
      expect(a,b?.name).toBeDefined();expect(b,a?.name).toBeDefined();
      const targets=meshes(b,bOwn);
      return meshes(a,false).some(box=>targets.some(other=>box.intersectsBox(other)));
    };
    expect(touches(part('EFEM Pedestal'),chassis)).toBe(true);
    expect(touches(part('EFEM Pedestal'),part(deck),true)).toBe(true);
    expect(touches(part('Robot Mount Flange'),part(deck),true)).toBe(true);
    expect(part(robot).getObjectByName('Robot Mount Flange')).toBeDefined();
    expect(touches(part('Chamber Cradle'),chassis)).toBe(true);
    expect(touches(part('Chamber Cradle'),part(chamber),true)).toBe(true);
    expect(touches(part('Column Saddle'),part(chamber),true)).toBe(true);
    expect(touches(part('Column Saddle'),part(column),true)).toBe(true);
    machine.setProgress(0,true,false);
    expect(part(wafer).visible).toBe(false);
    const tunnel=part('Transfer Tunnel and Flanges');
    const [start,end]=tunnel.children.filter(node=>node.name==='Tunnel Connection Flange').map(node=>node.position.z);
    expect(start).toBeGreaterThan(end);
    const pos=new Vector3();
    for(let n=0;n<=120;n++){
      machine.setProgress(n/120,true,true);
      tunnel.worldToLocal(part(wafer).getWorldPosition(pos));
      if(pos.z>=end-.15&&pos.z<=start+.15)expect(Math.abs(pos.x)+.15).toBeLessThan(.20);
    }
    expect(part(wafer).visible).toBe(true);
  });
});
