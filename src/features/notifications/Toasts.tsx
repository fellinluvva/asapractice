import { useEffect, useState } from 'react';
import { useAppSelector } from '@/app/hooks';

/** Shows the newest notification as a transient toast. */
export function Toasts() {
  const latest = useAppSelector((s) => s.notifications.items[0]);
  const [visible, setVisible] = useState<string | null>(null);
  useEffect(() => {
    if (!latest) return;
    setVisible(latest.id);
    const t = setTimeout(() => setVisible(null), 3000);
    return () => clearTimeout(t);
  }, [latest?.id]);
  if (!latest || visible !== latest.id) return null;
  return <div className={`toast ${latest.kind}`} role="status">{latest.text}</div>;
}
