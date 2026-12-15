import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { ErrorState, Spinner } from '@/shared/ui';
import { useLoadWhenIdle } from '@/shared/hooks/useLoadWhenIdle';
import { useOutcome } from '@/shared/filters/OutcomeContext';
import { fetchDatasets } from './datasetsSlice';
import { OverviewPage } from './OverviewPage';

export function DatasetsContainer() {
  const dispatch = useAppDispatch();
  const { items, status, error } = useAppSelector((s) => s.datasets);
  const { outcome } = useOutcome();
  const load = useCallback(() => { dispatch(fetchDatasets()); }, [dispatch]);
  useLoadWhenIdle(status, load);
  if (status === 'idle' || status === 'loading') return <Spinner label="Загружаем датасеты…" />;
  if (status === 'failed') return <ErrorState message={error ?? 'Неизвестная ошибка'} onRetry={load} />;
  return <OverviewPage datasets={items} outcome={outcome} />;
}
