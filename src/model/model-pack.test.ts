import { describe, expect, it } from 'vitest';
import { equipmentCatalog } from './equipment';
import { modelPackParts, readModelPack, validateModelAsset } from './model-pack.ts';

describe('offline model packs',()=>{
  const configs=[['cg6300','etu'],['semvision','sv-etu'],['verity','v-etu']] as const;
  it.each(configs)('accepts spec overrides by the stable %s part ID',(id,part)=>{
    const manifest={schemaVersion:1,equipment:{[id]:{parts:{[part]:{note:'Internal example',specs:[{label:'Stroke',value:'100 mm',source:'Example p.1'}]}}}}};
    const pack=readModelPack(manifest);
    expect(equipmentCatalog.find(item=>item.id===id)?.partById.has(part)).toBe(true);
    expect(pack.equipment[id]?.parts?.[part]?.specs?.[0].value).toBe('100 mm');
  });

  it('rejects unsupported IDs and external or traversing asset paths',()=>{
    expect(()=>readModelPack({schemaVersion:1,equipment:{unknown:{}}})).toThrow(/unknown/);
    for(const glb of ['../secret.glb','https://example.com/model.glb','..\\model.glb']){
      expect(()=>readModelPack({schemaVersion:1,equipment:{cg6300:{glb}}})).toThrow(/glb/);
    }
  });

  it('rejects external GLB buffers and missing scene layers',()=>{
    expect(()=>validateModelAsset({buffers:[{uri:'https://example.com/model.bin'}]},'cg6300')).toThrow(/embedded/);
    expect(()=>validateModelAsset({nodes:[{name:'Exterior Shell'}],scenes:[{nodes:[0]}]},'cg6300')).toThrow(/Exterior Details/);
  });

  it('keeps shared IDs, accepts internal parts, and removes public-only geometry from a replacement',()=>{
    const equipment=equipmentCatalog[0];
    const pack=readModelPack({schemaVersion:1,equipment:{cg6300:{glb:'example.glb',parts:{
      'internal-bracket':{parent:'etu',label:'Internal Bracket',confidence:'Observed',note:'Example'},
    }}}});
    const parts=modelPackParts(equipment.parts,pack.equipment.cg6300!,new Set(['etu','internal-bracket']));
    expect(parts.map(part=>part.id)).toEqual(['cg6300','wafer-handling','efem','etu','internal-bracket']);
  });

  it('requires an animation to accompany replacement transfer data',()=>{
    const transfer={clip:'Wafer Transfer',durationSeconds:2,stages:[{at:0,label:'Dock'},{at:1,label:'Complete'}],frames:[
      {at:0,position:[0,1,1],support:'FOUP',atmosphere:0,vacuum:0},
      {at:1,position:[0,1,0],support:'Chamber Stage',atmosphere:0,vacuum:0},
    ]};
    expect(()=>readModelPack({schemaVersion:1,equipment:{cg6300:{transfer}}})).toThrow(/requires a replacement GLB/);
    const pack=readModelPack({schemaVersion:1,equipment:{cg6300:{glb:'cg6300.glb',transfer}}});
    const gltf={nodes:[{name:'Exterior Shell',extras:{componentId:'etu'},mesh:0},{name:'Exterior Details'},
      {name:'Interior Assemblies'},{name:'Concept Motion'}],scenes:[{nodes:[0,1,2,3]}],meshes:[{}]};
    expect(()=>validateModelAsset(gltf,'cg6300',pack.equipment.cg6300?.transfer)).toThrow(/no GLB animation named/);
    expect(validateModelAsset({...gltf,animations:[{name:'Wafer Transfer'}]},'cg6300',pack.equipment.cg6300?.transfer)).toEqual(new Set(['etu']));
  });
});
