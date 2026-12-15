import { createAsyncThunk, createSlice, type Dispatch, type PayloadAction } from '@reduxjs/toolkit';
import { http, errorMessage } from '@/core/api/httpClient';
import { eventBus } from '@/core/eventBus';
import type { Patient, RequestStatus } from '@/core/types';

export interface PatientsState { items: Patient[]; status: RequestStatus; error: string | null; selectedId: string | null; threshold: number; }
const initialState: PatientsState = { items: [], status: 'idle', error: null, selectedId: null, threshold: 0.5 };

export const fetchPatients = createAsyncThunk<Patient[], void, { rejectValue: string }>(
  'patients/fetch',
  async (_, { rejectWithValue }) => {
    try { return await http.get<Patient[]>('/patients'); }
    catch (e) { const m = errorMessage(e); eventBus.emit('data:failed', { source: 'демо-пациенты', message: m }); return rejectWithValue(m); }
  },
);
const slice = createSlice({
  name: 'patients', initialState,
  reducers: {
    selectPatient(s, a: PayloadAction<string>) { s.selectedId = a.payload; },
    /** Вызывается из app/wiring.ts в ответ на событие threshold:changed (feature calibration). */
    setThreshold(s, a: PayloadAction<number>) { s.threshold = a.payload; },
  },
  extraReducers: (b) => {
    b.addCase(fetchPatients.pending, (s) => { s.status = 'loading'; s.error = null; })
     .addCase(fetchPatients.fulfilled, (s, a) => { s.status = 'succeeded'; s.items = a.payload; })
     .addCase(fetchPatients.rejected, (s, a) => { s.status = 'failed'; s.error = a.payload ?? 'Не удалось загрузить демо-пациентов'; });
  },
});
export const { selectPatient, setThreshold } = slice.actions;
export default slice.reducer;

/** Первый час, на котором риск достигает порога (момент срабатывания тревоги), либо null. */
export const alarmHour = (p: Patient, threshold: number): number | null => {
  const i = p.risk.findIndex((r) => r >= threshold);
  return i < 0 ? null : p.hours[i];
};

/** Thunk: выбор пациента + публикация события для уведомлений. */
export const choosePatient = (id: string) => (dispatch: Dispatch, getState: () => { patients: PatientsState }) => {
  dispatch(selectPatient(id));
  const { items, threshold } = getState().patients;
  const p = items.find((x) => x.id === id);
  if (p) eventBus.emit('patient:selected', { id: p.id, label: p.label, alarmHour: alarmHour(p, threshold) });
};
