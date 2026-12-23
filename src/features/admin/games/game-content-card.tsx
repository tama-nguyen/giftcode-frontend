'use client';

import { Tab, TabList } from '@astryxdesign/core/TabList';
import { useState } from 'react';
import type { GameDetail, Translation } from '@/shared/api/contracts/admin';
import { VStack } from '@astryxdesign/core/Stack';
import { Panel } from '@/ui/panel';
import { SettingsSection } from '../shared/page-section';
import { FArea, FCheck, FText } from '../shared/fields';
import { formatFaq, removeName, tName } from './game-form-body';
import { LOCALES, type FormLocale } from './game-options';

/** Texts in both languages. Both panels stay mounted (one hidden) so the hidden language is still submitted. */
export function GameContentCard({ game }: { game?: GameDetail }) {
  const [tab, setTab] = useState<string>('vi');
  return (
    <SettingsSection id="game-content" title="Nội dung" description="Tên, giới thiệu, cách nhập code và SEO cho từng ngôn ngữ. Một ngôn ngữ chỉ được lưu khi có tên; muốn bỏ hẳn một ngôn ngữ thì đánh dấu Xóa bản dịch; cần ít nhất một ngôn ngữ để đăng game.">
      <Panel>
        <VStack gap={5}>
          <TabList value={tab} onChange={setTab} hasDivider role="tablist">{LOCALES.map((l) => <Tab key={l.value} value={l.value} label={l.label} panelId={`lang-${l.value}`} />)}</TabList>
          {LOCALES.map((l) => <div key={l.value} id={`lang-${l.value}`} role="tabpanel" hidden={tab !== l.value}><LocaleFields locale={l.value} label={l.label} t={game?.translations[l.value]} /></div>)}
        </VStack>
      </Panel>
    </SettingsSection>
  );
}

function LocaleFields({ locale: l, label, t }: { locale: FormLocale; label: string; t?: Translation }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {t && <div className="sm:col-span-2"><FCheck name={removeName(l)} label={`Xóa bản dịch ${label}`} description="Xóa toàn bộ nội dung của ngôn ngữ này khi bấm Lưu thay đổi. Game phải còn ít nhất một ngôn ngữ." /></div>}
      <FText label={`Tên (${label})`} name={tName('name', l)} defaultValue={t?.name ?? ''} />
      <FText label={`Tên khác (${label})`} name={tName('alt', l)} description="Cách nhau bằng dấu phẩy. Gồm cả cách người chơi hay gõ." defaultValue={(t?.altNames ?? []).join(', ')} />
      <div className="sm:col-span-2"><FText label={`Câu giới thiệu (${label})`} name={tName('tagline', l)} description="Hiện ở đầu trang game, tối đa 160 ký tự." defaultValue={t?.tagline ?? ''} /></div>
      <div className="sm:col-span-2"><FArea label={`Mô tả (${label})`} name={tName('desc', l)} maxLength={5000} defaultValue={t?.description ?? ''} /></div>
      <div className="sm:col-span-2"><FArea label={`Cách nhập code (${label})`} name={tName('redeem', l)} description="Mỗi bước một dòng." rows={4} maxLength={5000} defaultValue={t?.redeemInstructions ?? ''} /></div>
      <div className="sm:col-span-2"><FArea label={`Hướng dẫn (${label})`} name={tName('guide', l)} description="Dòng trống tách đoạn, '## Tiêu đề' là đề mục, dòng bắt đầu bằng '- ' là danh sách." rows={5} maxLength={8000} defaultValue={t?.guide ?? ''} /></div>
      <div className="sm:col-span-2"><FArea label={`Câu hỏi thường gặp (${label})`} name={tName('faq', l)} description="Mỗi mục cách nhau một dòng trống: dòng đầu là câu hỏi, các dòng sau là câu trả lời." rows={4} defaultValue={formatFaq(t?.faq)} /></div>
      <FText label={`Tiêu đề SEO (${label})`} name={tName('seoTitle', l)} description="Tối đa 70 ký tự. Viết {month} để chèn tháng cập nhật gần nhất. Để trống thì tự tạo." defaultValue={t?.seoTitle ?? ''} />
      <FText label={`Mô tả SEO (${label})`} name={tName('seoDesc', l)} description="Tối đa 170 ký tự." defaultValue={t?.seoDescription ?? ''} />
    </div>
  );
}
