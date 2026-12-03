'use client';

import { useId, useRef } from 'react';

const DISCOVERY = [
  { owner: 'Host app', label: 'Request the folder tree', endpoint: 'GET /api/sigma/tree' },
  { owner: 'Sigma REST API', label: 'List member files', endpoint: 'GET /v2/members/{memberId}/files' },
  { owner: 'Host app', label: 'Display the files', detail: 'Tree rows or Library tiles' },
];

const EMBEDDING = [
  { owner: 'Host app', label: 'Select a workbook', detail: 'The app opens a route with the workbook’s URL ID' },
  { owner: 'Host app', label: 'Sign the embed URL', endpoint: 'GET /api/sigma/jwt?urlId=…' },
  { owner: 'Sigma embed', label: 'Load the workbook', detail: 'Sigma applies the embed user’s permissions' },
];

function NavigationFlow({ steps }) {
  return (
    <ol role="list" className="grid gap-6 sm:grid-cols-3">
      {steps.map(({ owner, label, endpoint, detail }, index) => {
        const hostApp = owner === 'Host app';
        const cardStyle = hostApp ? 'border-brand-500/25 bg-brand-50' : 'border-teal-300 bg-teal-50';
        const ownerStyle = hostApp ? 'text-brand-700' : 'text-teal-900';

        return (
          <li key={label} className={`relative min-w-0 rounded-lg border p-3 ${cardStyle}`}>
            <p className={`text-xs font-semibold ${ownerStyle}`}>{owner}{hostApp && endpoint ? ' endpoint' : ''}</p>
            <p className="mt-1 text-sm font-semibold text-ink-primary">{label}</p>
            {endpoint ? (
              <code className="mt-1.5 block w-fit max-w-full break-words rounded bg-white/80 px-1.5 py-1 text-[11px] leading-snug text-ink-primary">
                {endpoint}
              </code>
            ) : (
              <p className="mt-1 text-xs leading-relaxed text-slate-700">{detail}</p>
            )}
            {index < steps.length - 1 && (
              <span aria-hidden="true" className="absolute left-1/2 top-full flex h-6 w-6 -translate-x-1/2 rotate-90 items-center justify-center text-slate-500 sm:left-full sm:top-1/2 sm:translate-x-0 sm:-translate-y-1/2 sm:rotate-0">
                →
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export default function FolderExplorerHelp() {
  const dialogRef = useRef(null);
  const dialogId = useId();
  const titleId = `${dialogId}-title`;

  return (
    <>
      <button
        type="button"
        aria-label="See how Folder Explorer works"
        aria-haspopup="dialog"
        aria-controls={dialogId}
        onClick={() => dialogRef.current?.showModal()}
        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-black/[0.15] text-xs font-semibold text-ink-secondary transition-colors hover:border-brand-500/40 hover:bg-brand-50 hover:text-brand-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      >
        i
      </button>

      <dialog
        ref={dialogRef}
        id={dialogId}
        aria-labelledby={titleId}
        className="m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-3xl overflow-y-auto rounded-2xl border border-black/10 bg-white p-0 text-ink-primary shadow-elevated backdrop:bg-black/40"
      >
        <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-black/[0.06] bg-white px-5 py-4 sm:px-6">
          <h2 id={titleId} className="font-display text-xl font-semibold leading-tight sm:text-2xl">
            How Folder Explorer works
          </h2>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="shrink-0 rounded-lg border border-black/10 px-3 py-1.5 text-xs font-medium text-ink-secondary hover:border-brand-500/40 hover:text-brand-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            Close
          </button>
        </header>

        <div className="space-y-6 p-5 sm:p-6">
          <section className="space-y-3">
            <h3 className="text-base font-semibold">Find workbooks</h3>
            <NavigationFlow steps={DISCOVERY} />
            <p className="text-sm leading-relaxed text-ink-secondary">
              The browser requests the tree from this site. The app server looks up the signed-in user&apos;s
              Sigma member ID, then calls Sigma&apos;s REST API for the files that member can access.
              The app filters those files to the configured workspace and builds the tree.
              Tree and Library display the same result and use the same route to open a workbook.
            </p>
          </section>

          <section className="space-y-3 border-t border-black/[0.06] pt-5">
            <h3 className="text-base font-semibold">Open a workbook</h3>
            <NavigationFlow steps={EMBEDDING} />
            <p className="text-sm leading-relaxed text-ink-secondary">
              The app sends the selected workbook&apos;s URL ID to its own server. The server builds the
              embed URL and signs a JWT for the same embed user. The browser loads that URL in the iframe,
              where Sigma serves the workbook.
            </p>
          </section>
        </div>
      </dialog>
    </>
  );
}
