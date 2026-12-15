import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { AlarmPoint } from '@/core/types';

/** Presenter: тревоги в сутки (левая ось) и чувствительность / PPV (правая ось) в зависимости от порога. */
export function AlarmBurdenChart({ curve, threshold }: { curve: AlarmPoint[]; threshold: number }) {
  return (
    <div role="img" aria-label="Нагрузка тревогами в зависимости от порога">
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={curve}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
          <XAxis dataKey="threshold" type="number" domain={[0, 1]} label={{ value: 'Порог', position: 'insideBottom', offset: -2, fontSize: 12 }} height={40} />
          <YAxis yAxisId="l" label={{ value: 'тревог / пациент / сутки', angle: -90, position: 'insideLeft', fontSize: 11 }} />
          <YAxis yAxisId="r" orientation="right" domain={[0, 1]} />
          <Tooltip /><Legend verticalAlign="top" />
          <Line yAxisId="l" dataKey="alarmsPerPatientDay" name="Тревог в сутки" stroke="#ea580c" strokeWidth={2.5} dot={false} isAnimationActive={false} />
          <Line yAxisId="r" dataKey="sensitivity" name="Чувствительность" stroke="#0f766e" strokeDasharray="6 3" dot={false} isAnimationActive={false} />
          <Line yAxisId="r" dataKey="ppv" name="PPV" stroke="#475569" strokeDasharray="2 3" dot={false} isAnimationActive={false} />
          <ReferenceLine yAxisId="l" x={threshold} stroke="#1e293b" label={{ value: 'порог', fontSize: 11 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
