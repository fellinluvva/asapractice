import { eventBus } from '@/core/eventBus';
import { fmt } from '@/core/labels';
import { setPatientsThreshold } from '@/features/patients';
import { notify } from '@/features/notifications';
import { store } from './store';

/**
 * Корень композиции для межфункциональной связи.
 * Функции публикуют доменные события; только здесь подписчики соединяются с издателями,
 * поэтому ни одна функция не импортирует внутренности другой.
 */
export function wireFeatures() {
  const d = store.dispatch;
  const offs = [
    // auth -> notifications: приветствие по текущему имени пользователя
    eventBus.on('auth:login', ({ name }) => d(notify(`С возвращением, ${name}!`, 'success'))),
    // calibration -> patients (порог тревоги) и notifications (предупреждение о нагрузке)
    eventBus.on('threshold:changed', ({ threshold, alarmsPerPatientDay, sensitivity }) => {
      d(setPatientsThreshold(threshold));
      const heavy = alarmsPerPatientDay > 5;
      d(notify(`Порог ${fmt(threshold, 2)}: ${fmt(alarmsPerPatientDay, 1)} тревог/пациент/сутки, чувствительность ${fmt(sensitivity, 2)}${heavy ? ' – высокая нагрузка тревогами' : ''}`, heavy ? 'error' : 'info'));
    }),
    // patients -> notifications
    eventBus.on('patient:selected', ({ label, alarmHour }) =>
      d(notify(alarmHour === null ? `${label}: тревога не сработала` : `${label}: тревога на ${alarmHour}-м часу`, alarmHour === null ? 'success' : 'error'))),
    // любая функция -> notifications (ошибки загрузки)
    eventBus.on('data:failed', ({ source, message }) => d(notify(`Не удалось загрузить (${source}): ${message}`, 'error'))),
  ];
  return () => offs.forEach((o) => o());
}
