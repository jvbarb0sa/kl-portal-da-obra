import type { ReactNode } from 'react';

interface PageHeroProps {
  title: string;
  subtitle: string;
  children?: ReactNode;
}

export function PageHero({ title, subtitle, children }: PageHeroProps) {
  return (
    <div
      className="relative overflow-hidden bg-card border border-border"
      style={{ borderRadius: 16 }}
    >
      <div
        className="h-[1.5px]"
        style={{ background: 'linear-gradient(90deg, #0f1f3d 0%, #e8472a 100%)' }}
      />
      <div className="px-6 py-5 flex items-center justify-between">
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: '#0d1829', letterSpacing: '-0.01em' }}>
            {title}
          </h1>
          <p style={{ fontSize: 13, color: '#718096', marginTop: 2 }}>
            {subtitle}
          </p>
        </div>
        {children && (
          <div className="hidden md:flex items-center gap-3">
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
