import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatBRL } from '../../js/money.js';
import { CONFIG } from '../../js/config.js';

const n = s => s.replace(/\s/g, ' ');

test('formatBRL formats cents as pt-BR currency', () => {
  assert.equal(n(formatBRL(3870)), 'R$ 38,70');
  assert.equal(n(formatBRL(123450)), 'R$ 1.234,50');
});

test('every dish is well formed', () => {
  const cats = new Set(CONFIG.categories.map(c => c.id));
  const ids = new Set();
  for (const d of CONFIG.dishes) {
    assert.ok(Number.isInteger(d.priceCents) && d.priceCents > 0, d.id);
    assert.ok(d.serves === undefined || [1, 2, 3, 4].includes(d.serves), d.id);
    assert.ok(cats.has(d.cat), d.id);
    assert.ok(!ids.has(d.id), 'duplicate ' + d.id);
    ids.add(d.id);
  }
});

test('whatsapp stays empty in the public repository', () => {
  assert.equal(CONFIG.whatsapp, '');
});
