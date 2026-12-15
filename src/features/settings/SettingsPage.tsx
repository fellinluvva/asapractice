import { useState } from 'react';
import { apiConfig } from '@/core/config';
import { Card } from '@/shared/ui';

export function SettingsPage() {
  const [fail, setFail] = useState(apiConfig.failureRate);
  const [lat, setLat] = useState(apiConfig.latencyMs);
  return (
    <div className="stack">
      <Card title="Имитация API (для демонстрации)">
        <label className="form">Вероятность сбоя: {Math.round(fail * 100)}%
          <input type="range" min={0} max={1} step={0.1} value={fail} onChange={(e) => { const v = +e.target.value; setFail(v); apiConfig.failureRate = v; }} />
        </label>
        <label className="form">Задержка: {lat} мс
          <input type="range" min={0} max={2000} step={50} value={lat} onChange={(e) => { const v = +e.target.value; setLat(v); apiConfig.latencyMs = v; }} />
        </label>
        <small className="muted">Увеличьте вероятность сбоя, чтобы увидеть состояния ошибок и кнопки «Повторить»; затем обновите страницу и откройте любой экран.</small>
      </Card>
    </div>
  );
}
