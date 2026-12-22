'use client';

import { reopenConsent } from '@/lib/consent';

export const CookieSettingsButton = ({ label, className }: { label: string; className?: string }) => <button type="button" onClick={reopenConsent} className={className}>{label}</button>;
