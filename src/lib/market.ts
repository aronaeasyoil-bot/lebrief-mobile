import type { MarketPrice } from '@/api/types';
import { toDate } from './article';

const STALE_HOURS = 48;

export function formatPrice(p: MarketPrice): string {
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: p.decimals,
    maximumFractionDigits: p.decimals,
  }).format(p.price);
}

export function formatChange(change: number): string {
  const sign = change > 0 ? '+' : change < 0 ? '−' : '';
  return `${sign}${Math.abs(change).toFixed(2).replace('.', ',')} %`;
}

/**
 * A price is flagged as indicative when it is a static seed value ("Dernier prix connu")
 * or when it has not been updated for 48 hours. It is never shown as live data.
 */
export function isIndicative(p: MarketPrice, now = new Date()): boolean {
  if (!p.sourceUrl && /dernier prix connu/i.test(p.sourceLabel ?? '')) return true;
  const d = toDate(p.updatedAt);
  return !d || now.getTime() - d.getTime() > STALE_HOURS * 3600 * 1000;
}

