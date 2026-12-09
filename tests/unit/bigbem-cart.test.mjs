import { test } from 'node:test';
import assert from 'node:assert/strict';
import { add, remove, count, totalCents, lines, load, save } from '../../js/cart.js';
import { CONFIG } from '../../js/config.js';

const D = CONFIG.dishes;
const mem = (init = {}) => { const m = { ...init }; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, m }; };
const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };

test('3 sucos de laranja totalizam 4500 centavos', () => {
  let c = {};
  c = add(add(add(c, 'suco'), 'suco'), 'suco');
  assert.equal(totalCents(c, D), 4500);
  assert.equal(count(c), 3);
});
test('add não altera a sacola original', () => {
  const c = {}; add(c, 'suco'); assert.deepEqual(c, {});
});
test('remover até zero tira o item', () => {
  let c = add(add({}, 'refri'), 'refri');
  c = remove(remove(c, 'refri'), 'refri');
  assert.equal(count(c), 0);
  assert.ok(!('refri' in c));
});
test('lines traz nome, quantidade e subtotal', () => {
  const l = lines(add(add({}, 'parmegiana'), 'parmegiana'), D);
  assert.deepEqual(l, [{ id: 'parmegiana', name: 'Parmegiana de mignon', qty: 2, unitCents: 12990, subtotalCents: 25980 }]);
});
test('load com storage que lança erro devolve sacola vazia', () => {
  assert.deepEqual(load(broken, D), {});
});
test('load com JSON corrompido devolve sacola vazia', () => {
  assert.deepEqual(load(mem({ 'bigbem.cart.v1': '{x' }), D), {});
});
test('load ignora prato que não existe mais e quantidades inválidas', () => {
  const s = mem({ 'bigbem.cart.v1': JSON.stringify({ suco: 2, sumiu: 1, refri: -3, picanha: 'a' }) });
  assert.deepEqual(load(s, D), { suco: 2 });
});
test('save grava e load recupera', () => {
  const s = mem(); save(s, { suco: 1 }); assert.deepEqual(load(s, D), { suco: 1 });
});
test('save com storage que lança erro não lança', () => {
  assert.doesNotThrow(() => save(broken, { suco: 1 }));
});
