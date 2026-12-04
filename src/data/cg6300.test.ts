import { describe, expect, it } from 'vitest';
import { assemblies, evidence } from './cg6300';

describe('CG6300 registry', () => {
  it('keeps IDs unique and parent references valid', () => {
    const ids = assemblies.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const item of assemblies) {
      if (item.parentId) expect(ids).toContain(item.parentId);
    }
  });

  it('connects every evidence ID and does not redistribute restricted sources', () => {
    const evidenceIds = new Set(evidence.map((item) => item.id));
    for (const item of assemblies) {
      for (const evidenceId of item.evidenceIds) expect(evidenceIds.has(evidenceId)).toBe(true);
    }
    expect(evidence.every((item) => item.redistribution === 'link-only')).toBe(true);
  });
});
