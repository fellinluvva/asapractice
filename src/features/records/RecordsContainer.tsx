import { Suspense, lazy, useCallback, useDeferredValue, useMemo, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Card, EmptyState, ErrorState, Spinner } from '@/shared/ui';
import { useLoadWhenIdle } from '@/shared/hooks/useLoadWhenIdle';
import { useOutcome } from '@/shared/filters/OutcomeContext';
import { pct } from '@/core/labels';
import { COLUMNS, computeStats, filterRecords, sortRecords, type Sort, type SortKey } from './logic';
import { fetchRecords } from './recordsSlice';
import { RecordsTable } from './RecordsTable';

// Ленивая загрузка на уровне компонента: библиотека графиков не блокирует таблицу.
const RiskHistogram = lazy(() => import('./RiskHistogram'));

export function RecordsContainer() {
  const dispatch = useAppDispatch();
  const { items, status, error } = useAppSelector((s) => s.records);
  const { outcome } = useOutcome();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>({ key: 'risk', dir: -1 });
  const [selected, setSelected] = useState<string | null>(null);
  // поле ввода обновляется сразу, тяжёлая фильтрация – с пониженным приоритетом
  const deferredQuery = useDeferredValue(query);
  const load = useCallback(() => { dispatch(fetchRecords()); }, [dispatch]);
  useLoadWhenIdle(status, load);

  const filtered = useMemo(() => filterRecords(items, outcome, deferredQuery), [items, outcome, deferredQuery]);
  const rows = useMemo(() => sortRecords(filtered, sort), [filtered, sort]);
  const stats = useMemo(() => computeStats(filtered), [filtered]);
  const toggleSort = useCallback((key: SortKey) => setSort((s) => ({ key, dir: s.key === key && s.dir === -1 ? 1 : -1 })), []);
  const onSelect = useCallback((id: string) => setSelected(id), []);

  if (status === 'idle' || status === 'loading') return <Spinner label="Загружаем наблюдения…" />;
  if (status === 'failed') return <ErrorState message={error ?? 'Неизвестная ошибка'} onRetry={load} />;

  return (
    <div className="stack">
      <Card title="Реестр наблюдений" action={<span className="tag warn-tag">синтетические данные</span>}>
        <div className="row filters">
          <input aria-label="Поиск" placeholder="Поиск: запись, пациент, база" value={query} onChange={(e) => setQuery(e.target.value)} />
          <span className="muted">Найдено: <b>{stats.count}</b> из {items.length} · средний риск <b>{pct(stats.meanRisk)}</b> · тревог <b>{stats.alarms}</b></span>
        </div>
        <div className="chart-box"><Suspense fallback={<Spinner label="Загружаем график…" />}><RiskHistogram bins={stats.bins} /></Suspense></div>
      </Card>
      <Card>
        <div className="grid" role="table">
          <div className="tr th" role="row">
            {COLUMNS.map((c) => (
              <button key={c.key} type="button" onClick={() => toggleSort(c.key)}>{c.label}{sort.key === c.key ? (sort.dir === 1 ? ' ▲' : ' ▼') : ''}</button>
            ))}
          </div>
          {rows.length === 0 ? <EmptyState /> : <div className="tbody"><RecordsTable rows={rows} selected={selected} onSelect={onSelect} /></div>}
        </div>
      </Card>
    </div>
  );
}
