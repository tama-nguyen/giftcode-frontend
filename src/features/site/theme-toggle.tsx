'use client';

import { IconButton } from '@astryxdesign/core/IconButton';
import { toggleTheme } from '@/shared/theme/toggle-theme';
import { Moon, Sun } from '@/ui/icons/lucide';

/** The icon follows the .dark class through CSS, so nothing can get out of sync with the boot script. */
export function ThemeToggle({ label }: { label: string }) {
  return <IconButton label={label} variant="ghost" onClick={() => toggleTheme()} icon={<><Moon className="size-5 dark:hidden" aria-hidden /><Sun className="hidden size-5 dark:block" aria-hidden /></>} />;
}
