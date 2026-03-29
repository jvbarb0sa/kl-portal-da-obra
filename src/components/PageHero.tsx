import type { ReactNode } from 'react';

interface PageHeroProps {
  title: string;
  subtitle: string;
  children?: ReactNode;
  variant?: 'default' | 'orange';
}

export function PageHero({ title, subtitle, children, variant = 'default' }: PageHeroProps) {
  if (variant === 'orange') {
    return (
      <div
        className="relative overflow-hidden"
        style={{
          width: '100%',
          background: 'linear-gradient(135deg, #e8472a 0%, #c73a22 100%)',
          borderRadius: 16,
          padding: '28px 32px',
        }}
      >
        {/* Geometric pattern overlay */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `
              radial-gradient(circle at 20% 80%, rgba(255,255,255,0.06) 0%, transparent 50%),
              radial-gradient(circle at 80% 20%, rgba(255,255,255,0.08) 0%, transparent 50%),
              linear-gradient(135deg, transparent 25%, rgba(255,255,255,0.02) 25%, rgba(255,255,255,0.02) 50%, transparent 50%, transparent 75%, rgba(255,255,255,0.02) 75%)
            `,
            backgroundSize: '100% 100%, 100% 100%, 40px 40px',
          }}
        />

        {/* Bottom edge highlight */}
        <div
          className="pointer-events-none absolute bottom-0 left-0 right-0"
          style={{ height: 1, background: 'rgba(255,255,255,0.10)' }}
        />

        <div className="relative flex items-center justify-between">
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700, color: '#ffffff', letterSpacing: '-0.01em' }}>
              {title}
            </h1>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.70)', marginTop: 2 }}>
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

  // Default variant — white card with gradient stripe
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
          <h1 className="text-foreground" style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.01em' }}>
            {title}
          </h1>
          <p className="text-muted-foreground" style={{ fontSize: 13, marginTop: 2 }}>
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
