import { DATASET_LABEL } from '@/core/labels';
import type { ObservationRecord, Outcome } from '@/core/types';

export type SortKey = 'id' | 'patientId' | 'dataset' | 'hour' | 'hr' | 'map' | 'spo2' | 'rr' | 'lactate' | 'risk';
export interface Sort { key: SortKey; dir: 1 | -1; }
export const COLUMNS: { key: SortKey; label: string }[] = [
  { key: 'id', label: 'Запись' }, { key: 'patientId', label: 'Пациент' }, { key: 'dataset', label: 'База' }, { key: 'hour', label: 'Час' },
  { key: 'hr', label: 'ЧСС' }, { key: 'map', label: 'АДср' }, { key: 'spo2', label: 'SpO₂' }, { key: 'rr', label: 'ЧДД' },
  { key: 'lactate', label: 'Лактат' }, { key: 'risk', label: 'Риск' },
];
export const ALARM = 0.5;

export function filterRecords(items: ObservationRecord[], outcome: Outcome, query: string): ObservationRecord[] {
  const q = query.trim().toLowerCase();
  return items.filter((r) => r.outcome === outcome && (!q || `${r.id} ${r.patientId} ${DATASET_LABEL[r.dataset]}`.toLowerCase().includes(q)));
}
export function sortRecords(items: ObservationRecord[], { key, dir }: Sort): ObservationRecord[] {
  return [...items].sort((a, b) => {
    const x = a[key], y = b[key];
    return dir * (typeof x === 'number' ? x - (y as number) : x.localeCompare(y as string));
  });
}
export function computeStats(items: ObservationRecord[]) {
  let risk = 0, alarms = 0;
  const bins = Array.from({ length: 10 }, (_, i) => ({ bin: `${i * 10}–${i * 10 + 10}%`, count: 0 }));
  for (const r of items) {
    risk += r.risk;
    if (r.risk >= ALARM) alarms++;
    bins[Math.min(9, Math.floor(r.risk * 10))].count++;
  }
  return { count: items.length, meanRisk: items.length ? risk / items.length : 0, alarms, bins };
}
