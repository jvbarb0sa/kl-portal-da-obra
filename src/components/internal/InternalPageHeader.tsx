import type { ReactNode } from 'react';
import { PageControls } from '@/components/PageControls';

interface HeaderStat {
  label: string;
  value: string | number;
  tone?: 'neutral' | 'success' | 'warning' | 'danger';
}

interface InternalPageHeaderProps {
  title: string;
  eyebrow?: string;
  description?: ReactNode;
  stats?: HeaderStat[];
  actions?: ReactNode;
  className?: string;
}

export function InternalPageHeader({
  stats = [],
  actions,
  className,
}: InternalPageHeaderProps) {
  return <PageControls stats={stats} actions={actions} className={className} />;
}
