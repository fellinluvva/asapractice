// Детерминированная генерация ДЕМОНСТРАЦИОННЫХ данных (placeholder: true).
// Это НЕ результаты экспериментов диссертации: реальные метрики подставляются после экспериментов.
// Реальные записи MIMIC-IV / eICU-CRD / HiRID / AmsterdamUMCdb в репозиторий не попадают (DUA).
import fs from 'node:fs';
const OUT = new URL('../src/data/', import.meta.url);
let seed = 20260101;
const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const r3 = (x) => Math.round(x * 1000) / 1000;
const jitter = (s) => (rnd() - 0.5) * 2 * s;
const write = (name, data) => fs.writeFileSync(new URL(name, OUT), JSON.stringify(data, null, 1) + '\n');

const ids = ['mimic-iv', 'eicu', 'hirid', 'amsterdamumcdb'];
const datasets = [
  { id: 'mimic-iv', name: 'MIMIC-IV', version: 'v3.x', origin: 'Beth Israel Deaconess Medical Center, США', patients: 50000, features: 120, circulatoryRate: 0.11, respiratoryRate: 0.14, testN: 9000 },
  { id: 'eicu', name: 'eICU-CRD', version: 'v2.0', origin: 'Многоцентровая база, США', patients: 140000, features: 110, circulatoryRate: 0.09, respiratoryRate: 0.12, testN: 14000 },
  { id: 'hirid', name: 'HiRID', version: 'v1.1.1', origin: 'Университетская больница Берна, Швейцария', patients: 33000, features: 130, circulatoryRate: 0.13, respiratoryRate: 0.16, testN: 3000 },
  { id: 'amsterdamumcdb', name: 'AmsterdamUMCdb', version: 'v1.0.2', origin: 'Amsterdam UMC, Нидерланды', patients: 23000, features: 105, circulatoryRate: 0.10, respiratoryRate: 0.13, testN: 4000 },
].map((d) => ({ ...d, placeholder: true }));
write('datasets.json', datasets);

const models = [
  { id: 'lr', base: 0.76, ece: 0.03 }, { id: 'xgb', base: 0.80, ece: 0.045 },
  { id: 'gru', base: 0.82, ece: 0.06 }, { id: 'transformer', base: 0.83, ece: 0.065 },
];
const outcomes = ['circulatory', 'respiratory'];
const dsOff = { 'mimic-iv': 0, eicu: -0.01, hirid: 0.015, amsterdamumcdb: 0.005 };
const within = {};
const rows = [];
for (const o of outcomes) for (const d of ids) for (const m of models) {
  const auroc = r3(clamp(m.base + dsOff[d] + (o === 'respiratory' ? -0.015 : 0) + jitter(0.008), 0.5, 0.99));
  const ece = r3(clamp(m.ece + jitter(0.01) + (o === 'respiratory' ? 0.005 : 0), 0.005, 0.2));
  const n = datasets.find((x) => x.id === d).testN;
  const hw = r3(0.006 + rnd() * 0.006 + 30 / Math.sqrt(n) * 0.02);
  const row = { modelId: m.id, outcome: o, trainOn: d, testOn: d, auroc, auprc: r3(clamp((auroc - 0.5) * 0.85 + 0.07 + jitter(0.01), 0.02, 0.95)), ece, brier: r3(clamp(0.16 - (auroc - 0.7) * 0.45 + jitter(0.004), 0.03, 0.3)), ci95: { auroc: [r3(auroc - hw), r3(auroc + hw)] }, n, placeholder: true };
  within[`${o}|${d}|${m.id}`] = row; rows.push(row);
}
write('models.json', rows);

const transfer = [];
for (const o of outcomes) for (const a of ids) for (const b of ids) { if (a === b) continue; for (const m of models) {
  const w = within[`${o}|${b}|${m.id}`];
  const drop = 0.035 + rnd() * 0.04 + (m.id === 'gru' || m.id === 'transformer' ? 0.012 : 0);
  const auroc = r3(clamp(w.auroc - drop, 0.5, 0.99));
  const hw = r3(0.01 + rnd() * 0.008);
  transfer.push({ modelId: m.id, outcome: o, trainOn: a, testOn: b, auroc, auprc: r3(clamp(w.auprc - drop * 0.9, 0.02, 0.95)), ece: r3(clamp(w.ece + 0.02 + rnd() * 0.035, 0.01, 0.25)), brier: r3(clamp(w.brier + drop * 0.25, 0.03, 0.3)), ci95: { auroc: [r3(auroc - hw), r3(auroc + hw)] }, n: w.n, placeholder: true });
} }
write('transfer.json', transfer);

const calibration = {};
for (const [o, k] of [['circulatory', 1], ['respiratory', 0.9]]) {
  const bins = Array.from({ length: 10 }, (_, i) => r3(0.05 + i * 0.1));
  const before = bins.map((x) => ({ predicted: x, observed: r3(clamp(x * 0.62 + 0.03 + jitter(0.012), 0, 1)) }));
  const after = bins.map((x) => ({ predicted: x, observed: r3(clamp(x + jitter(0.018), 0, 1)) }));
  const alarmCurve = Array.from({ length: 19 }, (_, i) => { const t = r3(0.05 + i * 0.05); return {
    threshold: t, alarmsPerPatientDay: r3((14 * (1 - t) ** 2.2 + 0.3) * k), sensitivity: r3(clamp(0.97 - 0.85 * t ** 1.4, 0.05, 1)),
    ppv: r3(clamp(0.08 + 0.55 * t ** 0.9, 0, 0.9)), leadTimeHours: r3(clamp(7.5 - 6.2 * t ** 1.2, 0.5, 8)) }; });
  calibration[o] = { before: { points: before, ece: o === 'circulatory' ? 0.071 : 0.083, brier: o === 'circulatory' ? 0.121 : 0.134 },
    after: { points: after, ece: o === 'circulatory' ? 0.021 : 0.027, brier: o === 'circulatory' ? 0.098 : 0.109 }, alarmCurve, n: 9000, placeholder: true };
}
write('calibration.json', calibration);

const mk = (idx, outcome, onset) => {
  const hours = Array.from({ length: 48 }, (_, h) => h);
  const hr = [], map = [], spo2 = [], rr = [], risk = [];
  let z = -3.2;
  for (const h of hours) {
    const ramp = onset === null ? 0 : clamp((h - (onset - 10)) / 10, 0, 1.4);
    const circ = outcome === 'circulatory', resp = outcome === 'respiratory';
    hr.push(Math.round(80 + (circ ? 34 : 14) * ramp + jitter(3)));
    map.push(Math.round(78 - (circ ? 22 : 4) * ramp + jitter(2.5)));
    spo2.push(Math.round(clamp(96 - (resp ? 9 : 1) * ramp + jitter(0.7), 70, 100)));
    rr.push(Math.round(16 + (resp ? 12 : 3) * ramp + jitter(1)));
    z = z * 0.55 + (-3.2 + 6.2 * ramp) * 0.45 + jitter(0.25);
    risk.push(r3(1 / (1 + Math.exp(-z))));
  }
  return { id: `P-0${idx}`, label: `Синтетический пациент P-0${idx}`, outcome, onsetHour: onset, hours, hr, map, spo2, rr, risk, synthetic: true };
};
write('demo-patients.json', [mk(1, 'circulatory', 30), mk(2, 'circulatory', 22), mk(3, 'circulatory', null), mk(4, 'respiratory', 36), mk(5, 'respiratory', 18), mk(6, 'respiratory', null)]);
console.log('данные сгенерированы');
