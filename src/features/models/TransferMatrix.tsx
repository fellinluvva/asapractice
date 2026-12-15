import { DATASET_LABEL, fmt } from '@/core/labels';
import { DATASET_IDS } from './selectors';

type Cell = { value: number; n: number; diagonal: boolean } | null;
/** Presenter: тепловая матрица «обучение на A → тест на B». Цвет дублируется числом (NFR-6). */
export function TransferMatrix({ matrix, higherIsBetter }: { matrix: Cell[][]; higherIsBetter: boolean }) {
  const vals = matrix.flat().filter(Boolean).map((c) => c!.value);
  const lo = Math.min(...vals), hi = Math.max(...vals);
  const shade = (v: number) => { const t = hi === lo ? 0.5 : (v - lo) / (hi - lo); const good = higherIsBetter ? t : 1 - t; return `rgba(234,88,12,${0.1 + good * 0.6})`; };
  return (
    <div className="tablewrap">
      <table className="tbl matrix">
        <caption className="muted">Строки – обучение, столбцы – тест. Выделена внутрибазовая оценка.</caption>
        <thead><tr><th>Обучение ↓ / Тест →</th>{DATASET_IDS.map((d) => <th key={d}>{DATASET_LABEL[d]}</th>)}</tr></thead>
        <tbody>
          {DATASET_IDS.map((train, i) => (
            <tr key={train}><th>{DATASET_LABEL[train]}</th>
              {matrix[i].map((c, j) => (
                <td key={j} className={`num ${c?.diagonal ? 'diag' : ''}`} style={{ background: c ? shade(c.value) : undefined }} title={c ? `n = ${c.n}` : ''}>{c ? fmt(c.value) : '–'}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
