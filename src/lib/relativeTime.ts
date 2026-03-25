import { differenceInMinutes, differenceInHours, differenceInCalendarDays, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

/**
 * Returns a human-friendly relative time string in Portuguese.
 * "agora", "há 5min", "há 2h", "ontem", "há 3 dias", then "15 mar"
 */
export function relativeTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const mins = differenceInMinutes(now, d);
  const hours = differenceInHours(now, d);
  const days = differenceInCalendarDays(now, d);

  if (mins < 1) return 'agora';
  if (mins < 60) return `há ${mins}min`;
  if (hours < 24) return `há ${hours}h`;
  if (days === 1) return 'ontem';
  if (days < 7) return `há ${days} dias`;
  return format(d, 'dd MMM', { locale: ptBR });
}
