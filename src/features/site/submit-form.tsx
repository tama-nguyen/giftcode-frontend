'use client';

import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { Selector } from '@astryxdesign/core/Selector';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/VStack';
import { useState, type FormEvent } from 'react';
import { clientId } from '@/lib/client';
import { fill, type Messages } from '@/lib/i18n';
import { sendSubmission } from '@/shared/api/public/actions';
import { CircleCheck } from '@/ui/icons/lucide';
import { GameIcon } from './game-icon';

type State = 'idle' | 'sending' | 'ok' | 'error' | 'limited';
export type SubmitGame = { slug: string; name: string; iconUrl: string | null; activeCodeCount: number };

/** The chosen game with what is already listed for it, so a reader checks before sending a duplicate. */
function ChosenGame({ game, locale, m }: { game: SubmitGame; locale: string; m: Messages }) {
  return (
    <Card variant="muted" padding={3}>
      <HStack gap={3} align="center">
        <GameIcon game={game} px={40} />
        <VStack gap={0.5} className="min-w-0 flex-1">
          <Text weight="semibold" maxLines={1}>{game.name}</Text>
          <Text type="supporting">{game.activeCodeCount > 0 ? fill(m.gameHasCodes, { n: game.activeCodeCount }) : m.gameNoCodes}</Text>
        </VStack>
        {game.activeCodeCount > 0 && <span className="shrink-0"><Link href={`/${locale}/games/${game.slug}/codes`} target="_blank" weight="semibold">{m.viewListed}</Link></span>}
      </HStack>
    </Card>
  );
}

/**
 * The submission form: game, code, what it gives and where it was posted. Picking a game shows what
 * that game already lists. The page reads `?game=slug` (from a game page or the "waiting" list) and
 * passes it as `initialGame`.
 */
export function SubmitForm({ m, games, locale, initialGame }: { m: Messages; games: SubmitGame[]; locale: string; initialGame?: string }) {
  const [state, setState] = useState<State>('idle');
  const [game, setGame] = useState(initialGame ?? games[0]?.slug ?? '');
  const [code, setCode] = useState('');
  const [reward, setReward] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const chosen = games.find((g) => g.slug === game);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState('sending');
    const res = await sendSubmission({ gameSlug: game, code: code.trim(), rewardText: reward.trim() || undefined, sourceUrl: sourceUrl.trim() || undefined, website: f.get('website'), clientId: clientId() });
    setState(res?.ok ? 'ok' : res?.status === 429 ? 'limited' : 'error');
  }

  if (state === 'ok') {
    return (
      <span role="status" className="block">
        <EmptyState icon={<CircleCheck className="size-10" aria-hidden />} title={m.sent} headingLevel={2}
          actions={<Button label={m.sendAnother} variant="secondary" onClick={() => { setCode(''); setReward(''); setSourceUrl(''); setState('idle'); }} />} />
      </span>
    );
  }
  return (
    <form onSubmit={onSubmit}>
      <VStack gap={5}>
        <VStack gap={3}>
          <Selector label={m.game} value={game} onChange={setGame} hasSearch={games.length > 8} isRequired
            options={games.map((g) => ({ value: g.slug, label: g.name, icon: <GameIcon game={g} px={20} /> }))} />
          {chosen && <ChosenGame game={chosen} locale={locale} m={m} />}
        </VStack>
        <TextInput label={m.code} value={code} onChange={setCode} htmlName="code" isRequired autoComplete="off" hasSpellCheck={false} size="lg" />
        <TextInput label={m.rewardText} description={m.rewardHint} value={reward} onChange={setReward} htmlName="rewardText" autoComplete="off" />
        <TextInput label={m.sourceUrl} description={m.sourceHint} type="url" value={sourceUrl} onChange={setSourceUrl} htmlName="sourceUrl" placeholder="https://" />
        {/* honeypot: real users never see or fill this */}
        <span className="absolute -left-[9999px] size-px overflow-hidden" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></span>
        <Button type="submit" label={state === 'sending' ? m.sending : m.send} variant="primary" size="lg" width="100%" isLoading={state === 'sending'} isDisabled={code.trim().length < 3 || !game} />
        {(state === 'error' || state === 'limited') && <span role="alert" className="block"><Banner status="error" title={state === 'limited' ? m.tooMany : m.failed} /></span>}
        <Text type="supporting">{m.noAccount}</Text>
      </VStack>
    </form>
  );
}
