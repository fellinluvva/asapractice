import datasets from '@/data/datasets.json';
import models from '@/data/models.json';
import transfer from '@/data/transfer.json';
import calibration from '@/data/calibration.json';
import patients from '@/data/demo-patients.json';
import type { User } from '../types';
import { makeRecords } from './records';

let records: ReturnType<typeof makeRecords> | null = null;

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

/**
 * «Сервер» без сети: REST-подобные маршруты поверх статических JSON-файлов из src/data.
 * Данные демонстрационные (placeholder) или синтетические; реальные записи пациентов не используются.
 */
const routes: Record<string, unknown> = {
  '/datasets': datasets, '/models': models, '/transfer': transfer, '/calibration': calibration, '/patients': patients,
};
/** Демо-аккаунт исследователя (не реальные учётные данные): нужен, чтобы показать модуль аутентификации и профиля. */
const account: User & { password: string } = { id: 'u1', name: 'Аканова Акерке', email: 'demo@icu-ew.dev', password: 'demo123', role: 'Исследователь' };
const publicUser = ({ password: _p, ...u }: typeof account): User => u;

export function handle(method: string, url: string, body?: any): unknown {
  if (method === 'GET' && url in routes) return routes[url];
  if (method === 'GET' && url === '/records') return (records ??= makeRecords());
  if (method === 'POST' && url === '/auth/login') {
    if (body?.email !== account.email || body?.password !== account.password) throw new HttpError(401, 'Неверный email или пароль');
    return publicUser(account);
  }
  if (method === 'PATCH' && url === '/auth/profile') {
    if (!body?.name?.trim()) throw new HttpError(422, 'Укажите имя');
    account.name = body.name.trim(); account.role = (body.role ?? account.role).trim();
    return publicUser(account);
  }
  throw new HttpError(404, `Маршрут не найден: ${method} ${url}`);
}
