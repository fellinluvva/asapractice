import type { ButtonHTMLAttributes, ReactNode } from 'react';

export const Card = ({ title, children, action }: { title?: string; children: ReactNode; action?: ReactNode }) => (
  <section className="card">
    {(title || action) && <header className="card-h"><h3>{title}</h3>{action}</header>}
    {children}
  </section>
);
export const Button = ({ variant = 'primary', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' }) => (
  <button {...p} className={`btn ${variant} ${p.className ?? ''}`} />
);
export const Spinner = ({ label = 'Загрузка…' }: { label?: string }) => (
  <div className="spinner" role="status"><span className="dot" />{label}</div>
);
export const ErrorState = ({ message, onRetry }: { message: string; onRetry?: () => void }) => (
  <div className="error" role="alert"><strong>Что-то пошло не так.</strong> <span>{message}</span>
    {onRetry && <Button variant="ghost" onClick={onRetry}>Повторить</Button>}</div>
);
export const EmptyState = ({ text = 'Нет данных для этого фильтра' }: { text?: string }) => <p className="muted empty">{text}</p>;
export const PlaceholderBadge = () => <span className="tag" title="Значения сгенерированы скриптом и не являются результатами экспериментов">демонстрационные значения</span>;

export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} className={o.value === value ? 'on' : ''} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  );
}
