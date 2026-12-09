import assert from 'node:assert/strict';

const steamAnims = page => page.evaluate(() =>
  document.getAnimations().filter(a => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('#steam')).map(a => a.playState));

export const tests = {
  'vapor anima no topo da página': async (page, { base }) => {
    await page.goto(base); await page.waitForSelector('#pratos .prato'); await page.waitForTimeout(800);
    const st = await steamAnims(page);
    assert.ok(st.length >= 3, 'esperava 3 animações de vapor, achei ' + st.length);
    assert.ok(st.every(s => s === 'running'));
  },
  'vapor pausa quando a abertura sai da tela': async (page, { base }) => {
    await page.goto(base); await page.waitForSelector('#pratos .prato'); await page.waitForTimeout(500);
    await page.evaluate(() => scrollTo(0, document.querySelector('#cardapio').offsetTop));
    await page.waitForTimeout(600);
    const st = await steamAnims(page);
    assert.ok(st.length >= 3 && st.every(s => s === 'paused'), JSON.stringify(st));
  },
  'adicionar prato faz a sacola pulsar': async (page, { base }) => {
    await page.goto(base); await page.waitForSelector('#pratos .prato');
    await page.click('[data-add="parmegiana"]');
    const n = await page.evaluate(() => document.getAnimations().filter(a => a.id === 'pulse' || a.id === 'fly').length);
    assert.ok(n >= 2, 'esperava pulse e fly, achei ' + n);
  },
  'com reduzir movimento nada fica animando': Object.assign(async (page, { base }) => {
    await page.goto(base); await page.waitForSelector('#pratos .prato');
    await page.click('[data-add="parmegiana"]');
    await page.waitForTimeout(1000);
    const running = await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length);
    assert.equal(running, 0);
  }, { context: { viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' } }),
  'conteúdo visível sem esperar animação': async (page, { base }) => {
    await page.goto(base); await page.waitForSelector('#pratos .prato');
    const op = await page.evaluate(() => [...document.querySelectorAll('.step, #pratos .prato')].map(e => +getComputedStyle(e).opacity));
    // nada começa invisível por mais de um instante
    await page.waitForTimeout(1200);
    const op2 = await page.evaluate(() => [...document.querySelectorAll('.step, #pratos .prato')].map(e => +getComputedStyle(e).opacity));
    assert.ok(op2.every(o => o === 1), JSON.stringify(op2));
  }
};
