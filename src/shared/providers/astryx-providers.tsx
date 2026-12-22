'use client';

import { InternationalizationProvider } from '@astryxdesign/core/i18n';
import { LinkProvider } from '@astryxdesign/core/Link';
import vietnamese from '@astryxdesign/core/locales/vi-VN.generated.js';
import { Theme } from '@astryxdesign/core/theme';
import { ToastViewport } from '@astryxdesign/core/Toast';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { useThemeMode } from '@/shared/theme/use-theme-mode';
import { giftcodeTheme } from '@/styles/giftcode';

const COMPONENT_MESSAGES = { 'vi-VN': vietnamese };
const ASTRYX_LOCALE: Record<string, string> = { vi: 'vi-VN', en: 'en-US' };

/**
 * Client composition root for both root layouts: the Astryx theme (following the `.dark` class),
 * next/link for every Astryx `href`, Astryx's own component strings in the page language, and the
 * one toast viewport.
 */
export function AstryxProviders({ locale, children }: { locale: string; children: ReactNode }) {
  const mode = useThemeMode();
  return (
    <Theme theme={giftcodeTheme} mode={mode}>
      <LinkProvider component={Link}>
        <InternationalizationProvider locale={ASTRYX_LOCALE[locale] ?? 'en-US'} messages={COMPONENT_MESSAGES}>
          <ToastViewport position="bottomEnd">{children}</ToastViewport>
        </InternationalizationProvider>
      </LinkProvider>
    </Theme>
  );
}
