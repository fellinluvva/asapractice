import { describe, expect, it } from 'vitest';
import { makeRecords } from '@/core/api/records';
import { computeStats, filterRecords, sortRecords } from './logic';

const data = makeRecords();
describe('реестр наблюдений', () => {
  it('не меньше 2000 записей, генерация детерминирована', () => {
    expect(data.length).toBe(5000);
    expect(makeRecords(3)).toEqual(data.slice(0, 3));
  });
  it('фильтр по исходу и поиску', () => {
    const rows = filterRecords(data, 'circulatory', 'hirid');
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((r) => r.outcome === 'circulatory' && r.dataset === 'hirid')).toBe(true);
  });
  it('сортировка не меняет исходный массив', () => {
    const sorted = sortRecords(data, { key: 'risk', dir: -1 });
    expect(sorted[0].risk).toBeGreaterThanOrEqual(sorted[1].risk);
    expect(data[0].id).toBe('R-00001');
  });
  it('статистика согласована', () => {
    const s = computeStats(data);
    expect(s.bins.reduce((a, b) => a + b.count, 0)).toBe(s.count);
  });
});
