import { memo } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

/** memo: график не перерисовывается при выделении строки и сортировке. */
export default memo(function RiskHistogram({ bins }: { bins: { bin: string; count: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={bins}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="bin" fontSize={11} /><YAxis fontSize={11} /><Tooltip />
        <Bar dataKey="count" name="Записей" fill="#ea580c" isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
});
