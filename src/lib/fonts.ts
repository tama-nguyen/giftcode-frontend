import { Inter, JetBrains_Mono } from 'next/font/google';

/** Inter for every piece of UI text (latin + Vietnamese diacritics); globals.css reads --font-inter. */
export const inter = Inter({ subsets: ['latin', 'vietnamese'], variable: '--font-inter', display: 'swap' });
/** JetBrains Mono for gift codes, slugs and ids; globals.css reads --font-mono-src. */
export const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono-src', display: 'swap', weight: ['500', '700'] });
export const fontVars = `${inter.variable} ${mono.variable}`;
