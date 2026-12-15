import { useCallback, useMemo, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Card, EmptyState, ErrorState, PlaceholderBadge, Segmented, Spinner } from '@/shared/ui';
import { useLoadWhenIdle } from '@/shared/hooks/useLoadWhenIdle';
import { useOutcome } from '@/shared/filters/OutcomeContext';
import { DATASET_LABEL, MODEL_LABEL } from '@/core/labels';
import type { DatasetId, ModelId } from '@/core/types';
import { fetchModels } from './modelsSlice';
import { DATASET_IDS, METRICS, buildMatrix, selectComparison, sortBy, type Metric } from './selectors';
import { ModelBars } from './ModelBars';
import { ModelComparisonTable } from './ModelComparisonTable';
import { TransferMatrix } from './TransferMatrix';

/** Container: загрузка, фильтры (исход – из Context; база, модель, метрика – локально) и выбор представления. */
export function ModelsContainer() {
  const dispatch = useAppDispatch();
  const { within, transfer, status, error } = useAppSelector((s) => s.models);
  const { outcome } = useOutcome();
  const [dataset, setDataset] = useState<DatasetId>('mimic-iv');
  const [sortMetric, setSortMetric] = useState<Metric>('auroc');
  const [model, setModel] = useState<ModelId>('transformer');
  const [matrixMetric, setMatrixMetric] = useState<Metric>('auroc');
  const load = useCallback(() => { dispatch(fetchModels()); }, [dispatch]);
  useLoadWhenIdle(status, load);

  const rows = useMemo(() => sortBy(selectComparison(within, outcome, dataset), sortMetric), [within, outcome, dataset, sortMetric]);
  const matrix = useMemo(() => buildMatrix(within, transfer, outcome, model, matrixMetric), [within, transfer, outcome, model, matrixMetric]);

  if (status === 'idle' || status === 'loading') return <Spinner label="Загружаем результаты моделей…" />;
  if (status === 'failed') return <ErrorState message={error ?? 'Неизвестная ошибка'} onRetry={load} />;
  return (
    <div className="stack">
      <Card title="Сравнение моделей" action={<PlaceholderBadge />}>
        <div className="row filters">
          <Segmented label="База данных" value={dataset} onChange={setDataset} options={DATASET_IDS.map((d) => ({ value: d, label: DATASET_LABEL[d] }))} />
        </div>
        {rows.length === 0 ? <EmptyState /> : (
          <div className="grid2">
            <ModelComparisonTable rows={rows} sortMetric={sortMetric} onSort={setSortMetric} />
            <ModelBars rows={rows} metric={sortMetric} />
          </div>
        )}
      </Card>
      <Card title="Кросс-базовая переносимость" action={<PlaceholderBadge />}>
        <div className="row filters">
          <Segmented label="Модель" value={model} onChange={setModel} options={(Object.keys(MODEL_LABEL) as ModelId[]).map((m) => ({ value: m, label: MODEL_LABEL[m] }))} />
          <Segmented label="Метрика" value={matrixMetric} onChange={setMatrixMetric} options={METRICS.map((m) => ({ value: m.key, label: m.label }))} />
        </div>
        <TransferMatrix matrix={matrix} higherIsBetter={METRICS.find((m) => m.key === matrixMetric)!.higherIsBetter} />
      </Card>
    </div>
  );
}
