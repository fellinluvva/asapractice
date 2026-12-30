import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { http, errorMessage } from '@/core/api/httpClient';
import { eventBus } from '@/core/eventBus';
import type { ObservationRecord, RequestStatus } from '@/core/types';

export interface RecordsState { items: ObservationRecord[]; status: RequestStatus; error: string | null; }
const initialState: RecordsState = { items: [], status: 'idle', error: null };

export const fetchRecords = createAsyncThunk<ObservationRecord[], void, { rejectValue: string }>(
  'records/fetch',
  async (_, { rejectWithValue }) => {
    try { return await http.get<ObservationRecord[]>('/records'); }
    catch (e) { const m = errorMessage(e); eventBus.emit('data:failed', { source: 'реестр наблюдений', message: m }); return rejectWithValue(m); }
  },
);
const slice = createSlice({
  name: 'records', initialState, reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchRecords.pending, (s) => { s.status = 'loading'; s.error = null; })
     .addCase(fetchRecords.fulfilled, (s, a) => { s.status = 'succeeded'; s.items = a.payload; })
     .addCase(fetchRecords.rejected, (s, a) => { s.status = 'failed'; s.error = a.payload ?? 'Не удалось загрузить наблюдения'; });
  },
});
export default slice.reducer;
