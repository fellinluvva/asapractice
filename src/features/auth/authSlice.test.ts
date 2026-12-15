import { describe, expect, it, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { apiConfig } from '@/core/config';
import { eventBus } from '@/core/eventBus';
import reducer, { login, logout, updateProfile } from './authSlice';

apiConfig.latencyMs = 0;
const makeStore = () => configureStore({ reducer: { auth: reducer } });
const creds = { email: 'demo@icu-ew.dev', password: 'demo123' };

describe('authSlice', () => {
  it('idle → loading → succeeded и событие auth:login', async () => {
    const store = makeStore(); const spy = vi.fn(); const off = eventBus.on('auth:login', spy);
    const p = store.dispatch(login(creds));
    expect(store.getState().auth.status).toBe('loading');
    await p; off();
    expect(store.getState().auth.user?.name).toBe('Аканова Акерке');
    expect(spy).toHaveBeenCalledWith({ name: 'Аканова Акерке' });
  });
  it('неверный пароль: failed и сообщение об ошибке', async () => {
    const store = makeStore();
    await store.dispatch(login({ ...creds, password: 'x' }));
    expect(store.getState().auth.status).toBe('failed');
    expect(store.getState().auth.error).toMatch(/Неверный/);
    expect(store.getState().auth.user).toBeNull();
  });
  it('сохранённое имя профиля попадает в приветствие при следующем входе', async () => {
    const store = makeStore(); await store.dispatch(login(creds));
    await store.dispatch(updateProfile({ name: 'Новое Имя', role: 'Тестер' }));
    expect(store.getState().auth.user?.name).toBe('Новое Имя');
    store.dispatch(logout()); expect(store.getState().auth.user).toBeNull();
    const names: string[] = []; const off = eventBus.on('auth:login', ({ name }) => names.push(name));
    await store.dispatch(login(creds)); off();
    expect(names).toEqual(['Новое Имя']);
    await store.dispatch(updateProfile({ name: 'Аканова Акерке', role: 'Исследователь' })); // вернуть демо-значения для других тестов
  });
  it('пустое имя профиля отклоняется сервером', async () => {
    const store = makeStore(); await store.dispatch(login(creds));
    await store.dispatch(updateProfile({ name: ' ', role: 'x' }));
    expect(store.getState().auth.saveError).toMatch(/имя/i);
  });
});
