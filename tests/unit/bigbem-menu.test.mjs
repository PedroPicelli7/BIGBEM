import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../../js/config.js';
import { SCENE_IDS } from '../../js/art.js';

const byId = Object.fromEntries(CONFIG.dishes.map(d => [d.id, d]));

test('categorias seguem o cardápio real, sem marmitex nem adicionais', () => {
  assert.deepEqual(CONFIG.categories.map(c => c.label), ['Parmegianas', 'Na tábua', 'Pratos BIG', 'Porções', 'Saladas', 'Bebidas']);
});
test('preços batem com o cardápio online do Big Bem', () => {
  const want = { parmegiana: 12990, picanha: 12990, 'picanha-1kg': 17490, 'big-picanha': 15490, oriental: 14490, 'parm-berinjela': 9990, 'batata-frita': 3800, 'salada-completa-g': 6490, suco: 1500, refri: 850 };
  for (const [id, cents] of Object.entries(want)) assert.equal(byId[id]?.priceCents, cents, id);
});
test('todo prato tem id único, categoria válida, preço e ilustração existente', () => {
  const cats = new Set(CONFIG.categories.map(c => c.id));
  assert.equal(new Set(CONFIG.dishes.map(d => d.id)).size, CONFIG.dishes.length);
  for (const d of CONFIG.dishes) {
    assert.ok(cats.has(d.cat), d.id + ' cat');
    assert.ok(Number.isInteger(d.priceCents) && d.priceCents > 0, d.id + ' preço');
    assert.ok(SCENE_IDS.includes(d.art), d.id + ' arte ' + d.art);
  }
});
test('"serve" só aparece onde o cardápio diz para quantos é', () => {
  assert.equal(byId.parmegiana.serves, 3);
  assert.equal(byId['picanha-4'].serves, 4);
  assert.equal(byId['picanha-1kg'].serves, undefined);
  assert.equal(byId.suco.serves, undefined);
});
