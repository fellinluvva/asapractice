import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Card, EmptyState, ErrorState, Segmented, Spinner } from '@/shared/ui';
import { useLoadWhenIdle } from '@/shared/hooks/useLoadWhenIdle';
import { useOutcome } from '@/shared/filters/OutcomeContext';
import { fmt } from '@/core/labels';
import { alarmHour, choosePatient, fetchPatients } from './patientsSlice';
import { PatientTimeline } from './PatientTimeline';

export function PatientsContainer() {
  const dispatch = useAppDispatch();
  const { items, status, error, selectedId, threshold } = useAppSelector((s) => s.patients);
  const { outcome } = useOutcome();
  const load = useCallback(() => { dispatch(fetchPatients()); }, [dispatch]);
  useLoadWhenIdle(status, load);

  if (status === 'idle' || status === 'loading') return <Spinner label="Загружаем демо-пациентов…" />;
  if (status === 'failed') return <ErrorState message={error ?? 'Неизвестная ошибка'} onRetry={load} />;
  const list = items.filter((p) => p.outcome === outcome);
  const patient = list.find((p) => p.id === selectedId) ?? list[0];
  if (!patient) return <EmptyState />;
  const alarm = alarmHour(patient, threshold);
  return (
    <Card title="Демо-пациент" action={<span className="tag warn-tag">синтетические данные</span>}>
      <div className="row filters">
        <Segmented label="Пациент" value={patient.id} onChange={(id) => dispatch(choosePatient(id))} options={list.map((p) => ({ value: p.id, label: p.id }))} />
        <span className="muted">Порог тревоги: <b>{fmt(threshold, 2)}</b> (задаётся на экране «Калибровка и тревоги»)</span>
      </div>
      <p>{patient.label}. {alarm === null ? 'Тревога не сработала.' : <>Тревога сработала на <b>{alarm}-м часу</b>{patient.onsetHour !== null && <>, недостаточность развилась на {patient.onsetHour}-м часу (упреждение {patient.onsetHour - alarm} ч)</>}.</>}</p>
      <PatientTimeline patient={patient} threshold={threshold} alarm={alarm} />
    </Card>
  );
}
