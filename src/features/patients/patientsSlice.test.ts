import { describe, expect, it, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { apiConfig } from '@/core/config';
import { eventBus } from '@/core/eventBus';
import reducer, { alarmHour, choosePatient, fetchPatients } from './patientsSlice';
import { wireFeatures } from '@/app/wiring';
import { store as appStore } from '@/app/store';

apiConfig.latencyMs = 0;

describe('patientsSlice', () => {
  it('тревога срабатывает при пересечении порога; чем выше порог, тем позже (или никогда)', async () => {
    const store = configureStore({ reducer: { patients: reducer } });
    await store.dispatch(fetchPatients());
    const p = store.getState().patients.items.find((x) => x.id === 'P-01')!;
    const low = alarmHour(p, 0.2), high = alarmHour(p, 0.95);
    expect(low).not.toBeNull(); expect(high === null || high >= low!).toBe(true);
    const stable = store.getState().patients.items.find((x) => x.id === 'P-03')!;
    expect(alarmHour(stable, 0.5)).toBeNull();
  });
  it('choosePatient публикует событие patient:selected с часом тревоги', async () => {
    const store = configureStore({ reducer: { patients: reducer } });
    await store.dispatch(fetchPatients());
    const spy = vi.fn(); const off = eventBus.on('patient:selected', spy);
    store.dispatch(choosePatient('P-02')); off();
    expect(store.getState().patients.selectedId).toBe('P-02');
    expect(spy).toHaveBeenCalledWith(expect.objectContaining({ id: 'P-02', alarmHour: expect.any(Number) }));
  });
});

describe('связь функций через шину событий (app/wiring)', () => {
  it('threshold:changed обновляет порог пациентов и создаёт уведомление', () => {
    const off = wireFeatures();
    eventBus.emit('threshold:changed', { threshold: 0.8, alarmsPerPatientDay: 1.2, sensitivity: 0.4 });
    off();
    const s = appStore.getState();
    expect(s.patients.threshold).toBe(0.8);
    expect(s.notifications.items[0].text).toMatch(/Порог 0,80/);
  });
  it('data:failed создаёт уведомление об ошибке', async () => {
    const off = wireFeatures(); apiConfig.failureRate = 1;
    await appStore.dispatch(fetchPatients()); apiConfig.failureRate = 0; off();
    expect(appStore.getState().notifications.items[0].kind).toBe('error');
  });
});
