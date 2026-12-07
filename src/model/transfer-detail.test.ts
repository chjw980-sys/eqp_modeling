import { Mesh, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { createMachine, transferStatus } from './machine';
import { createSemvision, semvisionTransferStatus } from './semvision';
import { createVerity, verityTransferStatus } from './verity';
import { createHandoffPath, gateDistance, slotHalfHeight, slotHalfWidth } from './transfer-detail';

it('shows the wafer parked at the dock, held by either arm and isolated in the load lock',()=>{
  const handoff=createHandoffPath([-.77,1.02,1.39],[-.35,1.02,.38],[.37,1.02,-.38]);
  expect(handoff.pose(0).distanceTo(handoff.pose(.07))).toBe(0);
  expect(handoff.atmosphericTarget(0).distanceTo(handoff.pose(0))).toBeGreaterThan(.3);
  expect(handoff.status(.07).support).toBe('FOUP');
  expect(handoff.status(.24).support).toBe('ETU Arm');
  expect(handoff.status(.405)).toEqual({support:'Load Lock Wafer Support',atmosphere:0,vacuum:0});
  expect(handoff.status(.46).support).toBe('ITU Arm');
  expect(handoff.status(.60).support).toBe('Chamber Stage');
  expect(handoff.status(.895).support).toBe('Load Lock Wafer Support');
  expect(handoff.status(.985).support).toBe('FOUP');
});

it.each([
  [createMachine,'efem','vacuum-transfer-arm'],
  [createSemvision,'sv-efem','sv-vacuum-arm'],
  [createVerity,'v-transfer','v-vacuum-arm'],
] as const)('has a selectable EFEM enclosure and separate vacuum arm', (create,efemId,armId)=>{
  const {root}=create();
  expect(root.getObjectByName(efemId)?.getObjectByName('EFEM Frame')).toBeDefined();
  expect(root.getObjectByName(armId)?.getObjectByName('Vacuum Transfer Fork')).toBeDefined();
});

it('gives each transfer unit a selectable group and uses the pictured CG6300i arm profile',()=>{
  const configs=[
    [createMachine,'etu','itu','wafer-transfer-robot','vacuum-transfer-arm'],
    [createSemvision,'sv-etu','sv-itu','sv-robot','sv-vacuum-arm'],
    [createVerity,'v-etu','v-itu','v-robot','v-vacuum-arm'],
  ] as const;
  const profile=configs.map(([create,etuId,ituId,armId,vacuumId])=>{
    const {root}=create();
    const etu=root.getObjectByName(etuId)!;
    const itu=root.getObjectByName(ituId)!;
    expect(etu.getObjectByName('ETU Drive Housing')).toBeDefined();
    expect(itu.getObjectByName('Vacuum Drive and Guides')).toBeDefined();
    expect(itu.getObjectByName(vacuumId)?.getObjectByName('Vacuum Transfer Fork')).toBeDefined();
    const arm=etu.getObjectByName(armId)!;
    const link=(name:string)=>{
      const mesh=arm.getObjectByName(name)!.children.find(node=>node instanceof Mesh) as Mesh;
      mesh.geometry.computeBoundingBox();
      return mesh.geometry.boundingBox!.getSize(new Vector3()).toArray();
    };
    return {mount:arm.getObjectByName('CG6300i Cylindrical Drive'),links:[link('Upper Arm Link'),link('Forearm Link')]};
  });
  expect(profile[0].mount).toBeDefined();
  expect(profile[0].links[0][0]).toBeGreaterThan(.125);
  expect(profile[0].links[1][0]).toBeGreaterThan(.100);
  expect(profile[1].links).toEqual(profile[2].links);
});

describe.each([
  ['CG6300',createMachine,transferStatus,'load-lock','wafer','end-effector'],
  ['SEMVision',createSemvision,semvisionTransferStatus,'sv-lock','sv-wafer','sv-blade'],
  ['VeritySEM 6i',createVerity,verityTransferStatus,'v-lock','v-wafer','v-blade'],
] as const)('%s vacuum handoff',(_name,create,status,lockId,waferId,atmosphericForkId)=>{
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
    model.setProgress(.443,true);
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
      const gates=status(i/300);
      expect(inlet.position.y).toBeCloseTo(-.121*gates.atmosphere);
      expect(outlet.position.y).toBeCloseTo(-.121*gates.vacuum);
      expect(gates.atmosphere*gates.vacuum).toBe(0);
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
