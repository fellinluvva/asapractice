import { describe, expect, it } from 'vitest';
import calibration from '@/data/calibration.json';
import type { AlarmPoint } from '@/core/types';
import reducer, { metricsAt, setCalibrated, setThreshold } from './calibrationSlice';

const curve = calibration.circulatory.alarmCurve as AlarmPoint[];

describe('calibrationSlice', () => {
  it('metricsAt совпадает с точкой кривой и интерполирует между точками', () => {
    expect(metricsAt(curve, 0.5).alarmsPerPatientDay).toBeCloseTo(curve.find((p) => p.threshold === 0.5)!.alarmsPerPatientDay, 6);
    const a = metricsAt(curve, 0.5).alarmsPerPatientDay, b = metricsAt(curve, 0.55).alarmsPerPatientDay;
    const mid = metricsAt(curve, 0.525).alarmsPerPatientDay;
    expect(mid).toBeLessThan(a); expect(mid).toBeGreaterThan(b);
  });
  it('с ростом порога тревог меньше, а PPV выше', () => {
    expect(metricsAt(curve, 0.8).alarmsPerPatientDay).toBeLessThan(metricsAt(curve, 0.2).alarmsPerPatientDay);
    expect(metricsAt(curve, 0.8).ppv).toBeGreaterThan(metricsAt(curve, 0.2).ppv);
  });
  it('после калибровки ECE ниже (данные согласованы)', () => {
    for (const o of ['circulatory', 'respiratory'] as const) expect(calibration[o].after.ece).toBeLessThan(calibration[o].before.ece);
  });
  it('редьюсер хранит порог и режим калибровки', () => {
    let s = reducer(undefined, { type: 'init' });
    s = reducer(s, setThreshold(0.7)); s = reducer(s, setCalibrated(false));
    expect(s.threshold).toBe(0.7); expect(s.calibrated).toBe(false);
  });
});
