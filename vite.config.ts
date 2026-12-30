/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { visualizer } from 'rollup-plugin-visualizer';

// `vite build --mode profiling` включает профилирующую сборку React (для замеров Profiler API).
export default defineConfig(({ mode }) => ({
  plugins: [react(), mode === 'analyze' && visualizer({ filename: 'dist/stats.html', gzipSize: true })],
  resolve: { alias: { '@': path.resolve(__dirname, 'src'), ...(mode === 'profiling' ? { 'react-dom/client': 'react-dom/profiling' } : {}) } },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
}));
