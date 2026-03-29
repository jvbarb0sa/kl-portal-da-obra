import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

const heroTransition = { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] as const };
const childVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { ...heroTransition, delay: i * 0.07 },
  }),
};

interface PageHeroProps {
  title: string;
  subtitle: string;
  children?: ReactNode;
  variant?: 'default' | 'orange';
  icon?: ReactNode;
}

export function PageHero({ title, subtitle, children, variant = 'default', icon }: PageHeroProps) {
  if (variant === 'orange') {
    return (
      <motion.div
        className="relative overflow-hidden"
        style={{
          width: '100%',
          background: 'linear-gradient(135deg, #e8472a 0%, #c73a22 100%)',
          borderRadius: 16,
          padding: '32px 36px',
        }}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={heroTransition}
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

        <div className="relative flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {icon && (
              <motion.div
                className="shrink-0 flex items-center justify-center"
                style={{
                  width: 48, height: 48, borderRadius: 14,
                  background: 'rgba(255,255,255,0.12)',
                  backdropFilter: 'blur(8px)',
                  border: '1px solid rgba(255,255,255,0.10)',
                }}
                custom={0}
                initial="hidden"
                animate="visible"
                variants={childVariants}
              >
                <div className="text-white [&>svg]:h-5 [&>svg]:w-5">{icon}</div>
              </motion.div>
            )}
            <motion.div custom={1} initial="hidden" animate="visible" variants={childVariants}>
              <h1 style={{ fontSize: 22, fontWeight: 700, color: '#ffffff', letterSpacing: '-0.02em', lineHeight: 1.2 }}>
                {title}
              </h1>
              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)', marginTop: 3 }}>
                {subtitle}
              </p>
            </motion.div>
          </div>
          {children && (
            <motion.div className="hidden md:flex items-center gap-3" custom={2} initial="hidden" animate="visible" variants={childVariants}>
              {children}
            </motion.div>
          )}
        </div>
      </motion.div>
    );
  }

  // Default variant — white card with gradient stripe
  return (
    <motion.div
      className="relative overflow-hidden bg-card border border-border"
      style={{ borderRadius: 16 }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={heroTransition}
    >
      <div
        className="h-[1.5px]"
        style={{ background: 'linear-gradient(90deg, #0f1f3d 0%, #e8472a 100%)' }}
      />
      <div className="px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {icon && (
            <motion.div
              className="shrink-0 flex items-center justify-center bg-muted"
              style={{ width: 48, height: 48, borderRadius: 14 }}
              custom={0}
              initial="hidden"
              animate="visible"
              variants={childVariants}
            >
              <div className="text-foreground [&>svg]:h-5 [&>svg]:w-5">{icon}</div>
            </motion.div>
          )}
          <motion.div custom={1} initial="hidden" animate="visible" variants={childVariants}>
            <h1 className="text-foreground" style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.2 }}>
              {title}
            </h1>
            <p className="text-muted-foreground" style={{ fontSize: 13, marginTop: 3 }}>
              {subtitle}
            </p>
          </motion.div>
        </div>
        {children && (
          <motion.div className="hidden md:flex items-center gap-3" custom={2} initial="hidden" animate="visible" variants={childVariants}>
            {children}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

/** Glassmorphism stat chip for use inside PageHero (orange variant) */
export function HeroStatChip({ label, value, icon: chipIcon }: { label: string; value: string | number; icon?: ReactNode }) {
  return (
    <div
      className="flex items-center gap-3"
      style={{
        background: 'rgba(255,255,255,0.14)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '1px solid rgba(255,255,255,0.18)',
        borderRadius: 14,
        padding: '12px 20px',
        minWidth: 80,
        boxShadow: '0 4px 16px -4px rgba(0,0,0,0.10)',
      }}
    >
      {chipIcon && (
        <div
          className="flex items-center justify-center shrink-0"
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: 'rgba(255,255,255,0.15)',
          }}
        >
          <div className="text-white/70 [&>svg]:h-4 [&>svg]:w-4">{chipIcon}</div>
        </div>
      )}
      <div className="flex flex-col">
        <span
          className="tabular-nums"
          style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.50)', lineHeight: 1 }}
        >
          {label}
        </span>
        <span
          className="tabular-nums"
          style={{ fontSize: 22, fontWeight: 800, color: '#ffffff', lineHeight: 1.15, marginTop: 2, letterSpacing: '-0.3px' }}
        >
          {value}
        </span>
      </div>
    </div>
  );
}
