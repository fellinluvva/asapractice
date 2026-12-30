import type { ObservationRecord, Outcome } from '../types';

export const RECORD_COUNT = 5000;

/** Детерминированный генератор СИНТЕТИЧЕСКИХ наблюдений «пациент–час» (mulberry32). */
export function makeRecords(count = RECORD_COUNT): ObservationRecord[] {
  let seed = 20260107;
  const rnd = () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
  const datasets = ['mimic-iv', 'eicu', 'hirid', 'amsterdamumcdb'] as const;
  return Array.from({ length: count }, (_, i) => {
    const outcome: Outcome = rnd() < 0.5 ? 'circulatory' : 'respiratory';
    const severity = rnd() ** 2;
    return {
      id: `R-${String(i + 1).padStart(5, '0')}`,
      patientId: `S-${String(int(1, 400)).padStart(4, '0')}`,
      dataset: datasets[int(0, 3)],
      outcome,
      hour: int(0, 71),
      hr: Math.round(70 + severity * 55 + int(-8, 8)),
      map: Math.round(92 - severity * 35 + int(-6, 6)),
      spo2: Math.min(100, Math.round(98 - severity * 12 + int(-2, 2))),
      rr: Math.round(15 + severity * 16 + int(-3, 3)),
      lactate: Math.round((0.8 + severity * 4 + rnd() * 0.6) * 10) / 10,
      risk: Math.round(Math.min(0.99, Math.max(0.01, severity * 0.9 + rnd() * 0.15)) * 1000) / 1000,
    };
  });
}
