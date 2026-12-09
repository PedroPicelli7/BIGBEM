// Testes de ponta a ponta com Playwright (Chromium pré-instalado).
// Sobe um servidor estático, roda cada arquivo *.e2e.mjs e reporta.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); } catch { playwright = require(require.resolve('playwright', { paths: ['/usr/lib/node_modules', '/usr/local/lib/node_modules', process.env.NODE_PATH || ''] })); }

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const port = 8000 + Math.floor(Math.random() * 900);
const server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 700));

const base = `http://127.0.0.1:${port}/`;
const browser = await playwright.chromium.launch();
let pass = 0, fail = 0;
const files = readdirSync(path.join(root, 'tests/e2e')).filter(f => f.endsWith('.e2e.mjs'));
try {
  for (const f of files) {
    const mod = await import(pathToFileURL(path.join(root, 'tests/e2e', f)));
    for (const [name, fn] of Object.entries(mod.tests)) {
      const ctx = await browser.newContext(fn.context || { viewport: { width: 390, height: 844 }, hasTouch: true });
      const page = await ctx.newPage(); page.setDefaultTimeout(8000);
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('console', m => { if (m.type() === 'error' && !/fonts\.g/.test(m.text() + (m.location().url || ''))) errors.push(m.text() + ' ' + (m.location().url || '')); });
      await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
      try {
        await fn(page, { base, errors });
        if (errors.length) throw new Error('console errors: ' + errors.join(' | '));
        pass++; console.log('ok   ' + name);
      } catch (e) {
        fail++; console.log('FAIL ' + name + '\n     ' + String(e.message).split('\n')[0]);
      }
      await ctx.close();
    }
  }
} finally {
  await browser.close(); server.kill();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
