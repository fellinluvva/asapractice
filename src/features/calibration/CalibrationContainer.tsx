import { useCallback, useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Card, EmptyState, ErrorState, PlaceholderBadge, Segmented, Spinner } from '@/shared/ui';
import { useLoadWhenIdle } from '@/shared/hooks/useLoadWhenIdle';
import { useOutcome } from '@/shared/filters/OutcomeContext';
import { eventBus } from '@/core/eventBus';
import { fmt } from '@/core/labels';
import { fetchCalibration, metricsAt, selectOutcomeData, setCalibrated, setThreshold } from './calibrationSlice';
import { AlarmBurdenChart } from './AlarmBurdenChart';
import { CalibrationChart } from './CalibrationChart';
import { ThresholdSlider } from './ThresholdSlider';

export function CalibrationContainer() {
  const dispatch = useAppDispatch();
  const state = useAppSelector((s) => s.calibration);
  const { outcome } = useOutcome();
  const { status, error, threshold, calibrated } = state;
  const load = useCallback(() => { dispatch(fetchCalibration()); }, [dispatch]);
  useLoadWhenIdle(status, load);

  const data = selectOutcomeData(state, outcome);
  const m = data ? metricsAt(data.alarmCurve, threshold) : null;

  // Публикуем доменное событие после паузы (debounce), чтобы не засорять уведомления при перетаскивании ползунка.
  const lastEmitted = useRef(threshold);
  useEffect(() => {
    if (!m || lastEmitted.current === threshold) return;
    const t = setTimeout(() => {
      lastEmitted.current = threshold;
      eventBus.emit('threshold:changed', { threshold, alarmsPerPatientDay: m.alarmsPerPatientDay, sensitivity: m.sensitivity });
    }, 500);
    return () => clearTimeout(t);
  }, [threshold, m]);

  if (status === 'idle' || status === 'loading') return <Spinner label="Загружаем калибровку…" />;
  if (status === 'failed') return <ErrorState message={error ?? 'Неизвестная ошибка'} onRetry={load} />;
  if (!data || !m) return <EmptyState />;
  const shown = calibrated ? data.after : data.before;
  return (
    <div className="stack">
      <Card title="Калибровка" action={<PlaceholderBadge />}>
        <div className="row filters">
          <Segmented label="Калибровка" value={calibrated ? 'after' : 'before'} onChange={(v) => dispatch(setCalibrated(v === 'after'))}
            options={[{ value: 'before', label: 'До калибровки' }, { value: 'after', label: 'После калибровки' }]} />
          <span className="muted">ECE: <b>{fmt(shown.ece)}</b> · Brier: <b>{fmt(shown.brier)}</b> · n = {data.n.toLocaleString('ru-RU')}</span>
        </div>
        <CalibrationChart points={shown.points} calibrated={calibrated} />
      </Card>
      <Card title="Нагрузка тревогами (alarm burden)" action={<PlaceholderBadge />}>
        <ThresholdSlider value={threshold} onChange={(v) => dispatch(setThreshold(v))} m={m} />
        <AlarmBurdenChart curve={data.alarmCurve} threshold={threshold} />
        <small className="muted">Выбранный порог передаётся на экран «Демо-пациент» через событие threshold:changed.</small>
      </Card>
    </div>
  );
}
