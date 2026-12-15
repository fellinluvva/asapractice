import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { http, errorMessage } from '@/core/api/httpClient';
import { eventBus } from '@/core/eventBus';
import type { ModelResult, RequestStatus } from '@/core/types';

export interface ModelsState { within: ModelResult[]; transfer: ModelResult[]; status: RequestStatus; error: string | null; }
const initialState: ModelsState = { within: [], transfer: [], status: 'idle', error: null };

export const fetchModels = createAsyncThunk<{ within: ModelResult[]; transfer: ModelResult[] }, void, { rejectValue: string }>(
  'models/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const [within, transfer] = await Promise.all([http.get<ModelResult[]>('/models'), http.get<ModelResult[]>('/transfer')]);
      return { within, transfer };
    } catch (e) { const m = errorMessage(e); eventBus.emit('data:failed', { source: 'модели', message: m }); return rejectWithValue(m); }
  },
);
const slice = createSlice({
  name: 'models', initialState, reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchModels.pending, (s) => { s.status = 'loading'; s.error = null; })
     .addCase(fetchModels.fulfilled, (s, a) => { s.status = 'succeeded'; s.within = a.payload.within; s.transfer = a.payload.transfer; })
     .addCase(fetchModels.rejected, (s, a) => { s.status = 'failed'; s.error = a.payload ?? 'Не удалось загрузить результаты моделей'; });
  },
});
export default slice.reducer;
