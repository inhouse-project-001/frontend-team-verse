import { describe, expect, it } from 'vitest';
import { ancestorIds, buildTree, flattenTree, layoutTree } from './tree';

interface Item { id: number; parent: number | null }
const items: Item[] = [
  { id: 1, parent: null },
  { id: 2, parent: 1 },
  { id: 3, parent: 1 },
  { id: 4, parent: 2 },
  { id: 5, parent: 2 },
  { id: 6, parent: 3 },
];
const opts = { nodeWidth: 100, nodeHeight: 50, gapX: 10, levelGap: 30, padding: 10 };
const build = (list: Item[] = items) => buildTree(list, (i) => i.id, (i) => i.parent);

describe('tree utils', () => {
  it('builds a forest and keeps orphans as roots', () => {
    const roots = build([...items, { id: 9, parent: 99 }]);
    expect(roots.map((r) => r.id)).toEqual([1, 9]);
    expect(flattenTree(roots)).toHaveLength(7);
  });
  it('never drops nodes that form a cycle', () => {
    const roots = build([{ id: 1, parent: 2 }, { id: 2, parent: 1 }]);
    expect(flattenTree(roots).map((n) => n.id).sort()).toEqual([1, 2]);
  });
  it('finds ancestors nearest first', () => {
    expect(ancestorIds(build(), 4)).toEqual([2, 1]);
    expect(ancestorIds(build(), 1)).toEqual([]);
  });
  it('centres parents over their children and gives each leaf a slot', () => {
    const l = layoutTree(build(), new Set(), opts);
    const at = (id: number) => l.nodes.find((n) => n.id === id)!;
    expect(at(4).cx).toBe(60);
    expect(at(5).cx).toBe(170);
    expect(at(2).cx).toBe(115);
    expect(l.width).toBe(10 * 2 + 3 * 100 + 2 * 10);
    expect(l.edges.find((e) => e.parentId === 1)?.to).toHaveLength(2);
  });
  it('collapses a branch into a placeholder that keeps one slot', () => {
    const l = layoutTree(build(), new Set([2]), opts);
    expect(l.nodes.find((n) => n.id === 4)).toBeUndefined();
    expect(l.placeholders).toEqual([{ parentId: 2, cx: 60, y: 170, hiddenCount: 2 }]);
    expect(l.width).toBe(10 * 2 + 2 * 100 + 10);
  });
});
