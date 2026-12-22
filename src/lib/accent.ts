/** Accent colour for a game page: the configured hex, otherwise a stable hue derived from the slug so every game still looks distinct. */
export function accentFor(slug: string, configured?: string | null): string {
  if (configured && /^#[0-9a-fA-F]{6}$/.test(configured)) return configured;
  let h = 0;
  for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return `hsl(${h} 70% 45%)`;
}
