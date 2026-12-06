import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { createMachine } from './machine';
import { createSemvision } from './semvision';
import { createVerity } from './verity';
import { gateDistance, slotHalfHeight, slotHalfWidth } from './transfer-detail';

it.each([
  [createMachine,'efem','vacuum-transfer-arm'],
  [createSemvision,'sv-efem','sv-vacuum-arm'],
  [createVerity,'v-transfer','v-vacuum-arm'],
] as const)('has a selectable EFEM enclosure and separate vacuum arm', (create,efemId,armId)=>{
  const {root}=create();
  expect(root.getObjectByName(efemId)?.getObjectByName('EFEM Frame')).toBeDefined();
  expect(root.getObjectByName(armId)?.getObjectByName('Vacuum Transfer Fork')).toBeDefined();
});

describe.each([
  ['CG6300',createMachine,'load-lock','wafer','end-effector'],
  ['SEMVision',createSemvision,'sv-lock','sv-wafer','sv-blade'],
  ['VeritySEM 6i',createVerity,'v-lock','v-wafer','v-blade'],
] as const)('%s vacuum handoff',(_name,create,lockId,waferId,atmosphericForkId)=>{
  it('opens only the approach gate, seals both at handoff and opens the chamber gate on exit',()=>{
    const model=create();
    const lock=model.root.getObjectByName(lockId)!;
    const inlet=lock.getObjectByName('Atmosphere Gate Plate')!;
    const outlet=lock.getObjectByName('Vacuum Gate Plate')!;
    const fork=model.root.getObjectByName('Vacuum Transfer Fork')!;
    const atmosphericFork=model.root.getObjectByName(atmosphericForkId)!;
    const wafer=model.root.getObjectByName(waferId)!;
    const horizDistance=(a:Vector3,b:Vector3)=>Math.hypot(a.x-b.x,a.z-b.z);
    const center=(part:typeof wafer)=>part.getWorldPosition(new Vector3());
    for(const [t,input,output] of [[.24,true,false],[.35,true,false],[.40,false,false],[.46,false,true],[.78,false,true],[.87,false,true],[.894,false,false],[.945,true,false]] as const){
      model.setProgress(t,true);
      expect(inlet.position.y<-.04,'inlet at '+t).toBe(input);
      expect(outlet.position.y<-.04,'outlet at '+t).toBe(output);
    }
    model.setProgress(.35,true);
    const parked=fork.position.z;
    expect(horizDistance(center(wafer),center(atmosphericFork))).toBeCloseTo(0);
    expect(horizDistance(center(wafer),center(fork))).toBeGreaterThan(.3);
    model.setProgress(.43,true);
    expect(horizDistance(center(wafer),center(fork))).toBeCloseTo(0);
    expect(horizDistance(center(wafer),center(atmosphericFork))).toBeGreaterThan(.3);
    model.setProgress(.50,true);
    expect(horizDistance(center(wafer),center(fork))).toBeCloseTo(0);
    model.setProgress(.60,true);
    expect(fork.position.y).toBeLessThan(-.01);
    expect(horizDistance(center(wafer),center(fork))).toBeGreaterThan(.1);
    model.setProgress(.945,true);
    expect(horizDistance(center(wafer),center(atmosphericFork))).toBeCloseTo(0);
    model.setProgress(1,true);
    expect(fork.position.z).toBe(parked);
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

it('gives the VeritySEM EFEM arm a wrist and a chamber-side gate',()=>{
  const {root}=createVerity();
  expect(root.getObjectByName('Robot Wrist')).toBeDefined();
  const slot=root.getObjectByName('v-slit')!;
  expect(slot.getObjectByName('Chamber Slit Flange')).toBeDefined();
  expect(slot.getObjectByName('Vacuum Gate Plate')).toBeDefined();
});
