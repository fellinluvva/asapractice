import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';

export interface Notification { id: string; text: string; kind: 'info' | 'success' | 'error'; read: boolean; at: string; }
const slice = createSlice({
  name: 'notifications',
  initialState: { items: [] as Notification[] },
  reducers: {
    notify: {
      reducer(s, a: PayloadAction<Notification>) { s.items.unshift(a.payload); s.items = s.items.slice(0, 30); },
      prepare(text: string, kind: Notification['kind'] = 'info') { return { payload: { id: nanoid(), text, kind, read: false, at: new Date().toISOString() } }; },
    },
    markAllRead(s) { s.items.forEach((n) => { n.read = true; }); },
    dismiss(s, a: PayloadAction<string>) { s.items = s.items.filter((n) => n.id !== a.payload); },
    clearAll(s) { s.items = []; },
  },
});
export const { notify, markAllRead, dismiss, clearAll } = slice.actions;
export default slice.reducer;
export const selectUnread = (s: { notifications: { items: Notification[] } }) => s.notifications.items.filter((n) => !n.read).length;
