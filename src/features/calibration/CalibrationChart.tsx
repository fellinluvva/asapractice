import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { CalibrationPoint } from '@/core/types';

/** Presenter: калибровочная кривая против идеальной диагонали. */
export function CalibrationChart({ points, calibrated }: { points: CalibrationPoint[]; calibrated: boolean }) {
  const data = points.map((p) => ({ ...p, ideal: p.predicted }));
  return (
    <div role="img" aria-label="Калибровочная кривая: предсказанный и наблюдаемый риск">
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
          <XAxis dataKey="predicted" type="number" domain={[0, 1]} label={{ value: 'Предсказанный риск', position: 'insideBottom', offset: -2, fontSize: 12 }} height={40} />
          <YAxis domain={[0, 1]} label={{ value: 'Наблюдаемая частота', angle: -90, position: 'insideLeft', fontSize: 12 }} />
          <Tooltip /><Legend verticalAlign="top" />
          <Line dataKey="ideal" name="Идеальная калибровка" stroke="#64748b" strokeDasharray="6 4" dot={false} isAnimationActive={false} />
          <Line dataKey="observed" name={calibrated ? 'После калибровки' : 'До калибровки'} stroke="#ea580c" strokeWidth={2.5} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
