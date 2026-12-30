import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Card, EmptyState, ErrorState, Spinner } from '@/shared/ui';
import { useLoadWhenIdle } from '@/shared/hooks/useLoadWhenIdle';
import { useOutcome } from '@/shared/filters/OutcomeContext';
import { pct } from '@/core/labels';
import { COLUMNS, computeStats, filterRecords, sortRecords, type Sort, type SortKey } from './logic';
import { fetchRecords } from './recordsSlice';
import { RecordRow } from './RecordRow';
import RiskHistogram from './RiskHistogram';

// НАЧАЛЬНАЯ версия (намеренно неоптимальная, для задания 2):
// всё состояние в одном компоненте, вычисления на каждый рендер, все строки в DOM.
export function RecordsContainer() {
  const dispatch = useAppDispatch();
  const { items, status, error } = useAppSelector((s) => s.records);
  const { outcome } = useOutcome();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>({ key: 'risk', dir: -1 });
  const [selected, setSelected] = useState<string | null>(null);
  const load = () => { dispatch(fetchRecords()); };
  useLoadWhenIdle(status, load);

  if (status === 'idle' || status === 'loading') return <Spinner label="Загружаем наблюдения…" />;
  if (status === 'failed') return <ErrorState message={error ?? 'Неизвестная ошибка'} onRetry={load} />;

  const rows = sortRecords(filterRecords(items, outcome, query), sort);
  const stats = computeStats(filterRecords(items, outcome, query));
  const toggleSort = (key: SortKey) => setSort({ key, dir: sort.key === key && sort.dir === -1 ? 1 : -1 });

  return (
    <div className="stack">
      <Card title="Реестр наблюдений" action={<span className="tag warn-tag">синтетические данные</span>}>
        <div className="row filters">
          <input aria-label="Поиск" placeholder="Поиск: запись, пациент, база" value={query} onChange={(e) => setQuery(e.target.value)} />
          <span className="muted">Найдено: <b>{stats.count}</b> из {items.length} · средний риск <b>{pct(stats.meanRisk)}</b> · тревог <b>{stats.alarms}</b></span>
        </div>
        <RiskHistogram bins={stats.bins} />
      </Card>
      <Card>
        <div className="grid" role="table">
          <div className="tr th" role="row">
            {COLUMNS.map((c) => (
              <button key={c.key} type="button" onClick={() => toggleSort(c.key)}>{c.label}{sort.key === c.key ? (sort.dir === 1 ? ' ▲' : ' ▼') : ''}</button>
            ))}
          </div>
          {rows.length === 0 ? <EmptyState /> : (
            <div className="tbody">
              {rows.map((r) => <RecordRow key={r.id} record={r} selected={r.id === selected} onSelect={(id) => setSelected(id)} />)}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
