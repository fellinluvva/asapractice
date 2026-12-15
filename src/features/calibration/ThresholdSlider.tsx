import { fmt } from '@/core/labels';
import type { AlarmPoint } from '@/core/types';

/** Presenter: ползунок порога и текущие метрики (тревоги/сутки, чувствительность, PPV, время упреждения). */
export function ThresholdSlider({ value, onChange, m }: { value: number; onChange: (v: number) => void; m: AlarmPoint }) {
  return (
    <div className="stack">
      <label>Порог срабатывания тревоги: <b>{fmt(value, 2)}</b>
        <input type="range" min={0.05} max={0.95} step={0.01} value={value} onChange={(e) => onChange(+e.target.value)} aria-label="Порог срабатывания тревоги" />
      </label>
      <div className="kpis">
        <div className="kpi"><span>Тревог / пациент / сутки</span><b>{fmt(m.alarmsPerPatientDay, 1)}</b></div>
        <div className="kpi"><span>Чувствительность</span><b>{fmt(m.sensitivity, 2)}</b></div>
        <div className="kpi"><span>PPV</span><b>{fmt(m.ppv, 2)}</b></div>
        <div className="kpi"><span>Время упреждения, ч</span><b>{fmt(m.leadTimeHours, 1)}</b></div>
      </div>
    </div>
  );
}
