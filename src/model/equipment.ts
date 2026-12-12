import type { Object3D, Vector3 } from 'three';
import type { ExplosionMove } from './explosion';
import { createMachine, transferPose, transferStatus, transferStages } from './machine.ts';
import { parts, partById, type Part } from './parts.ts';
import { createSemvision, semvisionTransferPose, semvisionTransferStatus, semvisionParts, semvisionHotspots, semvisionInteriorRoots, semvisionExteriorShellParts } from './semvision.ts';
import { createVerity, verityTransferPose, verityTransferStatus, verityParts, verityHotspots, verityInteriorRoots, verityExteriorShellParts, verityStages } from './verity.ts';
import { handoffStageStarts, type TransferStatus } from './transfer-detail.ts';
import type { ModelId } from './model-pack.ts';

export type Equipment = {
  id: ModelId;
  title: string;
  manufacturer: string;
  category: string;
  parts: Part[];
  partById: Map<string, Part>;
  hotspots: readonly {id: string; anchor: readonly [number,number,number]}[];
  createModel: () => {
    root:Object3D; shell:Object3D; fixed:Object3D; interior:Object3D; concept:Object3D;
    setProgress: (progress:number, reveal?:boolean, demonstrating?:boolean)=>void;
    setPresentation?: (presentation:'installed'|'loaded')=>void;
  };
  explosionMoves: readonly ExplosionMove[];
  transferPose: (progress: number) => Vector3;
  transferStatus: (progress: number) => TransferStatus;
  waferPartId: string;
  interiorRoots: readonly string[];
  exteriorShellParts: readonly string[];
  externalCabinetId?: string;
  hasPresentation?: boolean;
  hasTransfer: boolean;
  hasModelPack?: boolean;
  hasReplacementGeometry?: boolean;
  transferDuration: number;
  transferStages: readonly string[];
  stageStarts: readonly number[];
};

