'use client';

import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Selector } from '@astryxdesign/core/Selector';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useEffect, useState, type FormEvent } from 'react';
import { clientId } from '@/lib/client';
import { sendSubmission } from '@/shared/api/public/actions';
import type { Messages } from '@/lib/i18n';
import { CircleCheck } from '@/ui/icons/lucide';

type State = 'idle' | 'sending' | 'ok' | 'error' | 'limited';

export function SubmitForm({ m, games }: { m: Messages; games: { slug: string; name: string }[] }) {
  const [state, setState] = useState<State>('idle');
  const [game, setGame] = useState(games[0]?.slug ?? '');
  const [code, setCode] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  // The page is static, so ?game=slug (from a game page) is read in the browser.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get('game');
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one read of the URL after hydration
    if (wanted && games.some((g) => g.slug === wanted)) setGame(wanted);
  }, [games]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState('sending');
    const res = await sendSubmission({ gameSlug: game, code: code.trim(), sourceUrl: sourceUrl.trim() || undefined, website: f.get('website'), clientId: clientId() });
    setState(res?.ok ? 'ok' : res?.status === 429 ? 'limited' : 'error');
  }

  if (state === 'ok') {
    return (
      <div className="flex flex-col items-center py-6 text-center">
        <CircleCheck className="size-10 text-success" aria-hidden />
        <p role="status" className="mt-3 text-base font-semibold">{m.sent}</p>
        <div className="mt-5"><Button label={m.sendAnother} variant="secondary" onClick={() => { setCode(''); setSourceUrl(''); setState('idle'); }} /></div>
      </div>
    );
  }
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <Selector label={m.game} options={games.map((g) => ({ value: g.slug, label: g.name }))} value={game} onChange={setGame} hasSearch={games.length > 8} isRequired />
      <TextInput label={m.code} value={code} onChange={setCode} htmlName="code" isRequired autoComplete="off" hasSpellCheck={false} />
      <TextInput label={m.sourceUrl} description={m.sourceHint} type="url" value={sourceUrl} onChange={setSourceUrl} htmlName="sourceUrl" placeholder="https://" />
      {/* honeypot: real users never see or fill this */}
      <div className="absolute -left-[9999px] size-px overflow-hidden" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      <Button type="submit" label={state === 'sending' ? m.sending : m.send} variant="primary" size="lg" width="100%" isLoading={state === 'sending'} isDisabled={code.trim().length < 3 || !game} />
      {(state === 'error' || state === 'limited') && <div role="alert"><Banner status="error" title={state === 'limited' ? m.tooMany : m.failed} /></div>}
      <p className="text-center text-small text-fg-muted">{m.noAccount}</p>
    </form>
  );
}
