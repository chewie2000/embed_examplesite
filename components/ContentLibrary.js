'use client';

import { useRef } from 'react';
import { TypeIcon, TYPE_LABEL } from './ContentTree';

const FOCUS_RING = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500';

function LibraryTile({ node, selectedUrlId, selectedBookmarkId, onOpenFolder, onSelectWorkbook, onSelectBookmark }) {
  const isFolder = node.type === 'folder';
  const isWorkbook = node.type === 'workbook';
  const open = isFolder ? onOpenFolder : isWorkbook ? onSelectWorkbook : null;
  const bookmarks = isWorkbook ? (node.children ?? []).filter((child) => child.type === 'bookmark') : [];
  const isSelected = isWorkbook && node.urlId === selectedUrlId && !selectedBookmarkId;
  const hasSelectedBookmark = bookmarks.some((bookmark) => bookmark.bookmarkId === selectedBookmarkId);
  const label = (
    <>
      <span aria-hidden="true" className="flex h-7 w-7 items-center justify-center rounded-md bg-black/[0.04]">
        <TypeIcon type={node.type} />
      </span>
      <span className="text-[10px] font-medium capitalize text-ink-secondary">
        {TYPE_LABEL[node.type] ?? node.type.replaceAll('-', ' ')}
      </span>
      <span className="line-clamp-2 break-words text-xs font-semibold text-ink-primary" title={node.name}>
        {node.name}
      </span>
    </>
  );
  const tileStyle = 'flex w-full min-w-0 flex-1 flex-col items-start gap-1 rounded-lg p-2.5 text-left';

  return (
    <li className={`flex min-w-0 flex-col rounded-lg border ${isSelected || hasSelectedBookmark ? 'border-brand-500/30 bg-brand-50' : 'border-black/[0.08] bg-white'}`}>
      {open ? (
        <button
          type="button"
          aria-current={isSelected ? 'true' : undefined}
          onClick={() => open(node)}
          className={`${tileStyle} transition-colors hover:bg-brand-50 ${FOCUS_RING}`}
        >
          {label}
        </button>
      ) : (
        <div className={tileStyle}>{label}</div>
      )}

      {bookmarks.map((bookmark) => (
        <button
          key={bookmark.key}
          type="button"
          aria-current={bookmark.bookmarkId === selectedBookmarkId ? 'true' : undefined}
          onClick={() => onSelectBookmark(bookmark)}
          className={`flex min-w-0 items-center gap-1 rounded-b-lg border-t border-black/[0.06] px-2 py-2 text-left text-[11px] text-brand-700 hover:bg-brand-50 ${FOCUS_RING}`}
        >
          <span aria-hidden="true"><TypeIcon type="bookmark" /></span>
          <span className="truncate" title={bookmark.name}>{bookmark.name}</span>
        </button>
      ))}
    </li>
  );
}

export default function ContentLibrary({ workspace, tree, folderKeys, onFolderChange, selectedUrlId, selectedBookmarkId, onSelectWorkbook, onSelectBookmark }) {
  const breadcrumbRef = useRef(null);
  const breadcrumbs = [{ name: workspace }];
  let entries = tree;

  // If a refresh removes a folder, show the closest ancestor still available.
  for (const key of folderKeys) {
    const folder = entries.find((node) => node.type === 'folder' && node.key === key);
    if (!folder) break;
    breadcrumbs.push(folder);
    entries = folder.children ?? [];
  }

  function navigate(keys) {
    onFolderChange(keys);
    breadcrumbRef.current?.focus();
  }

  return (
    <div className="space-y-2 px-2 pb-1">
      <nav ref={breadcrumbRef} tabIndex={-1} aria-label="Library folder path" className="rounded-sm">
        <ol role="list" className="flex flex-wrap items-center gap-1 text-xs">
          {breadcrumbs.map(({ key, name }, index) => (
            <li key={key ?? '__workspace__'} className="flex min-w-0 items-center gap-1">
              {index > 0 && <span className="text-ink-secondary" aria-hidden="true">/</span>}
              {index === breadcrumbs.length - 1 ? (
                <span aria-current="location" className="break-all font-semibold text-ink-primary">{name}</span>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate(folderKeys.slice(0, index))}
                  className={`rounded-sm break-all text-brand-700 hover:underline ${FOCUS_RING}`}
                >
                  {name}
                </button>
              )}
            </li>
          ))}
        </ol>
      </nav>

      {entries.length ? (
        <ul role="list" className="grid grid-cols-2 gap-2">
          {entries.map((node) => (
            <LibraryTile
              key={node.key}
              node={node}
              selectedUrlId={selectedUrlId}
              selectedBookmarkId={selectedBookmarkId}
              onOpenFolder={(folder) => navigate([...folderKeys.slice(0, breadcrumbs.length - 1), folder.key])}
              onSelectWorkbook={onSelectWorkbook}
              onSelectBookmark={onSelectBookmark}
            />
          ))}
        </ul>
      ) : (
        <p className="rounded-lg border border-black/[0.06] p-3 text-xs text-ink-secondary">No accessible files in this folder.</p>
      )}
    </div>
  );
}
