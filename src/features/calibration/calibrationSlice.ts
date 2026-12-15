import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { http, errorMessage } from '@/core/api/httpClient';
import { eventBus } from '@/core/eventBus';
import type { AlarmPoint, CalibrationData, Outcome, RequestStatus } from '@/core/types';

export interface CalibrationState { data: CalibrationData | null; status: RequestStatus; error: string | null; threshold: number; calibrated: boolean; }
const initialState: CalibrationState = { data: null, status: 'idle', error: null, threshold: 0.5, calibrated: true };

export const fetchCalibration = createAsyncThunk<CalibrationData, void, { rejectValue: string }>(
  'calibration/fetch',
  async (_, { rejectWithValue }) => {
    try { return await http.get<CalibrationData>('/calibration'); }
    catch (e) { const m = errorMessage(e); eventBus.emit('data:failed', { source: 'калибровка', message: m }); return rejectWithValue(m); }
  },
);
const slice = createSlice({
  name: 'calibration', initialState,
  reducers: {
    setThreshold(s, a: PayloadAction<number>) { s.threshold = a.payload; },
    setCalibrated(s, a: PayloadAction<boolean>) { s.calibrated = a.payload; },
  },
  extraReducers: (b) => {
    b.addCase(fetchCalibration.pending, (s) => { s.status = 'loading'; s.error = null; })
     .addCase(fetchCalibration.fulfilled, (s, a) => { s.status = 'succeeded'; s.data = a.payload; })
     .addCase(fetchCalibration.rejected, (s, a) => { s.status = 'failed'; s.error = a.payload ?? 'Не удалось загрузить калибровку'; });
  },
});
export const { setThreshold, setCalibrated } = slice.actions;
export default slice.reducer;

/** Линейная интерполяция метрик «нагрузки тревогами» между точками кривой. */
export function metricsAt(curve: AlarmPoint[], t: number): AlarmPoint {
  const pts = [...curve].sort((a, b) => a.threshold - b.threshold);
  if (t <= pts[0].threshold) return { ...pts[0], threshold: t };
  const last = pts[pts.length - 1];
  if (t >= last.threshold) return { ...last, threshold: t };
  const i = pts.findIndex((p) => p.threshold >= t);
  const a = pts[i - 1], b = pts[i], k = (t - a.threshold) / (b.threshold - a.threshold);
  const lerp = (x: number, y: number) => x + (y - x) * k;
  return { threshold: t, alarmsPerPatientDay: lerp(a.alarmsPerPatientDay, b.alarmsPerPatientDay), sensitivity: lerp(a.sensitivity, b.sensitivity), ppv: lerp(a.ppv, b.ppv), leadTimeHours: lerp(a.leadTimeHours, b.leadTimeHours) };
}
export const selectOutcomeData = (s: CalibrationState, o: Outcome) => s.data?.[o] ?? null;
