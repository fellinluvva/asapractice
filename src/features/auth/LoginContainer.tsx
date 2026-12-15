import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { login } from './authSlice';
import { LoginForm } from './LoginForm';

/** Container: Redux-обвязка формы входа. */
export function LoginContainer() {
  const dispatch = useAppDispatch();
  const { status, error } = useAppSelector((s) => s.auth);
  return <LoginForm loading={status === 'loading'} error={error} onSubmit={(email, password) => dispatch(login({ email, password }))} />;
}
