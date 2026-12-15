import { useState } from 'react';
import { Button, Card } from '@/shared/ui';

/** Presenter: чистый UI формы входа. */
interface Props { loading: boolean; error: string | null; onSubmit: (email: string, password: string) => void; }
export function LoginForm({ loading, error, onSubmit }: Props) {
  const [email, setEmail] = useState('demo@icu-ew.dev');
  const [password, setPassword] = useState('demo123');
  return (
    <div className="center">
      <Card title="Вход в ICU Early Warning">
        <form className="form" onSubmit={(e) => { e.preventDefault(); onSubmit(email, password); }}>
          <label>Email<input value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" /></label>
          <label>Пароль<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></label>
          {error && <p className="err-text" role="alert">{error}</p>}
          <Button disabled={loading}>{loading ? 'Входим…' : 'Войти'}</Button>
          <small className="muted">Демо-аккаунт уже подставлен. Исследовательский прототип: не медицинское изделие.</small>
        </form>
      </Card>
    </div>
  );
}
