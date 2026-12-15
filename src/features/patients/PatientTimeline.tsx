import { CartesianGrid, Legend, Line, LineChart, ReferenceDot, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Patient } from '@/core/types';

const rows = (p: Patient) => p.hours.map((h, i) => ({ hour: h, hr: p.hr[i], map: p.map[i], spo2: p.spo2[i], rr: p.rr[i], risk: p.risk[i] }));

/** Presenter: витальные показатели, кривая риска, порог и маркер тревоги (FR-7). */
export function PatientTimeline({ patient, threshold, alarm }: { patient: Patient; threshold: number; alarm: number | null }) {
  const data = rows(patient);
  return (
    <div className="stack">
      <div role="img" aria-label="Витальные показатели по часам">
        <ResponsiveContainer width="100%" height={230}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} /><XAxis dataKey="hour" /><YAxis domain={[0, 140]} />
            <Tooltip /><Legend verticalAlign="top" />
            <Line dataKey="hr" name="ЧСС, уд/мин" stroke="#ea580c" dot={false} isAnimationActive={false} />
            <Line dataKey="map" name="АДср, мм рт. ст." stroke="#475569" strokeDasharray="6 3" dot={false} isAnimationActive={false} />
            <Line dataKey="spo2" name="SpO₂, %" stroke="#0f766e" strokeDasharray="2 3" dot={false} isAnimationActive={false} />
            <Line dataKey="rr" name="ЧДД, /мин" stroke="#7c3aed" strokeDasharray="10 3 2 3" dot={false} isAnimationActive={false} />
            {alarm !== null && <ReferenceLine x={alarm} stroke="#dc2626" />}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div role="img" aria-label="Кривая риска и порог тревоги">
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="hour" label={{ value: 'Часы наблюдения', position: 'insideBottom', offset: -2, fontSize: 12 }} height={40} />
            <YAxis domain={[0, 1]} /><Tooltip /><Legend verticalAlign="top" />
            <Line dataKey="risk" name="Оценка риска" stroke="#ea580c" strokeWidth={2.5} dot={false} isAnimationActive={false} />
            <ReferenceLine y={threshold} stroke="#1e293b" strokeDasharray="4 4" label={{ value: 'порог', fontSize: 11, position: 'insideTopLeft' }} />
            {alarm !== null && <ReferenceDot x={alarm} y={patient.risk[alarm]} r={7} fill="#dc2626" stroke="#fff" label={{ value: `тревога, ч ${alarm}`, position: 'top', fontSize: 12 }} />}
            {patient.onsetHour !== null && <ReferenceLine x={patient.onsetHour} stroke="#64748b" strokeDasharray="2 2" label={{ value: 'недостаточность', fontSize: 11, position: 'insideTopRight' }} />}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
