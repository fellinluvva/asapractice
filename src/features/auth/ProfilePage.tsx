import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Button, Card } from '@/shared/ui';
import { logout, updateProfile } from './authSlice';

/** Управление профилем: имя и роль сохраняются через API; выход из системы. */
export function ProfilePage() {
  const dispatch = useAppDispatch();
  const { user, saving, saveError } = useAppSelector((s) => s.auth);
  const [name, setName] = useState(user?.name ?? '');
  const [role, setRole] = useState(user?.role ?? '');
  if (!user) return null;
  return (
    <Card title="Профиль">
      <form className="form" onSubmit={(e) => { e.preventDefault(); dispatch(updateProfile({ name, role })); }}>
        <label>Имя<input value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label>Роль<input value={role} onChange={(e) => setRole(e.target.value)} /></label>
        <label>Email<input value={user.email} disabled /></label>
        {saveError && <p className="err-text" role="alert">{saveError}</p>}
        <div className="row"><Button disabled={saving}>{saving ? 'Сохраняем…' : 'Сохранить'}</Button><Button type="button" variant="ghost" onClick={() => dispatch(logout())}>Выйти</Button></div>
      </form>
    </Card>
  );
}
