import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { http, errorMessage } from '@/core/api/httpClient';
import { eventBus } from '@/core/eventBus';
import type { RequestStatus, User } from '@/core/types';

export interface AuthState { user: User | null; status: RequestStatus; error: string | null; saving: boolean; saveError: string | null; }
const initialState: AuthState = { user: null, status: 'idle', error: null, saving: false, saveError: null };

export const login = createAsyncThunk<User, { email: string; password: string }, { rejectValue: string }>(
  'auth/login',
  async (creds, { rejectWithValue }) => {
    try {
      const user = await http.post<User>('/auth/login', creds);
      eventBus.emit('auth:login', { name: user.name });
      return user;
    } catch (e) { return rejectWithValue(errorMessage(e)); }
  },
);
/** Профиль сохраняется на «сервере»: при следующем входе вернётся уже новое имя. */
export const updateProfile = createAsyncThunk<User, { name: string; role: string }, { rejectValue: string }>(
  'auth/updateProfile',
  async (body, { rejectWithValue }) => {
    try { return await http.patch<User>('/auth/profile', body); } catch (e) { return rejectWithValue(errorMessage(e)); }
  },
);

const slice = createSlice({
  name: 'auth', initialState,
  reducers: {
    logout(s) { s.user = null; s.status = 'idle'; s.error = null; eventBus.emit('auth:logout', {}); },
  },
  extraReducers: (b) => {
    b.addCase(login.pending, (s) => { s.status = 'loading'; s.error = null; })
     .addCase(login.fulfilled, (s, a) => { s.status = 'succeeded'; s.user = a.payload; })
     .addCase(login.rejected, (s, a) => { s.status = 'failed'; s.error = a.payload ?? 'Не удалось войти'; })
     .addCase(updateProfile.pending, (s) => { s.saving = true; s.saveError = null; })
     .addCase(updateProfile.fulfilled, (s, a) => { s.saving = false; s.user = a.payload; })
     .addCase(updateProfile.rejected, (s, a) => { s.saving = false; s.saveError = a.payload ?? 'Не удалось сохранить профиль'; });
  },
});
export const { logout } = slice.actions;
export default slice.reducer;
