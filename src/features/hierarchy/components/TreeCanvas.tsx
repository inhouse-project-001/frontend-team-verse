import { useId } from 'react';
import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import type { LayoutNode, LayoutPlaceholder, TreeLayout } from '../utils/tree';

export interface TreeCanvasProps<T> {
  layout: TreeLayout<T>;
  nodeWidth: number;
  nodeHeight: number;
  renderNode: (node: LayoutNode<T>) => ReactNode;
  onExpand: (id: number) => void;
  placeholderLabel?: (p: LayoutPlaceholder) => string;
  label: string;
}

/** Scrollable canvas: smooth gradient connectors (SVG) + absolutely positioned node cards. */
export function TreeCanvas<T>({ layout, nodeWidth, nodeHeight, renderNode, onExpand, placeholderLabel, label }: TreeCanvasProps<T>) {
  const gid = useId();
  return (
    <div className="overflow-x-auto overflow-y-hidden" role="region" aria-label={label} tabIndex={0}>
      <div className="relative mx-auto" style={{ width: layout.width, height: layout.height + 16 }}>
        <svg className="pointer-events-none absolute inset-0" width={layout.width} height={layout.height} aria-hidden>
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2={layout.height} gradientUnits="userSpaceOnUse">
              <stop stopColor="#3D7BFF" />
              <stop offset="1" stopColor="#8B5CF6" />
            </linearGradient>
          </defs>
          {layout.edges.flatMap((e) =>
            e.to.map((c) => {
              const g = c.y - e.from.y;
              return (
                <g key={`${e.parentId}-${c.id}`}>
                  <path d={`M${e.from.x} ${e.from.y} C${e.from.x} ${e.from.y + g * 0.55} ${c.x} ${c.y - g * 0.55} ${c.x} ${c.y - 5}`} stroke={`url(#${gid})`} strokeWidth="2.4" strokeLinecap="round" fill="none" />
                  <circle cx={c.x} cy={c.y - 4} r="3.5" fill="#22D3EE" />
                </g>
              );
            }),
          )}
        </svg>
        {layout.nodes.map((n) => (
          <div key={n.id} className="absolute" style={{ left: n.cx - nodeWidth / 2, top: n.y, width: nodeWidth, height: nodeHeight }}>
            {renderNode(n)}
          </div>
        ))}
        {layout.placeholders.map((p) => (
          <div key={`ph-${p.parentId}`} className="absolute" style={{ left: p.cx - nodeWidth / 2, top: p.y, width: nodeWidth, height: nodeHeight }}>
            <button
              type="button"
              onClick={() => onExpand(p.parentId)}
              className="flex h-full w-full flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-accent-cyan/40 bg-white/[0.02] text-center transition hover:bg-accent-cyan/5"
            >
              <span className="text-small font-semibold text-accent-cyan">{placeholderLabel ? placeholderLabel(p) : `${p.hiddenCount} hidden`}</span>
              <span className="flex items-center gap-1 text-small text-ink-muted">
                Expand branch <ChevronDown className="h-3 w-3" aria-hidden />
              </span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
