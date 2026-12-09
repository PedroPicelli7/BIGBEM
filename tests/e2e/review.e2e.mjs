import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ready = async (page, base) => { await page.goto(base); await page.waitForSelector('#pratos .prato'); };
const payAndArrive = async (page, mode) => {
  await page.click('[data-add="picanha"]');
  await page.click('#bar-sacola');
  if (mode) await page.check(`#sacola input[value="${mode}"]`);
  await page.click('#sacola [data-step-next]');
  await page.click('#sacola [data-step-next]');
};

export const tests = {
  'foco fica no + depois de adicionar': async (page, { base }) => {
    await ready(page, base);
    await page.focus('[data-add="parmegiana"]'); await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement?.dataset?.add), 'parmegiana');
  },
  'a brasa sai do botão +, não do canto da tela': async (page, { base }) => {
    await ready(page, base);
    await page.evaluate(() => scrollTo(0, document.querySelector('#cardapio').offsetTop));
    const btn = await page.locator('[data-add="parmegiana"]').boundingBox();
    const start = await page.evaluate(() => new Promise(res => {
      const mo = new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.style?.position === 'fixed') { mo.disconnect(); res({ x: parseFloat(n.style.left), y: parseFloat(n.style.top) }); } });
      mo.observe(document.body, { childList: true });
      document.querySelector('[data-add="parmegiana"]').click();
    }));
    assert.ok(Math.abs(start.x + 9 - (btn.x + btn.width / 2)) < 4 && Math.abs(start.y + 9 - (btn.y + btn.height / 2)) < 4, JSON.stringify({ start, btn }));
  },
  'foco fica no + da sacola depois de somar': async (page, { base }) => {
    await ready(page, base);
    await page.click('[data-add="picanha"]'); await page.click('#bar-sacola');
    await page.click('#sacola [data-plus="picanha"]');
    assert.equal(await page.evaluate(() => document.activeElement?.dataset?.plus), 'picanha');
  },
  'com pedido em andamento dá para começar outro': async (page, { base }) => {
    await ready(page, base);
    await payAndArrive(page);
    assert.ok(await page.$('#sacola [data-new-order]'), 'sem botão de novo pedido na etapa paga');
  },
  'retirada fala em balcão, não em mesa': async (page, { base }) => {
    await page.clock.install();
    await ready(page, base);
    await payAndArrive(page, 'retirar');
    await page.click('#sacola [data-step-next]'); // cheguei
    let txt = await page.textContent('#sacola');
    assert.match(txt, /balcão/i); assert.doesNotMatch(txt, /mesa/i);
    await page.clock.runFor(14000);
    txt = await page.textContent('#sacola');
    assert.match(txt, /Pronto/); assert.doesNotMatch(txt, /mesa/i);
  },
  'hoje sem horários explica o motivo': async (page, { base }) => {
    await page.clock.setFixedTime(new Date(2026, 11, 9, 14, 40)); // quarta, almoço acabando
    await ready(page, base);
    await page.click('#bar-reservar');
    await page.fill('#r-date', '2026-12-09'); await page.dispatchEvent('#r-date', 'change');
    assert.match(await page.textContent('#e-date'), /Hoje não há mais horários/);
  },
  'limite de pessoas vem da configuração': async (page, { base }) => {
    const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
    assert.doesNotMatch(html, /até 20 pessoas/);
    await ready(page, base);
    assert.match(await page.textContent('#horarios'), /até 20 pessoas/);
  }
};
