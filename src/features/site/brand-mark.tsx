import Image from 'next/image';
import { LogoMark } from '@/ui/logo-mark';

/** The uploaded logo, or the built-in ticket mark. Decorative: the site name is written next to it. */
export const BrandMark = ({ logoUrl }: { logoUrl: string | null }) => (logoUrl
  ? <Image unoptimized src={logoUrl} alt="" width={128} height={32} loading="eager" referrerPolicy="no-referrer" className="h-8 w-auto max-w-20 shrink-0 object-contain" />
  : <LogoMark className="size-8" />);
