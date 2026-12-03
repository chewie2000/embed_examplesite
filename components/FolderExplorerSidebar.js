'use client';

import { useState } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import ContentLibrary from './ContentLibrary';
import ContentTree from './ContentTree';
import FolderExplorerHelp from './FolderExplorerHelp';
import { useDashboardChrome } from '@/lib/dashboard-context';

/**
 * Folder Explorer's left panel shows the default org's content tree and
 * explains how the host app opens workbooks from it.
 */
export default function FolderExplorerSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { treeRefreshSignal } = useDashboardChrome();
  const [view, setView] = useState('Tree');
  const [libraryPath, setLibraryPath] = useState([]);

  const base = '/dashboard/folder-explorer/browse/';
  const isBrowseView = pathname.startsWith(base);
  const browseUrlId = isBrowseView ? pathname.split(base)[1] : undefined;
  const browseBookmarkId = searchParams.get('bookmark') || undefined;
  const selectedUrlId = isBrowseView && !browseBookmarkId ? browseUrlId : undefined;
  const selectedBookmarkId = isBrowseView ? browseBookmarkId : undefined;

  // Carry the menu/Assistant switches across selections so they stay put
  // while browsing.
  const carryMenuParams = (qs) => {
    for (const k of ['menu', 'pos', 'assistant']) {
      if (searchParams.has(k)) qs.set(k, searchParams.get(k));
    }
    return qs;
  };

  const handleSelectWorkbook = (node) => {
    const qs = carryMenuParams(new URLSearchParams({ name: node.name }));
    router.push(`${base}${node.urlId}?${qs.toString()}`);
  };

  const handleSelectBookmark = (node) => {
    const qs = carryMenuParams(new URLSearchParams({ name: node.name, bookmark: node.bookmarkId, auto: '1' }));
    if (node.parentName) qs.set('parent', node.parentName);
    router.push(`${base}${node.urlId}?${qs.toString()}`);
  };

  return (
    <aside className="w-64 lg:w-80 shrink-0 border-r border-black/[0.06] bg-white flex flex-col pt-3">
      <h2 className="shrink-0 mb-1 px-3 text-[10px] font-semibold text-ink-secondary uppercase tracking-widest">
        Folder Explorer
      </h2>
      <div role="group" aria-label="Navigation view" className="mx-3 mt-1 flex shrink-0 gap-1 rounded-lg border border-black/[0.06] bg-black/[0.03] p-1">
        {['Tree', 'Library'].map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={view === option}
            onClick={() => setView(option)}
            className={`flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-500 ${
              view === option ? 'bg-white text-brand-700 shadow-sm' : 'text-ink-secondary hover:text-ink-primary'
            }`}
          >
            {option}
          </button>
        ))}
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto px-1 pb-3">
        <ContentTree
          compact
          org="default"
          selectedUrlId={selectedUrlId}
          selectedBookmarkId={selectedBookmarkId}
          onSelectWorkbook={handleSelectWorkbook}
          onSelectBookmark={handleSelectBookmark}
          refreshSignal={treeRefreshSignal}
          showAlternate={view === 'Library'}
          renderAlternate={({ tree, workspace }) => (
            <ContentLibrary
              tree={tree}
              workspace={workspace}
              libraryPath={libraryPath}
              onPathChange={setLibraryPath}
              selectedUrlId={selectedUrlId}
              selectedBookmarkId={selectedBookmarkId}
              onSelectWorkbook={handleSelectWorkbook}
              onSelectBookmark={handleSelectBookmark}
            />
          )}
        />

        <section aria-labelledby="folder-explorer-help" className="mx-2 mt-3 rounded-lg border border-black/[0.06] bg-black/[0.02] p-3">
          <h3 id="folder-explorer-help" className="mb-2 text-sm font-semibold text-ink-primary">
            How it works
          </h3>
          <div className="space-y-2 text-xs leading-relaxed text-ink-secondary">
            <p>
              <strong className="font-semibold text-ink-primary">Find workbooks.</strong>{' '}
              The app calls Sigma&apos;s List member files API for the signed-in embed user
              and shows their accessible folders and workbooks in the configured workspace.
            </p>
            <p>
              <strong className="font-semibold text-ink-primary">Open a workbook.</strong>{' '}
              Selecting a workbook sends its URL ID to the app&apos;s server, which signs an
              embed URL for that user. The host app loads that URL in the iframe.
            </p>
            <div className="flex items-center gap-2">
              <a
                href="https://help.sigmacomputing.com/reference/list-accessible-inodes"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-brand-600 hover:text-brand-700 hover:underline"
              >
                List member files API <span aria-hidden="true">↗</span>
              </a>
              <FolderExplorerHelp />
            </div>
          </div>
        </section>
      </div>
    </aside>
  );
}
