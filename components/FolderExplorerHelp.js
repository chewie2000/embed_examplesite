'use client';

import { useId, useRef } from 'react';

const DISCOVERY = [
  { label: 'Host app requests the tree', detail: 'GET /api/sigma/tree' },
  { label: 'App server lists member files', detail: 'GET /v2/members/{memberId}/files' },
  { label: 'Host app renders the tree', detail: 'Accessible files in the configured workspace' },
];

const EMBEDDING = [
  { label: 'User selects a workbook', detail: 'The host route contains its URL ID' },
  { label: 'App server signs the embed URL', detail: 'GET /api/sigma/jwt?urlId=…' },
  { label: 'Sigma loads the workbook', detail: 'The iframe opens as the embed user' },
];

function NavigationFlow({ steps }) {
  return (
    <ol role="list" className="grid gap-6 sm:grid-cols-3">
      {steps.map(({ label, detail }, index) => (
        <li key={label} className="relative min-w-0 rounded-lg border border-brand-500/15 bg-brand-50 p-3">
          <p className="text-sm font-semibold text-ink-primary">{label}</p>
          <p className="mt-1 break-words text-xs leading-relaxed text-ink-secondary">{detail}</p>
          {index < steps.length - 1 && (
            <span aria-hidden="true" className="absolute left-1/2 top-full flex h-6 w-6 -translate-x-1/2 rotate-90 items-center justify-center text-brand-600 sm:left-full sm:top-1/2 sm:translate-x-0 sm:-translate-y-1/2 sm:rotate-0">
              →
            </span>
          )}
        </li>
      ))}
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
              The server resolves the signed-in user&apos;s Sigma member ID from their embed email.
              It calls Sigma&apos;s REST API to list that member&apos;s files, filters them to the configured
              workspace, and uses the folder paths to build the tree.
            </p>
          </section>

          <section className="space-y-3 border-t border-black/[0.06] pt-5">
            <h3 className="text-base font-semibold">Open a workbook</h3>
            <NavigationFlow steps={EMBEDDING} />
            <p className="text-sm leading-relaxed text-ink-secondary">
              Clicking a workbook opens a route in the host app using the workbook&apos;s URL ID from the
              file list. The server builds the embed URL and signs a JWT for the same embed user.
              The browser sets the iframe&apos;s source to that URL, and Sigma applies the user&apos;s permissions.
            </p>
          </section>
        </div>
      </dialog>
    </>
  );
}
