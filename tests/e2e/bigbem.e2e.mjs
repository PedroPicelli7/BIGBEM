import assert from 'node:assert/strict';

const n = s => s.replace(/\s/g, ' ');
const open = async (page, base, init) => {
  if (init) await page.addInitScript(init);
  await page.goto(base);
  await page.waitForSelector('#pratos .prato');
};

export const tests = {
  'carrega sem rolagem lateral a 360px': Object.assign(async (page, { base }) => {
    await open(page, base);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.equal(over, 0);
  }, { context: { viewport: { width: 360, height: 740 }, hasTouch: true } }),

  'adicionar prato atualiza a barra e sobrevive ao recarregar': async (page, { base }) => {
    await open(page, base);
    await page.click('[data-add="parmegiana"]');
    assert.equal(await page.textContent('#bar-count'), '1');
    assert.equal(n(await page.textContent('#bar-total')), 'R$ 129,90');
    await page.reload(); await page.waitForSelector('#pratos .prato');
    assert.equal(await page.textContent('#bar-count'), '1');
  },

  'abas trocam os pratos': async (page, { base }) => {
    await open(page, base);
    await page.click('#tabs [data-cat="bebidas"]');
    const names = await page.$$eval('#pratos .prato h3', els => els.map(e => e.textContent));
    assert.ok(names.includes('Suco de laranja 500 ml'));
    assert.ok(!names.includes('Parmegiana de mignon'));
  },

  'pedido antecipado: pagar, cheguei, na chapa, pronto': async (page, { base }) => {
    await page.clock.install();
    await open(page, base);
    await page.click('[data-add="parm-frango"]');
    await page.click('#bar-sacola');
    await page.click('#sacola [data-step-next]'); // ir para pagamento
    assert.match(await page.textContent('#sacola'), /Pagamento simulado/);
    await page.click('#sacola [data-step-next]'); // pagar
    assert.match(await page.textContent('#sacola'), /BB-[0-9A-Z]{4}/);
    await page.click('#sacola [data-step-next]'); // cheguei
    await page.clock.runFor(4000);
    assert.match(await page.textContent('#sacola'), /Na chapa/);
    await page.clock.runFor(12000);
    assert.match(await page.textContent('#sacola'), /Pronto/);
  },

  'reserva na segunda mostra fechado': async (page, { base }) => {
    await page.clock.setFixedTime(new Date(2026, 11, 9, 10, 0));
    await open(page, base);
    await page.click('#bar-reservar');
    await page.fill('#r-date', '2026-12-14');
    await page.dispatchEvent('#r-date', 'change');
    assert.match(await page.textContent('#reserva'), /Fechado às segundas/);
  },

  'reserva válida sem WhatsApp configurado mostra copiar e nenhum link': async (page, { base }) => {
    await page.clock.setFixedTime(new Date(2026, 11, 9, 10, 0));
    await open(page, base);
    await page.click('#bar-reservar');
    await page.fill('#r-date', '2026-12-12'); await page.dispatchEvent('#r-date', 'change');
    await page.selectOption('#r-time', '12:30');
    await page.fill('#r-people', '4');
    await page.fill('#r-name', 'Ana');
    await page.fill('#r-phone', '19999990000');
    await page.click('#reserva button[type=submit]');
    assert.match(await page.textContent('#reserva'), /Copiar mensagem/);
    assert.equal(await page.$$eval('#reserva a[href*="wa.me"]', a => a.length), 0);
  },

  'reserva válida com WhatsApp configurado gera link wa.me': async (page, { base }) => {
    await page.clock.setFixedTime(new Date(2026, 11, 9, 10, 0));
    await open(page, base, () => { window.BIGBEM_WHATSAPP = '5500000000000'; });
    await page.click('#bar-reservar');
    await page.fill('#r-date', '2026-12-12'); await page.dispatchEvent('#r-date', 'change');
    await page.selectOption('#r-time', '12:30');
    await page.fill('#r-people', '4'); await page.fill('#r-name', 'Ana'); await page.fill('#r-phone', '19999990000');
    await page.click('#reserva button[type=submit]');
    const href = await page.getAttribute('#reserva a[href*="wa.me"]', 'href');
    assert.ok(href.startsWith('https://wa.me/5500000000000?text='));
  },

  'barra fixa não cobre o fim do rodapé': async (page, { base }) => {
    await open(page, base);
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    const { last, bar } = await page.evaluate(() => ({
      last: document.querySelector('footer').lastElementChild.getBoundingClientRect().bottom,
      bar: document.querySelector('#bar').getBoundingClientRect().top
    }));
    assert.ok(last <= bar, `rodapé termina em ${last}, barra começa em ${bar}`);
  },

  'storage bloqueado não quebra a página': async (page, { base }) => {
    await open(page, base, () => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); });
    await page.click('[data-add="parmegiana"]');
    assert.equal(await page.textContent('#bar-count'), '1');
  },

  'prato sem número de pessoas não mostra "serve"': async (page, { base }) => {
    await open(page, base);
    await page.click('.tab:has-text("Bebidas")');
    assert.equal(await page.locator('#pratos .serves').count(), 0);
  }
};
