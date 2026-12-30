import { Suspense, lazy, useEffect } from 'react';
import { HashRouter, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { LoginContainer, ProfilePage } from '@/features/auth';
import { useAppSelector } from './hooks';
import { NotificationBell, Toasts } from '@/features/notifications';
import { useTheme } from '@/features/settings';
import { useOutcome } from '@/shared/filters/OutcomeContext';
import { OUTCOME_LABEL } from '@/core/labels';
import type { Outcome } from '@/core/types';
import { Segmented, Spinner } from '@/shared/ui';

import { Measured } from '@/shared/perf';

// Ленивая загрузка на уровне маршрутов: каждая функция – отдельный чанк.
const Overview = lazy(() => import('@/features/datasets').then((m) => ({ default: m.DatasetsContainer })));
const Models = lazy(() => import('@/features/models').then((m) => ({ default: m.ModelsContainer })));
const Calibration = lazy(() => import('@/features/calibration').then((m) => ({ default: m.CalibrationContainer })));
const Patients = lazy(() => import('@/features/patients').then((m) => ({ default: m.PatientsContainer })));
const Settings = lazy(() => import('@/features/settings').then((m) => ({ default: m.SettingsPage })));
const Records = lazy(() => import('@/features/records/RecordsContainer').then((m) => ({ default: m.RecordsContainer })));

export default function App() {
  const { theme, toggle } = useTheme();
  const { outcome, setOutcome } = useOutcome();
  const user = useAppSelector((s) => s.auth.user);
  // после выхода следующий вход всегда начинается с «Обзора»
  useEffect(() => { if (!user) window.location.hash = '#/overview'; }, [user]);
  if (!user) return <LoginContainer />;
  return (
    <HashRouter>
      <header className="top">
        <b className="logo">◆ ICU Early Warning</b>
        <nav>
          <NavLink to="/overview">Обзор</NavLink><NavLink to="/models">Модели</NavLink>
          <NavLink to="/calibration">Калибровка и тревоги</NavLink><NavLink to="/patients">Демо-пациент</NavLink><NavLink to="/records">Реестр</NavLink><NavLink to="/settings">Настройки</NavLink><NavLink to="/profile">{user.name}</NavLink>
        </nav>
        <div className="row">
          <Segmented<Outcome> label="Исход" value={outcome} onChange={setOutcome}
            options={(Object.keys(OUTCOME_LABEL) as Outcome[]).map((o) => ({ value: o, label: o === 'circulatory' ? 'Циркуляторная' : 'Дыхательная' }))} />
          <button className="btn ghost" onClick={toggle} aria-label="Сменить тему">{theme === 'light' ? '🌙' : '☀️'}</button><NotificationBell />
        </div>
      </header>
      <main>
        <Suspense fallback={<Spinner />}>
          <Routes>
            <Route path="/overview" element={<Overview />} />
            <Route path="/models" element={<Models />} />
            <Route path="/calibration" element={<Calibration />} />
            <Route path="/patients" element={<Patients />} />
            <Route path="/records" element={<Measured id="records"><Records /></Measured>} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<Navigate to="/overview" replace />} />
          </Routes>
        </Suspense>
      </main>
      <footer className="foot">Исследовательский прототип для диссертации: не медицинское изделие, не предназначен для клинических решений. Данные демонстрационные или синтетические.</footer>
      <Toasts />
    </HashRouter>
  );
}
