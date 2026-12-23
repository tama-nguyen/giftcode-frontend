'use client';

import { Button } from '@astryxdesign/core/Button';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import type { FormEvent, ReactNode } from 'react';

/**
 * An Astryx form Dialog with header, a scrolling body and a footer holding Cancel + the submit
 * button. Fields go in `children` (a two-column grid from `sm` up).
 */
export function FormDialog({ title, subtitle, onClose, onSubmit, submitLabel, busy, canSubmit = true, width = 640, children, grid = true }: { title: string; subtitle?: string; onClose: () => void; onSubmit: () => void; submitLabel: string; busy?: boolean; canSubmit?: boolean; width?: number; children: ReactNode; grid?: boolean }) {
  const submit = (e: FormEvent) => { e.preventDefault(); if (canSubmit && !busy) onSubmit(); };
  return (
    <Dialog isOpen onOpenChange={(o) => { if (!o) onClose(); }} width={width} purpose="form" aria-label={title}>
      <DialogHeader title={title} subtitle={subtitle} onOpenChange={(o) => { if (!o) onClose(); }} hasDivider />
      <form onSubmit={submit} className="flex min-h-0 flex-col">
        <div className={`min-h-0 overflow-y-auto ${grid ? 'grid gap-4 p-5 sm:grid-cols-2' : 'flex flex-col gap-4 p-5'}`}>{children}</div>
        <div className="flex justify-end gap-2 border-t border-border px-5 py-3">
          <Button label="Hủy" variant="ghost" onClick={onClose} />
          <Button label={submitLabel} type="submit" variant="primary" isLoading={busy} isDisabled={!canSubmit} />
        </div>
      </form>
    </Dialog>
  );
}

/** Spans both columns of a FormDialog grid. */
export const Wide = ({ children }: { children: ReactNode }) => <div className="sm:col-span-2">{children}</div>;
