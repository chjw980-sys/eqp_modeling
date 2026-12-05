import type { Group } from 'three';
import { createMachine, transferStages } from './machine';
import { parts, partById, sourceLinks, type Part } from './parts';
import { createSemvision, semvisionParts, semvisionSources, semvisionHotspots, semvisionInteriorRoots, semvisionExteriorShellParts } from './semvision';
import { createVerity, verityParts, veritySources, verityHotspots, verityInteriorRoots, verityExteriorShellParts, verityStages, verityStageStarts } from './verity';

export type Equipment = {
  id: string;
  title: string;
  manufacturer: string;
  category: string;
  parts: Part[];
  partById: Map<string, Part>;
  sources: Record<string,{label: string; url: string}>;
  hotspots: readonly {id: string; anchor: readonly [number,number,number]}[];
  createModel: () => {
    root:Group; shell:Group; fixed:Group; interior:Group; concept:Group;
    setProgress: (progress:number, reveal?:boolean)=>void;
    setPresentation?: (presentation:'installed'|'loaded')=>void;
  };
  interiorRoots: readonly string[];
  exteriorShellParts: readonly string[];
  externalCabinetId?: string;
  transferStages: readonly string[];
  stageStarts: readonly number[];
};

export const equipmentCatalog: Equipment[] = [
  {
    id: 'cg6300', manufacturer: 'Hitachi High-Tech', title: 'CG6300', category: 'CD-SEM',
    parts, partById, sources: sourceLinks, createModel: createMachine, externalCabinetId:'rear-cabinet',
    hotspots: [
      {id:'load-port-assembly', anchor:[-.84,.89,1.62]},
      {id:'load-lock', anchor:[-.83,2.26,.76]},
      {id:'process-bay', anchor:[.50,2.28,-.35]},
      {id:'rear-cabinet', anchor:[2.35,1.43,-.33]},
    ],
    interiorRoots: ['process-bay','wafer-handling','service-lines','cabinet-rack','cabinet-connectors','cabinet-fans','cabinet-door-sockets','rack-card-cage'],
    exteriorShellParts: ['enclosure','side-panels','transfer-side-cover','front-mesh','service-panel','cabinet-enclosure','foup-a','foup-b','foup-c','upper-fascia','roof-beacon'],
    transferStages, stageStarts:[0,.15,.35,.54,.69],
  },
  {
    id:'semvision', manufacturer:'Applied Materials', title:'SEMVision G6 / G7', category:'Defect Review SEM',
    parts:semvisionParts, partById:new Map(semvisionParts.map(part=>[part.id,part])), sources:semvisionSources,
    hotspots:semvisionHotspots, createModel:createSemvision, externalCabinetId:'sv-rack',
    interiorRoots:semvisionInteriorRoots, exteriorShellParts:semvisionExteriorShellParts,
    transferStages:['도킹 위치','픽업','Load Lock','리뷰 위치','복귀'], stageStarts:[0,.15,.35,.54,.69],
  },
  {
    id:'verity', manufacturer:'Applied Materials', title:'VeritySEM 6i', category:'CD-SEM', externalCabinetId:'v-rack',
    parts:verityParts, partById:new Map(verityParts.map(part=>[part.id,part])), sources:veritySources,
    hotspots:verityHotspots, createModel:createVerity,
    interiorRoots:verityInteriorRoots, exteriorShellParts:verityExteriorShellParts,
    transferStages:verityStages, stageStarts:verityStageStarts,
  },
];
