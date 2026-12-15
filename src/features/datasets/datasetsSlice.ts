import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { http, errorMessage } from '@/core/api/httpClient';
import { eventBus } from '@/core/eventBus';
import type { Dataset, RequestStatus } from '@/core/types';

export interface DatasetsState { items: Dataset[]; status: RequestStatus; error: string | null; }
const initialState: DatasetsState = { items: [], status: 'idle', error: null };

export const fetchDatasets = createAsyncThunk<Dataset[], void, { rejectValue: string }>(
  'datasets/fetch',
  async (_, { rejectWithValue }) => {
    try { return await http.get<Dataset[]>('/datasets'); }
    catch (e) { const m = errorMessage(e); eventBus.emit('data:failed', { source: 'датасеты', message: m }); return rejectWithValue(m); }
  },
);
const slice = createSlice({
  name: 'datasets', initialState, reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchDatasets.pending, (s) => { s.status = 'loading'; s.error = null; })
     .addCase(fetchDatasets.fulfilled, (s, a) => { s.status = 'succeeded'; s.items = a.payload; })
     .addCase(fetchDatasets.rejected, (s, a) => { s.status = 'failed'; s.error = a.payload ?? 'Не удалось загрузить датасеты'; });
  },
});
export default slice.reducer;
