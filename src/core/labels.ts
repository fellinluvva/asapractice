import type { DatasetId, ModelId, Outcome } from './types';

export const OUTCOME_LABEL: Record<Outcome, string> = { circulatory: 'Циркуляторная недостаточность', respiratory: 'Дыхательная недостаточность' };
export const MODEL_LABEL: Record<ModelId, string> = { lr: 'Логистическая регрессия', xgb: 'Градиентный бустинг', gru: 'GRU', transformer: 'Transformer' };
export const MODEL_SHORT: Record<ModelId, string> = { lr: 'LR', xgb: 'GBM', gru: 'GRU', transformer: 'Transformer' };
export const DATASET_LABEL: Record<DatasetId, string> = { 'mimic-iv': 'MIMIC-IV', eicu: 'eICU-CRD', hirid: 'HiRID', amsterdamumcdb: 'AmsterdamUMCdb' };
export const fmt = (x: number, d = 3) => x.toFixed(d).replace('.', ',');
export const pct = (x: number) => `${(x * 100).toFixed(1).replace('.', ',')}%`;
