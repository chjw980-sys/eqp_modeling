import { describe, expect, it } from 'vitest';
import { assemblies } from './cg6300';

describe('CG6300 registry', () => {
  it('keeps IDs unique and parent references valid', () => {
    const ids = assemblies.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const item of assemblies) {
      if (item.parentId) expect(ids).toContain(item.parentId);
    }
  });

  it('keeps a local description for each assembly', () => {
    for (const item of assemblies) expect(item.description.trim()).not.toBe('');
  });
});
