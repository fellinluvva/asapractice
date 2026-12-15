/**
 * Типизированная шина событий: единственный канал связи между функциями.
 * Функции не импортируют друг друга, а публикуют/подписываются на доменные события.
 */
export interface DomainEvents {
  'threshold:changed': { threshold: number; alarmsPerPatientDay: number; sensitivity: number };
  'patient:selected': { id: string; label: string; alarmHour: number | null };
  'auth:login': { name: string };
  'auth:logout': Record<string, never>;
  'data:failed': { source: string; message: string };
}
type Handler<K extends keyof DomainEvents> = (payload: DomainEvents[K]) => void;

class EventBus {
  private handlers: { [K in keyof DomainEvents]?: Handler<K>[] } = {};
  on<K extends keyof DomainEvents>(type: K, h: Handler<K>): () => void {
    const list = (this.handlers[type] ??= []) as Handler<K>[];
    list.push(h);
    return () => { const i = list.indexOf(h); if (i >= 0) list.splice(i, 1); };
  }
  emit<K extends keyof DomainEvents>(type: K, payload: DomainEvents[K]) {
    (this.handlers[type] as Handler<K>[] | undefined)?.slice().forEach((h) => h(payload));
  }
}
export const eventBus = new EventBus();
