import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { clearAll, dismiss, markAllRead, selectUnread } from './notificationsSlice';

export function NotificationBell() {
  const dispatch = useAppDispatch();
  const items = useAppSelector((s) => s.notifications.items);
  const unread = useAppSelector(selectUnread);
  const [open, setOpen] = useState(false);
  return (
    <div className="bell">
      <button className="btn ghost" aria-label="Уведомления" onClick={() => { setOpen(!open); if (!open) dispatch(markAllRead()); }}>
        🔔{unread > 0 && <span className="badge alert">{unread}</span>}
      </button>
      {open && (
        <div className="panel">
          <header><b>Уведомления</b><button className="chip" onClick={() => dispatch(clearAll())}>Очистить</button></header>
          {items.length === 0 && <p className="muted">Пока пусто. Переместите задачу!</p>}
          {items.map((n) => (
            <div key={n.id} className={`note ${n.kind}`}>
              <span>{n.text}<small>{new Date(n.at).toLocaleTimeString('ru-RU')}</small></span>
              <button className="chip" onClick={() => dispatch(dismiss(n.id))} aria-label="Скрыть">✕</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
