'use client';

import { AlertDialog } from '@astryxdesign/core/AlertDialog';
import { Button } from '@astryxdesign/core/Button';
import { Dialog } from '@astryxdesign/core/Dialog';
import { DialogHeader } from '@astryxdesign/core/Dialog';
import { TextInput } from '@astryxdesign/core/TextInput';
import { createContext, useCallback, useContext, useState, type FormEvent, type ReactNode } from 'react';

type Ask = { title: string; body?: string; confirm: string; danger?: boolean; /** Asks for a sentence too; the promise resolves with it. */ reason?: { label: string; initial: string } };
type Answer = { ok: false } | { ok: true; reason: string };

const Ctx = createContext<(ask: Ask) => Promise<Answer>>(async () => ({ ok: false }));
/** `const answer = await confirm({...})`: replaces window.confirm and window.prompt. */
export const useConfirm = () => useContext(Ctx);

/** A plain question is an Astryx AlertDialog; one that needs a reason is a small form Dialog. */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<{ ask: Ask; resolve: (a: Answer) => void } | null>(null);
  const [reason, setReason] = useState('');
  const confirm = useCallback((ask: Ask) => new Promise<Answer>((resolve) => { setReason(ask.reason?.initial ?? ''); setCurrent({ ask, resolve }); }), []);
  const finish = (a: Answer) => { current?.resolve(a); setCurrent(null); };
  const tooShort = reason.trim().length < 3;
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!tooShort) finish({ ok: true, reason: reason.trim() });
  }
  const ask = current?.ask;
  return (
    <Ctx.Provider value={confirm}>
      {children}
      {ask && !ask.reason && (
        <AlertDialog isOpen onOpenChange={(o) => { if (!o) finish({ ok: false }); }} title={ask.title} description={ask.body ?? ''} actionLabel={ask.confirm} cancelLabel="Hủy" actionVariant={ask.danger ? 'destructive' : 'primary'} onAction={() => finish({ ok: true, reason: '' })} />
      )}
      {ask?.reason && (
        <Dialog isOpen onOpenChange={(o) => { if (!o) finish({ ok: false }); }} width={440} purpose="form">
          <DialogHeader title={ask.title} subtitle={ask.body} onOpenChange={(o) => { if (!o) finish({ ok: false }); }} />
          <form onSubmit={submit} className="flex flex-col gap-4 p-5 pt-2">
            <TextInput label={ask.reason.label} value={reason} onChange={setReason} hasAutoFocus description="Ít nhất 3 ký tự, được lưu vào lịch sử." isRequired />
            <div className="flex justify-end gap-2">
              <Button label="Hủy" variant="ghost" onClick={() => finish({ ok: false })} />
              <Button label={ask.confirm} type="submit" variant={ask.danger ? 'destructive' : 'primary'} isDisabled={tooShort} />
            </div>
          </form>
        </Dialog>
      )}
    </Ctx.Provider>
  );
}
