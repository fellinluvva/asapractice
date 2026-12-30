// Замеры производительности (задание 2): node scripts/measure.mjs <initial|optimized>
// Требуется установленный Google Chrome. Путь можно задать переменной CHROME_PATH.
import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { chromium } from 'playwright-core';
import lighthouse from 'lighthouse';

const label = process.argv[2];
if (!label) throw new Error('Укажите метку: initial или optimized');
const chrome = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const out = 'docs/perf/';
fs.mkdirSync(out, { recursive: true });
const RUNS = 5;
const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
const r1 = (x) => Math.round(x * 10) / 10;

async function serve(dir, port) {
  const p = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--outDir', dir, '--port', String(port), '--strictPort'], { stdio: 'ignore' });
  for (let i = 0; i < 60; i++) {
    try { await fetch(`http://localhost:${port}`); return p; } catch { await new Promise((r) => setTimeout(r, 250)); }
  }
  p.kill(); throw new Error('preview не запустился');
}

async function login(page, url) {
  await page.goto(url);
  await page.click('button:has-text("Войти")');
  await page.waitForSelector('nav');
  await page.waitForLoadState('networkidle');
}

// действие + время до следующего кадра и до последнего коммита React
const timed = (page, fn, arg) => page.evaluate(async ({ fn, arg }) => {
  const frame = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r)));
  const q = window.__perf; const from = q.commits.length; const rows = q.renders.RecordRow ?? 0;
  const t0 = performance.now();
  new Function('arg', fn)(arg);
  await frame();
  const paint = performance.now() - t0;
  // тишина 1,5 с без коммитов: порционный (concurrent) рендер успевает завершиться
  for (let n = -1, since = performance.now(); performance.now() - since < 1500;) {
    await frame();
    if (q.commits.length !== n) { n = q.commits.length; since = performance.now(); }
  }
  const done = q.commits.slice(from);
  return {
    paint,
    settled: done.length ? Math.max(paint, done.at(-1).at - t0) : paint,
    react: done.reduce((s, c) => s + c.actual, 0),
    rowRenders: (q.renders.RecordRow ?? 0) - rows,
  };
}, { fn, arg });

const typeJs = `const i = document.querySelector('input[aria-label="Поиск"]');
Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, arg);
i.dispatchEvent(new Event('input', { bubbles: true }));`;

async function interactions(url) {
  const browser = await chromium.launch({ executablePath: chrome });
  const runs = [];
  for (let run = 0; run < RUNS; run++) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await login(page, url);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Performance.enable');
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const t0 = Date.now();
    await page.click('nav >> text=Реестр');
    await page.waitForSelector('.tbody .tr', { timeout: 120000 });
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r))));
    const open = Date.now() - t0;
    await page.waitForTimeout(1500);
    const openReact = await page.evaluate(() => window.__perf.commits.reduce((s, c) => s + c.actual, 0));
    const domNodes = await page.evaluate(() => document.getElementsByTagName('*').length);
    await cdp.send('HeapProfiler.collectGarbage');
    const heap = (await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === 'JSHeapUsedSize').value / 1048576;
    if (run === 0) await page.screenshot({ path: `${out}${label}-records.png` });
    const keys = [];
    for (const v of ['h', 'hi', 'hir', 'hiri', 'hirid', '']) keys.push(await timed(page, typeJs, v));
    const sort = await timed(page, `[...document.querySelectorAll('.th button')].find((b) => b.textContent.startsWith('ЧСС')).click()`);
    const select = await timed(page, `document.querySelectorAll('.tbody .tr')[3].click()`);
    const avg = (k) => keys.reduce((s, x) => s + x[k], 0) / keys.length;
    runs.push({
      openMs: open, openReactMs: openReact, domNodes, heapMB: heap,
      keyPaintMs: avg('paint'), keySettledMs: avg('settled'), keyReactMs: avg('react'),
      sortMs: sort.settled, sortReactMs: sort.react,
      selectMs: select.settled, selectReactMs: select.react, selectRowRenders: select.rowRenders,
    });
    await page.close();
  }
  await browser.close();
  return Object.fromEntries(Object.keys(runs[0]).map((k) => [k, r1(median(runs.map((r) => r[k])))]));
}

async function bundle(url) {
  const browser = await chromium.launch({ executablePath: chrome });
  const page = await browser.newPage();
  let js = [];
  page.on('response', async (r) => { if (r.url().endsWith('.js')) { const b = await r.body(); js.push({ file: r.url().split('/').pop(), raw: b.length, gzip: zlib.gzipSync(b).length }); } });
  await page.goto(url); await page.waitForSelector('form'); await page.waitForLoadState('networkidle');
  const initial = js; js = [];
  await page.click('button:has-text("Войти")'); await page.waitForSelector('nav'); await page.waitForLoadState('networkidle');
  await page.click('nav >> text=Реестр'); await page.waitForSelector('.tbody .tr'); await page.waitForLoadState('networkidle'); await page.waitForTimeout(500);
  const later = js;
  await browser.close();
  const sum = (a, k) => r1(a.reduce((s, x) => s + x[k], 0) / 1024);
  return { initialRawKB: sum(initial, 'raw'), initialGzipKB: sum(initial, 'gzip'), initialFiles: initial.length, recordsExtraGzipKB: sum(later, 'gzip'), recordsExtraFiles: later.length };
}

async function audit(url) {
  const results = [];
  for (let i = 0; i < RUNS; i++) {
    const browser = await chromium.launch({ executablePath: chrome, args: ['--remote-debugging-port=9333'] });
    const res = await lighthouse(url, { port: 9333, onlyCategories: ['performance'], output: 'html', logLevel: 'error' });
    await browser.close();
    results.push(res);
  }
  const score = (r) => r.lhr.categories.performance.score * 100;
  const mid = [...results].sort((a, b) => score(a) - score(b))[Math.floor(RUNS / 2)];
  fs.writeFileSync(`${out}${label}-lighthouse.html`, mid.report);
  const browser = await chromium.launch({ executablePath: chrome });
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
  await page.setContent(mid.report); await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}${label}-lighthouse.png` });
  await browser.close();
  const m = (id) => r1(median(results.map((r) => r.lhr.audits[id].numericValue)));
  return { score: median(results.map(score)), fcpMs: m('first-contentful-paint'), lcpMs: m('largest-contentful-paint'), tbtMs: m('total-blocking-time'), speedIndexMs: m('speed-index'), cls: mid.lhr.audits['cumulative-layout-shift'].numericValue };
}

execSync('npx vite build --outDir dist/prod --emptyOutDir', { stdio: 'ignore' });
execSync('npx vite build --mode profiling --outDir dist/profiling --emptyOutDir', { stdio: 'ignore' });
const prod = await serve('dist/prod', 4301);
const prof = await serve('dist/profiling', 4302);
try {
  const result = {
    label, date: new Date().toISOString().slice(0, 10), runs: RUNS, cpuThrottling: 4,
    bundle: await bundle('http://localhost:4301'),
    lighthouse: await audit('http://localhost:4301'),
    interactions: await interactions('http://localhost:4302'),
  };
  fs.writeFileSync(`${out}results-${label}.json`, JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify(result, null, 2));
} finally { prod.kill(); prof.kill(); }
