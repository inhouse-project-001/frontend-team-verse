/** Pure tree helpers – no React, no API – so they can be unit-tested in isolation. */

export interface TreeNode<T> {
  id: number;
  data: T;
  children: TreeNode<T>[];
}

/**
 * Builds a forest from a flat list. Items whose parent is missing (or that would form a cycle)
 * become roots, so no valid record is ever dropped.
 */
export function buildTree<T>(items: T[], getId: (t: T) => number, getParentId: (t: T) => number | null): TreeNode<T>[] {
  const nodes = new Map<number, TreeNode<T>>();
  items.forEach((t) => nodes.set(getId(t), { id: getId(t), data: t, children: [] }));
  const roots: TreeNode<T>[] = [];
  nodes.forEach((node) => {
    const parentId = getParentId(node.data);
    const parent = parentId !== null ? nodes.get(parentId) : undefined;
    if (parent && parent !== node) parent.children.push(node);
    else roots.push(node);
  });
  // Safety net for cycles: attach any unreachable node as an extra root.
  const seen = new Set<number>();
  const mark = (n: TreeNode<T>) => {
    if (seen.has(n.id)) return;
    seen.add(n.id);
    n.children.forEach(mark);
  };
  roots.forEach(mark);
  nodes.forEach((n) => {
    if (!seen.has(n.id)) {
      roots.push(n);
      mark(n);
    }
  });
  return roots;
}

export const flattenTree = <T>(roots: TreeNode<T>[]): TreeNode<T>[] => {
  const out: TreeNode<T>[] = [];
  const walk = (n: TreeNode<T>) => {
    out.push(n);
    n.children.forEach(walk);
  };
  roots.forEach(walk);
  return out;
};

/** ids of every ancestor of `id` (nearest first). */
export const ancestorIds = <T>(roots: TreeNode<T>[], id: number): number[] => {
  const path: number[] = [];
  const find = (n: TreeNode<T>, trail: number[]): boolean => {
    if (n.id === id) {
      path.push(...trail.slice().reverse());
      return true;
    }
    return n.children.some((c) => find(c, [...trail, n.id]));
  };
  roots.some((r) => find(r, []));
  return path;
};

export interface LayoutOptions {
  nodeWidth: number;
  nodeHeight: number;
  gapX: number;
  levelGap: number;
  padding: number;
}
export interface LayoutNode<T> {
  id: number;
  data: T;
  depth: number;
  cx: number;
  y: number;
  childCount: number;
  collapsed: boolean;
}
export interface LayoutEdge {
  parentId: number;
  from: { x: number; y: number };
  to: { id: number; x: number; y: number }[];
}
export interface LayoutPlaceholder {
  parentId: number;
  cx: number;
  y: number;
  hiddenCount: number;
}
export interface TreeLayout<T> {
  nodes: LayoutNode<T>[];
  edges: LayoutEdge[];
  placeholders: LayoutPlaceholder[];
  width: number;
  height: number;
}

/**
 * Tidy-tree layout: every visible leaf takes one horizontal slot, parents are centred over their
 * children. A collapsed node keeps its slot and gets a "hidden reports" placeholder below it.
 */
export function layoutTree<T>(roots: TreeNode<T>[], collapsed: ReadonlySet<number>, o: LayoutOptions): TreeLayout<T> {
  const nodes: LayoutNode<T>[] = [];
  const edges: LayoutEdge[] = [];
  const placeholders: LayoutPlaceholder[] = [];
  let slot = 0;
  let maxDepth = 0;
  const rowY = (depth: number) => o.padding + depth * (o.nodeHeight + o.levelGap);

  const place = (n: TreeNode<T>, depth: number): number => {
    maxDepth = Math.max(maxDepth, depth);
    const isCollapsed = n.children.length > 0 && collapsed.has(n.id);
    let cx: number;
    if (n.children.length > 0 && !isCollapsed) {
      const childCx = n.children.map((c) => place(c, depth + 1));
      cx = (childCx[0] + childCx[childCx.length - 1]) / 2;
      edges.push({
        parentId: n.id,
        from: { x: cx, y: rowY(depth) + o.nodeHeight },
        to: n.children.map((c, i) => ({ id: c.id, x: childCx[i], y: rowY(depth + 1) })),
      });
    } else {
      cx = o.padding + slot * (o.nodeWidth + o.gapX) + o.nodeWidth / 2;
      slot += 1;
      if (isCollapsed) {
        maxDepth = Math.max(maxDepth, depth + 1);
        placeholders.push({ parentId: n.id, cx, y: rowY(depth + 1), hiddenCount: n.children.length });
      }
    }
    nodes.push({ id: n.id, data: n.data, depth, cx, y: rowY(depth), childCount: n.children.length, collapsed: isCollapsed });
    return cx;
  };
  roots.forEach((r) => place(r, 0));

  return {
    nodes,
    edges,
    placeholders,
    width: o.padding * 2 + Math.max(1, slot) * o.nodeWidth + Math.max(0, slot - 1) * o.gapX,
    height: o.padding * 2 + (maxDepth + 1) * o.nodeHeight + maxDepth * o.levelGap,
  };
}
