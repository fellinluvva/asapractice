import { apiConfig } from '../config';
import { handle, HttpError } from './mockServer';

/**
 * Граница доступа к данным. Компоненты зависят от `http`, а не от «сервера»:
 * замена mock на реальный fetch меняет только этот файл.
 */
async function request<T>(method: string, url: string, body?: unknown): Promise<T> {
  await new Promise((r) => setTimeout(r, apiConfig.latencyMs));
  if (Math.random() < apiConfig.failureRate) throw new HttpError(503, 'Данные недоступны (имитация сбоя)');
  // structuredClone имитирует сериализацию: состояние не ссылается на исходные JSON-модули
  return structuredClone(handle(method, url, body)) as T;
}

export const http = {
  get: <T>(url: string) => request<T>('GET', url),
  post: <T>(url: string, body: unknown) => request<T>('POST', url, body),
  patch: <T>(url: string, body: unknown) => request<T>('PATCH', url, body),
};
export const errorMessage = (e: unknown) => (e instanceof Error ? e.message : 'Непредвиденная ошибка');
