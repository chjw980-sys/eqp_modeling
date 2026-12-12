import { Box3, Object3D, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { equipmentCatalog } from './equipment';
import { createExplosion } from './explosion';

const referenceParts: Record<string, {dock: string; stage: string; rack: string; base: string}> = {
  cg6300: {dock: 'load-port-assembly', stage: 'wafer-stage', rack: 'rear-cabinet', base: 'load-port-base'},
  semvision: {dock: 'sv-load-ports', stage: 'sv-stage', rack: 'sv-rack', base: 'sv-base'},
  verity: {dock: 'v-load', stage: 'v-stage', rack: 'v-rack', base: 'v-base'},
};
function center(object:Object3D) {
  object.updateWorldMatrix(true,true);
  return new Box3().setFromObject(object).getCenter(new Vector3());
}

describe.each(equipmentCatalog)('$title assembly view', (equipment) => {
  it('separates modules, preserves the wafer route during playback and restores the exact assembly', () => {
    const model = equipment.createModel();
    const parts = referenceParts[equipment.id];
    const nodes = Object.fromEntries(Object.entries(parts).map(([role,id])=>[role,model.root.getObjectByName(id)!]));
    const initial = Object.fromEntries(Object.entries(nodes).map(([role,object])=>[role,center(object)]));
    const explosion = createExplosion(model, equipment.explosionMoves);
    explosion.apply(1,false);
    expect(center(nodes.dock).distanceTo(initial.dock)).toBeGreaterThan(.5);
    expect(center(nodes.stage).distanceTo(initial.stage)).toBeGreaterThan(.5);
    expect(center(nodes.rack).distanceTo(initial.rack)).toBeGreaterThan(.5);
    expect(center(nodes.base).distanceTo(initial.base)).toBe(0);
    explosion.apply(.4,false);
    expect(center(nodes.stage).distanceTo(initial.stage)).toBeCloseTo(explosion.offsetFor(parts.stage).length());
    explosion.apply(1,true);
    expect(center(nodes.dock).distanceTo(initial.dock)).toBe(0);
    expect(center(nodes.stage).distanceTo(initial.stage)).toBe(0);
    expect(center(nodes.rack).distanceTo(initial.rack)).toBeGreaterThan(.5);
    for (const t of [0,.35,.75,1]) {
      model.setProgress(t,true);
      expect(center(nodes.stage).distanceTo(initial.stage)).toBe(0);
    }
    explosion.apply(0,false);
    for(const [role,object] of Object.entries(nodes)) expect(center(object).distanceTo(initial[role])).toBe(0);
  });
});
