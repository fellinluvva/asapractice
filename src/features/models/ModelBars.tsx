import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { ModelResult } from '@/core/types';
import { MODEL_SHORT } from '@/core/labels';
import { METRICS, type Metric } from './selectors';

export function ModelBars({ rows, metric }: { rows: ModelResult[]; metric: Metric }) {
  const label = METRICS.find((m) => m.key === metric)!.label;
  const data = rows.map((r) => ({ name: MODEL_SHORT[r.modelId], value: r[metric] }));
  return (
    <div role="img" aria-label={`Столбчатая диаграмма: ${label} по моделям`}>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.3} /><XAxis dataKey="name" fontSize={12} interval={0} /><YAxis domain={[0, 1]} />
          <Tooltip /><Bar dataKey="value" name={label} fill="#ea580c" isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
