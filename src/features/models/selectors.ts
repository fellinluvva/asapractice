import type { DatasetId, ModelId, ModelResult, Outcome } from '@/core/types';

export type Metric = 'auroc' | 'auprc' | 'ece' | 'brier';
export const METRICS: { key: Metric; label: string; higherIsBetter: boolean }[] = [
  { key: 'auroc', label: 'AUROC', higherIsBetter: true }, { key: 'auprc', label: 'AUPRC', higherIsBetter: true },
  { key: 'ece', label: 'ECE', higherIsBetter: false }, { key: 'brier', label: 'Brier', higherIsBetter: false },
];
export const DATASET_IDS: DatasetId[] = ['mimic-iv', 'eicu', 'hirid', 'amsterdamumcdb'];

/** Внутрибазовая оценка для выбранных базы и исхода (строки таблицы сравнения моделей). */
export const selectComparison = (within: ModelResult[], outcome: Outcome, dataset: DatasetId) =>
  within.filter((r) => r.outcome === outcome && r.trainOn === dataset && r.testOn === dataset);

export const sortBy = (rows: ModelResult[], metric: Metric) => {
  const dir = METRICS.find((m) => m.key === metric)!.higherIsBetter ? -1 : 1;
  return [...rows].sort((a, b) => dir * (a[metric] - b[metric]));
};

/** Матрица «обучение на A → тест на B»: диагональ – внутрибазовая оценка. */
export function buildMatrix(within: ModelResult[], transfer: ModelResult[], outcome: Outcome, model: ModelId, metric: Metric) {
  const all = [...within, ...transfer].filter((r) => r.outcome === outcome && r.modelId === model);
  return DATASET_IDS.map((train) => DATASET_IDS.map((test) => {
    const r = all.find((x) => x.trainOn === train && x.testOn === test);
    return r ? { value: r[metric], n: r.n, diagonal: train === test } : null;
  }));
}
