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

export function PageHero({ title, subtitle, children, icon }: PageHeroProps) {
  return (
    <motion.div
      className="relative overflow-hidden surface-hero"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={heroTransition}
    >
      <div className="absolute inset-y-0 left-0 w-1 bg-primary" />
      <div className="px-6 py-5 pl-7 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {icon && (
            <motion.div
              className="shrink-0 flex items-center justify-center bg-primary/10 border border-primary/20 rounded-[6px]"
              style={{ width: 48, height: 48 }}
              custom={0}
              initial="hidden"
              animate="visible"
              variants={childVariants}
            >
              <div className="text-primary [&>svg]:h-5 [&>svg]:w-5">{icon}</div>
            </motion.div>
          )}
          <motion.div custom={1} initial="hidden" animate="visible" variants={childVariants}>
            <h1 className="text-foreground" style={{ fontSize: 24, fontWeight: 700, letterSpacing: 0, lineHeight: 1.15 }}>
              {title}
            </h1>
            <p className="text-muted-foreground" style={{ fontSize: 13, marginTop: 4 }}>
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

/** Stat chip for use inside PageHero */
export function HeroStatChip({ label, value, icon: chipIcon }: { label: string; value: string | number; icon?: ReactNode }) {
  return (
    <div
      className="flex items-center gap-3 bg-secondary border border-border rounded-[6px]"
      style={{
        padding: '12px 20px',
        minWidth: 80,
      }}
    >
      {chipIcon && (
        <div
          className="flex items-center justify-center shrink-0 bg-card border border-border rounded-[6px]"
          style={{
            width: 36,
            height: 36,
          }}
        >
          <div className="text-primary [&>svg]:h-4 [&>svg]:w-4">{chipIcon}</div>
        </div>
      )}
      <div className="flex flex-col">
        <span
          className="tabular-nums text-muted-foreground"
          style={{ fontSize: 9, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', lineHeight: 1 }}
        >
          {label}
        </span>
        <span
          className="tabular-nums text-foreground"
          style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.15, marginTop: 2, letterSpacing: 0 }}
        >
          {value}
        </span>
      </div>
    </div>
  );
}