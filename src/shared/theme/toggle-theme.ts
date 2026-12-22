import { THEME_KEY } from '@/lib/boot-script';

/** Flips the `.dark` class on <html> and remembers the choice. Returns the new mode. */
export function toggleTheme(): 'dark' | 'light' {
  const dark = document.documentElement.classList.toggle('dark');
  try {
    localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
  } catch {
    /* the choice lasts for this page only */
  }
  return dark ? 'dark' : 'light';
}
