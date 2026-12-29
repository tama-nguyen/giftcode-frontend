/** IPv4 and IPv6 network ranges ("66.249.64.0/27", "2001:4860:4801::/48") and the test whether an address is in one. */

export interface Cidr { v6: boolean; base: bigint; bits: number }

function v4(ip: string): bigint | null {
  const parts = ip.split('.');
  if (parts.length !== 4) return null;
  let n = 0n;
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p) || Number(p) > 255) return null;
    n = (n << 8n) | BigInt(p);
  }
  return n;
}

function v6(ip: string): bigint | null {
  const [head, tail, extra] = ip.toLowerCase().split('::');
  if (extra !== undefined) return null;
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const groups = tail === undefined ? left : [...left, ...Array<string>(8 - left.length - right.length).fill('0'), ...right];
  if (groups.length !== 8) return null;
  let n = 0n;
  for (const g of groups) {
    if (!/^[0-9a-f]{1,4}$/.test(g)) return null;
    n = (n << 16n) | BigInt(`0x${g}`);
  }
  return n;
}

/** An address as a number, with "::ffff:1.2.3.4" read as the IPv4 address it carries. */
function parse(ip: string): { v6: boolean; n: bigint } | null {
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
  const four = v4(mapped ? mapped[1]! : ip);
  if (four !== null) return { v6: false, n: four };
  const six = ip.includes(':') ? v6(ip) : null;
  return six === null ? null : { v6: true, n: six };
}

export function parseCidr(cidr: string): Cidr | null {
  const [ip = '', len] = cidr.trim().split('/');
  const addr = parse(ip);
  const width = addr?.v6 ? 128 : 32;
  const bits = len === undefined ? width : Number(len);
  if (!addr || !Number.isInteger(bits) || bits < 0 || bits > width) return null;
  const shift = BigInt(width - bits);
  return { v6: addr.v6, base: (addr.n >> shift) << shift, bits };
}

export function inRanges(ip: string, ranges: readonly Cidr[]): boolean {
  const addr = parse(ip);
  if (!addr) return false;
  return ranges.some((r) => {
    if (r.v6 !== addr.v6) return false;
    const shift = BigInt((r.v6 ? 128 : 32) - r.bits);
    return (addr.n >> shift) << shift === r.base;
  });
}
