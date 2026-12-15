import type { ModelResult } from '@/core/types';
import { MODEL_LABEL, fmt } from '@/core/labels';
import { METRICS, type Metric } from './selectors';

interface Props { rows: ModelResult[]; sortMetric: Metric; onSort: (m: Metric) => void; }
/** Presenter: таблица сравнения моделей с сортировкой по метрике (FR-3, NFR-5: ДИ и n). */
export function ModelComparisonTable({ rows, sortMetric, onSort }: Props) {
  return (
    <div className="tablewrap">
      <table className="tbl">
        <thead><tr>
          <th>Модель</th>
          {METRICS.map((m) => (
            <th key={m.key} aria-sort={sortMetric === m.key ? 'descending' : 'none'}>
              <button className="sortbtn" onClick={() => onSort(m.key)}>{m.label}{sortMetric === m.key ? ' ▾' : ''}</button>
            </th>
          ))}
          <th>95% ДИ AUROC</th><th>n</th>
        </tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.modelId} className={i === 0 ? 'best' : ''}>
              <td>{MODEL_LABEL[r.modelId]}{i === 0 && <span className="tag ok">лучшая</span>}</td>
              {METRICS.map((m) => <td key={m.key} className="num">{fmt(r[m.key])}</td>)}
              <td className="num">{fmt(r.ci95.auroc[0])}–{fmt(r.ci95.auroc[1])}</td>
              <td className="num">{r.n.toLocaleString('ru-RU')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
