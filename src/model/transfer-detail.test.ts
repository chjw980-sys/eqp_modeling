import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { createMachine } from './machine';
import { createSemvision } from './semvision';
import { createVerity } from './verity';
import { gateDistance, slotHalfHeight, slotHalfWidth } from './transfer-detail';

describe.each([
  ['CG6300',createMachine,'load-lock','wafer'],
  ['SEMVision',createSemvision,'sv-lock','sv-wafer'],
] as const)('%s vacuum handoff',(_name,create,lockId,waferId)=>{
  it('opens only the approach gate, seals both at handoff and opens the chamber gate on exit',()=>{
    const model=create();
    const lock=model.root.getObjectByName(lockId)!;
    const inlet=lock.getObjectByName('Atmosphere Gate Plate')!;
    const outlet=lock.getObjectByName('Vacuum Gate Plate')!;
    const shuttle=lock.getObjectByName('Linear Shuttle Carriage')!;
    const fork=lock.getObjectByName('Shuttle Wafer Fork')!;
    for(const [t,input,output] of [[.24,true,false],[.35,true,false],[.40,false,false],[.46,false,true],[.78,false,true],[.87,false,false],[.94,true,false]] as const){
      model.setProgress(t,true);
      expect(inlet.position.y<-.04,'inlet at '+t).toBe(input);
      expect(outlet.position.y<-.04,'outlet at '+t).toBe(output);
    }
    model.setProgress(.35,true);
    const parked=fork.position.z;
    model.setProgress(.50,true);
    expect(Math.abs(fork.position.z-parked)).toBeGreaterThan(.2);
    expect(Math.abs(shuttle.position.z)).toBeLessThan(.215);
    model.setProgress(.54,true);
    expect(fork.position.y).toBeLessThan(-.01);
    model.setProgress(1,true);
    expect(fork.position.z).toBe(parked);
    const wafer=model.root.getObjectByName(waferId)!;
    const transferHeight=wafer.position.y;
    for(let i=0;i<=300;i++){
      model.setProgress(i/300,true);
      expect(inlet.position.y<-.04&&outlet.position.y<-.04).toBe(false);
      const {x,y,z}=lock.worldToLocal(wafer.getWorldPosition(new Vector3()));
      if(Math.abs(Math.abs(z)-gateDistance)>.15+.013)continue;
      expect(Math.abs(x)+.15).toBeLessThan(slotHalfWidth);
      expect(Math.abs(y-transferHeight)+.003).toBeLessThan(slotHalfHeight);
      expect((z>0?inlet:outlet).position.y).toBeLessThan(-.101);
    }
  });
});

it('gives the VeritySEM EFEM arm a wrist and a detailed single chamber interface',()=>{
  const {root}=createVerity();
  expect(root.getObjectByName('Robot Wrist')).toBeDefined();
  const slot=root.getObjectByName('v-slit')!;
  expect(slot.getObjectByName('Chamber Slit Flange')).toBeDefined();
  expect(root.getObjectByName('Vacuum Gate Plate')).toBeUndefined();
});
