import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STEPS, next, nextLabel, makeCode } from '../../js/order.js';

test('etapas na ordem certa', () => {
  assert.deepEqual(STEPS, ['sacola', 'pagamento', 'pago', 'chegou', 'na-chapa', 'pronto']);
});
test('next avança e para no fim', () => {
  assert.equal(next('sacola'), 'pagamento');
  assert.equal(next('chegou'), 'na-chapa');
  assert.equal(next('pronto'), 'pronto');
});
test('rótulos dos botões', () => {
  assert.equal(nextLabel('pagamento'), 'Pagar com Pix (simulado)');
  assert.equal(nextLabel('pago'), 'Cheguei no restaurante');
});
test('makeCode gera BB- e 4 caracteres', () => {
  assert.match(makeCode(42), /^BB-[0-9A-Z]{4}$/);
  assert.match(makeCode(0), /^BB-[0-9A-Z]{4}$/);
});
import { statusText } from '../../js/order.js';
test('pedido é só para comer no restaurante: nenhum texto fala em retirada ou balcão', () => {
  for (const s of ['pago', 'chegou', 'na-chapa', 'pronto']) assert.doesNotMatch(statusText(s), /retir|balcão|viagem/i);
  assert.match(statusText('pronto'), /mesa/);
});
