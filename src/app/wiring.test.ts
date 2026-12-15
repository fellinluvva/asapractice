import { expect, it } from 'vitest';
import { apiConfig } from '@/core/config';
import { login } from '@/features/auth';
import { store } from './store';
import { wireFeatures } from './wiring';

apiConfig.latencyMs = 0;
it('вход создаёт уведомление-приветствие по текущему имени пользователя', async () => {
  const off = wireFeatures();
  await store.dispatch(login({ email: 'demo@icu-ew.dev', password: 'demo123' })); off();
  expect(store.getState().notifications.items[0].text).toBe(`С возвращением, ${store.getState().auth.user!.name}!`);
});
