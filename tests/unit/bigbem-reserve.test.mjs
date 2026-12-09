import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slotsFor, validate, waLink, reservationText, orderText, parseLocalDate } from '../../js/reserve.js';
import { CONFIG } from '../../js/config.js';

const wedMorning = new Date(2026, 11, 9, 10, 0); // quarta, 09/12/2026 10:00
const ok = { date: '2026-12-12', time: '12:30', people: 4, name: 'Ana', phone: '(19) 99999-0000' };

test('parseLocalDate interpreta YYYY-MM-DD como data local', () => {
  const d = parseLocalDate('2026-12-12');
  assert.equal(d.getDate(), 12); assert.equal(d.getMonth(), 11); assert.equal(d.getDay(), 6);
});
test('segunda-feira não tem horários', () => {
  assert.deepEqual(slotsFor('2026-12-14', CONFIG, wedMorning), []);
});
test('sábado tem almoço e jantar, nada no meio da tarde', () => {
  const s = slotsFor('2026-12-12', CONFIG, wedMorning);
  assert.ok(s.includes('11:00')); assert.ok(s.includes('22:30'));
  assert.ok(!s.includes('16:00')); assert.ok(!s.includes('23:00'));
});
test('hoje só oferece horários com 30 min de antecedência', () => {
  // sexta 14:20: 14:30 do almoço já não dá; próximo é o jantar
  assert.equal(slotsFor('2026-12-11', CONFIG, new Date(2026, 11, 11, 14, 20))[0], '18:30');
  // sexta 11:10: precisa ser a partir de 11:40, então o primeiro é 12:00
  assert.equal(slotsFor('2026-12-11', CONFIG, new Date(2026, 11, 11, 11, 10))[0], '12:00');
});
test('data passada não tem horários', () => {
  assert.deepEqual(slotsFor('2026-12-08', CONFIG, wedMorning), []);
});
test('reserva válida', () => {
  const r = validate(ok, CONFIG, wedMorning);
  assert.equal(r.ok, true); assert.deepEqual(r.errors, {}); assert.equal(r.bigGroup, false);
});
test('data passada dá erro na data', () => {
  assert.ok(validate({ ...ok, date: '2026-12-08' }, CONFIG, wedMorning).errors.date);
});
test('segunda dá erro "Fechado às segundas"', () => {
  assert.match(validate({ ...ok, date: '2026-12-14' }, CONFIG, wedMorning).errors.date, /Fechado às segundas/);
});
test('horário fora do funcionamento dá erro no horário', () => {
  assert.ok(validate({ ...ok, time: '16:00' }, CONFIG, wedMorning).errors.time);
});
test('zero pessoas dá erro', () => {
  assert.ok(validate({ ...ok, people: 0 }, CONFIG, wedMorning).errors.people);
});
test('grupo de 25 é válido mas marcado como grupo grande', () => {
  const r = validate({ ...ok, people: 25 }, CONFIG, wedMorning);
  assert.equal(r.ok, true); assert.equal(r.bigGroup, true);
});
test('nome vazio e telefone curto dão erro', () => {
  const r = validate({ ...ok, name: '  ', phone: '1999' }, CONFIG, wedMorning);
  assert.ok(r.errors.name); assert.ok(r.errors.phone); assert.equal(r.ok, false);
});
test('waLink codifica o texto e volta igual', () => {
  const t = 'Mesa p/ 4 às 12:30 – sábado';
  const l = waLink('5500000000000', t);
  assert.ok(l.startsWith('https://wa.me/5500000000000?text='));
  assert.equal(decodeURIComponent(l.split('text=')[1]), t);
});
test('waLink sem número devolve null', () => {
  assert.equal(waLink('', 'oi'), null);
});
test('mensagem da reserva traz data curta, horário e pessoas', () => {
  const t = reservationText(ok, CONFIG);
  assert.match(t, /sáb\., 12\/12/); assert.match(t, /12:30/); assert.match(t, /4 pessoas/); assert.match(t, /Ana/);
});
test('mensagem do pedido traz itens, total e código', () => {
  const t = orderText({ code: 'BB-1A2B' }, [{ name: 'Suco natural 500 ml', qty: 3, subtotalCents: 3870 }], 3870, CONFIG);
  assert.match(t, /BB-1A2B/); assert.match(t, /3× Suco natural 500 ml/); assert.match(t.replace(/\s/g, ' '), /R\$ 38,70/);
});
test('hoje sem horários restantes explica no campo da data', () => {
  const now = new Date(2026, 11, 9, 14, 40); // quarta, último horário 14:30 já passou
  const r = validate({ ...ok, date: '2026-12-09', time: '' }, CONFIG, now);
  assert.match(r.errors.date, /Hoje não há mais horários/);
});
