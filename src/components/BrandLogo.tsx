import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import logoWhite from '@/assets/logo-klia-white.svg';
import logoDark from '@/assets/logo-klia-dark.svg';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  className?: string;
  alt?: string;
}

/**
 * KLIA logo that auto-swaps with the active theme.
 * - dark theme → white logo
 * - light theme → dark logo
 * Renders the white logo on first paint to avoid hydration flicker.
 */
export function BrandLogo({ className, alt = 'KLIA Hub' }: BrandLogoProps) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const src = mounted && resolvedTheme === 'light' ? logoDark : logoWhite;

  return <img src={src} alt={alt} className={cn(className)} />;
}
