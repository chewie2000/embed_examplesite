'use client';

import { useState, useEffect, useCallback } from 'react';

// ── Type → icon + colour ─────────────────────────────────────────────────────
export function TypeIcon({ type, open }) {
  const cls = 'w-4 h-4 shrink-0';
  switch (type) {
    case 'folder':
      return (
        <svg className={`${cls} text-amber-500/90`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          {open ? (
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 9.776c.112-.017.227-.026.344-.026h15.812c.117 0 .232.009.344.026m-16.5 0a2.25 2.25 0 00-1.883 2.542l.857 6a2.25 2.25 0 002.227 1.932H19.05a2.25 2.25 0 002.227-1.932l.857-6a2.25 2.25 0 00-1.883-2.542m-16.5 0V6A2.25 2.25 0 016 3.75h3.879a1.5 1.5 0 011.06.44l2.122 2.12a1.5 1.5 0 001.06.44H18A2.25 2.25 0 0120.25 9v.776" />
          ) : (
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" />
          )}
        </svg>
      );
    case 'workbook':
      return (
        <svg className={`${cls} text-brand-500`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 01-1.125-1.125M3.375 19.5h7.5c.621 0 1.125-.504 1.125-1.125m-9.75 0V5.625m0 12.75v-1.5c0-.621.504-1.125 1.125-1.125m18.375 2.625V5.625m0 12.75c0 .621-.504 1.125-1.125 1.125m1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125m0 3.75h-7.5A1.125 1.125 0 0112 18.375m9.75-12.75c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125m19.5 0v1.5c0 .621-.504 1.125-1.125 1.125M2.25 5.625v1.5c0 .621.504 1.125 1.125 1.125m0 0h17.25m-17.25 0h7.5c.621 0 1.125.504 1.125 1.125M3.375 8.25c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125m0 0h7.5" />
        </svg>
      );
    case 'data-model':
    case 'dataset':
      return (
        <svg className={`${cls} text-mint-500/90`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75" />
        </svg>
      );
    case 'bookmark':
      return (
        <svg className={`${cls} text-amber-500`} fill="currentColor" viewBox="0 0 24 24" stroke="none">
          <path d="M6.32 2.577a49.255 49.255 0 0111.36 0c1.497.174 2.57 1.46 2.57 2.93V21a.75.75 0 01-1.085.67L12 18.089l-7.165 3.583A.75.75 0 013.75 21V5.507c0-1.47 1.073-2.756 2.57-2.93z" />
        </svg>
      );
    default:
      return (
        <svg className={`${cls} text-zinc-400`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
        </svg>
      );
  }
}

export const TYPE_LABEL = {
  'data-model': 'data model',
  workbook: 'workbook',
  report: 'report',
  dataset: 'dataset',
  bookmark: 'your saved version',
};

// Only workbooks are directly embeddable in this demo's click-to-view flow.
// Bookmarks are a separate click target (onSelectBookmark), handled below.
const EMBEDDABLE_TYPES = new Set(['workbook']);

// ── Recursive tree node ───────────────────────────────────────────────────────
function TreeNode({ node, depth, compact, selectedUrlId, selectedBookmarkId, onSelectWorkbook, onSelectBookmark }) {
  const isFolder = node.type === 'folder';
  const isBookmark = node.type === 'bookmark';
  const isEmbeddable = EMBEDDABLE_TYPES.has(node.type);
  const isClickable = isFolder || isEmbeddable || isBookmark;
  const isSelected = isBookmark
    ? node.bookmarkId === selectedBookmarkId
    : isEmbeddable && node.urlId === selectedUrlId && !selectedBookmarkId;
  // Non-folder nodes (workbooks) can also have children now — their bookmark.
  const hasChildren = Array.isArray(node.children) && node.children.length > 0;
  const [open, setOpen] = useState(depth < 1); // top level expanded by default

  const handleRowClick = () => {
    if (isFolder) setOpen((o) => !o);
    else if (isBookmark) onSelectBookmark?.(node);
    else if (isEmbeddable) onSelectWorkbook?.(node);
  };

  // For non-folder rows with children (a workbook with its bookmark below it),
  // the row click opens the workbook — expand/collapse needs its own target.
  const handleChevronClick = (e) => {
    if (isFolder) return; // folder row click already toggles
    e.stopPropagation();
    setOpen((o) => !o);
  };

  return (
    <li>
      <div
        role={isClickable ? 'button' : undefined}
        onClick={handleRowClick}
        title={!isClickable ? `${TYPE_LABEL[node.type] ?? node.type} — not embeddable in this demo` : undefined}
        className={`group flex items-center gap-2 rounded-lg ${compact ? 'px-1.5 py-1' : 'px-2 py-1.5'} text-sm ${
          isClickable ? 'cursor-pointer hover:bg-black/[0.03]' : 'cursor-default opacity-60'
        } ${isSelected ? 'bg-brand-50 border border-brand-500/20' : 'border border-transparent'}`}
        style={{ paddingLeft: `${depth * (compact ? 14 : 18) + (compact ? 4 : 8)}px` }}
      >
        {hasChildren ? (
          <svg
            onClick={handleChevronClick}
            className={`w-3 h-3 shrink-0 text-zinc-400 transition-transform ${open ? 'rotate-90' : ''}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        ) : (
          <span className="w-3 shrink-0" />
        )}

        <TypeIcon type={node.type} open={open} />

        <span
          title={node.name}
          className={`truncate ${isFolder ? 'text-ink-primary font-medium' : isSelected ? 'text-brand-600' : isBookmark ? 'text-amber-600' : 'text-zinc-700'}`}
        >
          {node.name}
        </span>

        {!compact && !isFolder && TYPE_LABEL[node.type] && (
          <span className="ml-auto text-[10px] uppercase tracking-wide text-zinc-400 group-hover:text-ink-secondary">
            {TYPE_LABEL[node.type]}
          </span>
        )}
        {!compact && isFolder && hasChildren && (
          <span className="ml-auto text-[10px] text-zinc-400">{node.children.length}</span>
        )}
      </div>

      {hasChildren && open && (
        <ul>
          {node.children.map((child) => (
            <TreeNode
              key={child.key}
              node={child}
              depth={depth + 1}
              compact={compact}
              selectedUrlId={selectedUrlId}
              selectedBookmarkId={selectedBookmarkId}
              onSelectWorkbook={onSelectWorkbook}
              onSelectBookmark={onSelectBookmark}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

// ── Container ─────────────────────────────────────────────────────────────────
/**
 * @param {boolean} [compact]         Tighter sidebar rendering (vs. full-panel).
 * @param {string}  [selectedUrlId]   urlId of the currently embedded workbook (no bookmark active), for highlighting.
 * @param {string}  [selectedBookmarkId] bookmarkId of the currently embedded bookmark, for highlighting.
 * @param {function} [onSelectWorkbook] Called with the clicked workbook node ({ urlId, name, ... }).
 * @param {function} [onSelectBookmark] Called with the clicked bookmark node ({ urlId, bookmarkId, name }).
 * @param {number}  [refreshSignal]   Bump this to force a refetch (e.g. after a bookmark is created/deleted).
 * @param {string}  [org]             Which Sigma org to read the tree from: 'legacy', or 'default' for the app's main org.
 * @param {function} [renderAlternate] Renders a second view from the same loaded response.
 * @param {boolean} [showAlternate]   Show the alternate view while keeping the tree's expansion state.
 */
export default function ContentTree({ compact = false, selectedUrlId, selectedBookmarkId, onSelectWorkbook, onSelectBookmark, refreshSignal, org = 'legacy', renderAlternate, showAlternate = false }) {
  const [state, setState] = useState({ status: 'loading' });

  const load = useCallback(async () => {
    setState({ status: 'loading' });
    try {
      const res = await fetch(`/api/sigma/tree?org=${encodeURIComponent(org)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load content tree.');
      setState({ status: 'ready', data });
    } catch (err) {
      setState({ status: 'error', error: err.message });
    }
  }, [org]);

  useEffect(() => { load(); }, [load, refreshSignal]);

  // ── Loading ──
  if (state.status === 'loading') {
    return (
      <div className={compact ? 'p-2 space-y-1.5' : 'p-4 space-y-2'}>
        {[...Array(compact ? 4 : 7)].map((_, i) => (
          <div
            key={i}
            className={`${compact ? 'h-6' : 'h-8'} rounded-lg bg-black/[0.04] animate-pulse`}
            style={{ marginLeft: `${(i % 3) * (compact ? 10 : 18)}px`, opacity: 1 - (i % 3) * 0.15 }}
          />
        ))}
      </div>
    );
  }

  // ── Error ──
  if (state.status === 'error') {
    return (
      <div className={`flex flex-col items-center justify-center gap-3 text-center ${compact ? 'p-3' : 'h-full gap-4 p-6'}`}>
        <div className="w-8 h-8 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
          <svg className="w-3.5 h-3.5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
        </div>
        <div>
          <p className="font-medium text-ink-primary text-xs mb-1">Couldn&apos;t load content</p>
          <p className="text-[11px] text-ink-secondary leading-relaxed">{state.error}</p>
        </div>
        <button
          onClick={load}
          className="inline-flex items-center gap-1.5 text-[11px] text-ink-secondary hover:text-ink-primary border border-black/[0.08] hover:border-black/[0.18] px-3 py-1.5 rounded-lg transition-all"
        >
          Retry
        </button>
      </div>
    );
  }

  const { data } = state;
  const isEmpty = !data.tree || data.tree.length === 0;

  return (
    <div className={`flex flex-col ${compact ? '' : 'h-full'}`}>
      {/* Header strip — in compact mode the workspace name is the tree's own
          collapsible root node below, so we don't repeat it here. */}
      <div className={`flex items-center gap-2 ${compact ? 'px-1 py-1' : 'px-4 py-2.5 border-b border-black/[0.06]'} shrink-0`}>
        {!compact && (
          <>
            <svg className="w-3.5 h-3.5 text-amber-500/90 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" />
            </svg>
            <span className="font-medium text-ink-primary truncate">{data.workspace}</span>
            <span className="text-ink-secondary">workspace</span>
          </>
        )}
        <div className="flex-1" />
        {!compact && (
          <span className="text-[11px] text-ink-secondary">
            via Sigma REST API · scoped to <span className="text-ink-primary">{data.sigmaEmail}</span>
          </span>
        )}
        <button
          onClick={load}
          title="Refresh"
          className="text-ink-secondary hover:text-brand-600 border border-black/[0.06] hover:border-brand-500/30 rounded-md p-1 transition-all shrink-0"
        >
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
          </svg>
        </button>
      </div>

      {/* Body */}
      {isEmpty ? (
        <div className={`flex flex-col items-center justify-center gap-3 text-center ${compact ? 'p-3' : 'flex-1 gap-4 p-6'}`}>
          <div className={`${compact ? 'w-8 h-8' : 'w-11 h-11'} rounded-full bg-black/[0.03] border border-black/[0.08] flex items-center justify-center shrink-0`}>
            <svg className={`text-zinc-400 ${compact ? 'w-3.5 h-3.5' : 'w-5 h-5'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" />
            </svg>
          </div>
          <div>
            <p className={`font-medium text-ink-primary mb-1 ${compact ? 'text-xs' : 'text-sm'}`}>
              No content visible in {data.workspace}
            </p>
            <p className={`text-ink-secondary leading-relaxed ${compact ? 'text-[11px]' : 'text-xs max-w-md'}`}>
              {data.member
                ? `This embed user has no access here yet. Add workbooks to the ${data.workspace} workspace and grant this user (or their team) access.`
                : `This embed user isn't provisioned in Sigma yet — open one of the embed pages first, then refresh.`}
            </p>
          </div>
        </div>
      ) : (
        <>
          <div hidden={showAlternate} className={compact ? 'overflow-auto' : 'flex-1 overflow-auto p-2'}>
            <ul>
              {/* Single collapsible root — rolls the whole tree up/down from the
                  workspace itself, in addition to each sub-folder's own toggle. */}
              <TreeNode
                key="__root__"
                node={{
                  key: '__root__',
                  name: data.workspace,
                  type: 'folder',
                  children: data.tree,
                }}
                depth={0}
                compact={compact}
                selectedUrlId={selectedUrlId}
                selectedBookmarkId={selectedBookmarkId}
                onSelectWorkbook={onSelectWorkbook}
                onSelectBookmark={onSelectBookmark}
              />
            </ul>
          </div>
          {showAlternate && renderAlternate?.(data)}
        </>
      )}
    </div>
  );
}
