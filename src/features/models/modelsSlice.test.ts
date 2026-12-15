import { describe, expect, it, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { apiConfig } from '@/core/config';
import { eventBus } from '@/core/eventBus';
import modelsReducer, { fetchModels } from './modelsSlice';
import { buildMatrix, selectComparison, sortBy } from './selectors';

apiConfig.latencyMs = 0;
const makeStore = () => configureStore({ reducer: { models: modelsReducer } });

describe('modelsSlice: жизненный цикл запроса', () => {
  it('idle → loading → succeeded', async () => {
    const store = makeStore();
    expect(store.getState().models.status).toBe('idle');
    const p = store.dispatch(fetchModels());
    expect(store.getState().models.status).toBe('loading');
    await p;
    const s = store.getState().models;
    expect(s.status).toBe('succeeded');
    expect(s.within.length).toBe(32); expect(s.transfer.length).toBe(96);
  });
  it('при сбое: failed, сообщение об ошибке и событие data:failed', async () => {
    const store = makeStore(); apiConfig.failureRate = 1;
    const spy = vi.fn(); const off = eventBus.on('data:failed', spy);
    await store.dispatch(fetchModels()); apiConfig.failureRate = 0; off();
    expect(store.getState().models.status).toBe('failed');
    expect(store.getState().models.error).toMatch(/недоступны/i);
    expect(spy).toHaveBeenCalledOnce();
  });
});

describe('selectors моделей', () => {
  it('сортирует: AUROC по убыванию, ECE по возрастанию', async () => {
    const store = makeStore(); await store.dispatch(fetchModels());
    const rows = selectComparison(store.getState().models.within, 'circulatory', 'mimic-iv');
    expect(rows).toHaveLength(4);
    const byAuroc = sortBy(rows, 'auroc').map((r) => r.auroc);
    expect(byAuroc).toEqual([...byAuroc].sort((a, b) => b - a));
    const byEce = sortBy(rows, 'ece').map((r) => r.ece);
    expect(byEce).toEqual([...byEce].sort((a, b) => a - b));
  });
  it('матрица 4×4: диагональ – внутрибазовая оценка, вне диагонали метрика ниже', async () => {
    const store = makeStore(); await store.dispatch(fetchModels());
    const { within, transfer } = store.getState().models;
    const m = buildMatrix(within, transfer, 'respiratory', 'xgb', 'auroc');
    expect(m).toHaveLength(4); m.forEach((r) => expect(r).toHaveLength(4));
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      if (i !== j) expect(m[i][j]!.value).toBeLessThan(m[j][j]!.value);
      expect(m[i][j]!.diagonal).toBe(i === j);
    }
  });
});