export const equipmentCatalog: Equipment[] = [
  {
    id: 'cg6300', manufacturer: 'Hitachi High-Tech', title: 'CG6300', category: 'CD-SEM',
    parts, partById, createModel: createMachine, externalCabinetId:'rear-cabinet',
    hasPresentation:true,hasTransfer:true,transferDuration:10,
    hotspots: [
      {id:'load-port-assembly', anchor:[-.84,.89,1.62]},
      {id:'efem', anchor:[-.81,1.67,.91]},
      {id:'load-lock', anchor:[-.83,2.26,.76]},
      {id:'process-bay', anchor:[.50,2.28,-.35]},
      {id:'rear-cabinet', anchor:[2.35,1.43,-.33]},
    ],
    transferPose,
    transferStatus,
    waferPartId:'wafer',
    explosionMoves:[
      {ids:['enclosure','roof-beacon'],offset:[-.36,1.64,-.24],shellOnly:true},
      {ids:['front-mesh','upper-fascia','signal-tower'],offset:[-1.28,.94,.83]},
      {ids:['side-panels'],offset:[-1.23,.52,-1.42]},
      {ids:['transfer-side-cover'],offset:[.74,1.05,-.88]},
      {ids:['service-panel'],offset:[-.18,.21,-1.65]},
      {ids:['load-port-assembly'],offset:[0,0,.92],holdDuringTransfer:true},
      {ids:['foup-a','foup-b','foup-c'],offset:[0,.32,1.64]},
      {ids:['wafer-handling'],offset:[-.84,.10,.13],holdDuringTransfer:true},
      {ids:['process-bay'],offset:[.69,.30,-.15],holdDuringTransfer:true},
      {ids:['operator-console'],offset:[-.46,0,.18]},
      {ids:['rear-cabinet','cabinet-rack','cabinet-connectors','rack-card-cage','cabinet-fans','cabinet-door-sockets'],offset:[1,0,-.33]},
      {ids:['cabinet-enclosure'],offset:[0,.42,-.48],shellOnly:true},
      {ids:['cabinet-enclosure'],offset:[1,0,-.33],shellOnly:false},
      {ids:['service-lines','utility-umbilical'],offset:[.44,.06,-.42]},
    ],
    interiorRoots: ['process-bay','wafer-handling','service-lines','cabinet-rack','cabinet-connectors','cabinet-fans','cabinet-door-sockets','rack-card-cage'],
    exteriorShellParts: ['enclosure','side-panels','transfer-side-cover','front-mesh','service-panel','cabinet-enclosure','foup-a','foup-b','foup-c','upper-fascia','roof-beacon','signal-tower'],
    transferStages, stageStarts:handoffStageStarts,
  },
  {
    id:'semvision', manufacturer:'Applied Materials', title:'SEMVision G6 / G7', category:'Defect Review SEM',
    parts:semvisionParts, partById:new Map(semvisionParts.map(part=>[part.id,part])),
    hotspots:semvisionHotspots, createModel:createSemvision, externalCabinetId:'sv-rack',
    hasTransfer:true,transferDuration:10,
    transferPose:semvisionTransferPose,
    transferStatus:semvisionTransferStatus,
    waferPartId:'sv-wafer',
    explosionMoves:[
      {ids:['sv-fascia','sv-signal'],offset:[-1.08,1.22,.73]},
      {ids:['sv-side'],offset:[-.73,1.44,-1.08]},
      {ids:['sv-service-door'],offset:[1.25,.84,-.40]},
      {ids:['sv-load-ports'],offset:[0,0,.88],holdDuringTransfer:true},
      {ids:['sv-port-a-carrier','sv-port-b-carrier'],offset:[0,.29,1.54]},
      {ids:['sv-transfer'],offset:[-.76,.12,.20],holdDuringTransfer:true},
      {ids:['sv-review'],offset:[.58,.27,-.22],holdDuringTransfer:true},
      {ids:['sv-services'],offset:[-.30,.08,-.71]},
      {ids:['sv-workstation'],offset:[-.46,0,.14]},
      {ids:['sv-rack','sv-rack-bays','sv-rack-fans','sv-rack-wiring'],offset:[1,0,-.30]},
      {ids:['sv-rack-doors'],offset:[1,.38,-.76]},
      {ids:['sv-rack-umbilical'],offset:[.46,.06,-.36]},
    ],
    interiorRoots:semvisionInteriorRoots, exteriorShellParts:semvisionExteriorShellParts,
    transferStages:['도킹 위치','ETU 이송','Load Lock','격리','ITU 이송','리뷰 위치','복귀'], stageStarts:handoffStageStarts,
  },
  {
    id:'verity', manufacturer:'Applied Materials', title:'VeritySEM 6i', category:'CD-SEM', externalCabinetId:'v-rack',
    parts:verityParts, partById:new Map(verityParts.map(part=>[part.id,part])),
    hotspots:verityHotspots, createModel:createVerity,
    hasTransfer:true,transferDuration:10,
    transferPose:verityTransferPose,
    transferStatus:verityTransferStatus,
    waferPartId:'v-wafer',
    explosionMoves:[
      {ids:['v-face'],offset:[-1.58,1.22,.66]},
      {ids:['v-side'],offset:[1.22,1.30,-.73]},
      {ids:['v-rear','v-tower'],offset:[-.61,.27,-1.42]},
      {ids:['v-load','v-door-a','v-door-b','v-door-c'],offset:[0,0,.86],holdDuringTransfer:true},
      {ids:['v-foup-a','v-foup-b','v-foup-c'],offset:[0,.32,1.54]},
      {ids:['v-transfer'],offset:[-.86,.11,.16],holdDuringTransfer:true},
      {ids:['v-lock'],offset:[-.35,.36,-.03],holdDuringTransfer:true},
      {ids:['v-metrology'],offset:[.65,.24,-.18],holdDuringTransfer:true},
      {ids:['v-services'],offset:[-.28,.08,-.78]},
      {ids:['v-console'],offset:[-.47,0,.20]},
      {ids:['v-rack'],offset:[1,.36,-.73]},
      {ids:['v-rack-bay'],offset:[1,0,-.26]},
    ],
    interiorRoots:verityInteriorRoots, exteriorShellParts:verityExteriorShellParts,
    transferStages:verityStages, stageStarts:handoffStageStarts,
  },
];
