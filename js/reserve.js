import { formatBRL } from './money.js';

const WD = ['dom.', 'seg.', 'ter.', 'qua.', 'qui.', 'sex.', 'sáb.'];
const DAY_NAMES = ['aos domingos', 'às segundas', 'às terças', 'às quartas', 'às quintas', 'às sextas', 'aos sábados'];
const LEAD_MIN = 30;

export function parseLocalDate(str) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str || '');
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return d.getMonth() === +m[2] - 1 ? d : null;
}

const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const toHHMM = n => String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const startOfDay = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());

export function slotsFor(dateStr, config, now) {
  const d = parseLocalDate(dateStr);
  if (!d || d < startOfDay(now)) return [];
  const earliest = sameDay(d, now) ? now.getHours() * 60 + now.getMinutes() + LEAD_MIN : 0;
  const out = [];
  for (const [open, close] of config.hours[d.getDay()] || []) {
    for (let t = toMin(open); t <= toMin(close) - 30; t += 30) if (t >= earliest) out.push(toHHMM(t));
  }
  return out;
}

export function validate(r, config, now) {
  const errors = {};
  const d = parseLocalDate(r.date);
  if (!d) errors.date = 'Escolha uma data.';
  else if (d < startOfDay(now)) errors.date = 'Essa data já passou.';
  else if (!(config.hours[d.getDay()] || []).length) errors.date = `Fechado ${DAY_NAMES[d.getDay()]}.`.replace(/^./, c => c.toUpperCase());
  else if (sameDay(d, now) && !slotsFor(r.date, config, now).length) errors.date = 'Hoje não há mais horários; escolha outro dia.';
  else if (!slotsFor(r.date, config, now).includes(r.time)) errors.time = 'Escolha um dos horários disponíveis.';
  const people = Number(r.people);
  if (!Number.isInteger(people) || people < 1) errors.people = 'Informe quantas pessoas.';
  if (!String(r.name || '').trim()) errors.name = 'Informe seu nome.';
  if (String(r.phone || '').replace(/\D/g, '').length < 10) errors.phone = 'Informe um telefone com DDD.';
  return { ok: Object.keys(errors).length === 0, errors, bigGroup: people > config.maxParty };
}

export const waLink = (number, text) => (number ? `https://wa.me/${number}?text=${encodeURIComponent(text)}` : null);

export function shortDate(str) {
  const d = parseLocalDate(str);
  return d ? `${WD[d.getDay()]}, ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}` : str;
}

export const reservationText = (r, config) =>
  `Olá, ${config.name}! Quero reservar uma mesa:\n` +
  `• ${shortDate(r.date)} às ${r.time}\n` +
  `• ${r.people} ${Number(r.people) === 1 ? 'pessoa' : 'pessoas'}\n` +
  `• Nome: ${String(r.name).trim()}\n` +
  `• Telefone: ${r.phone}`;

export const orderText = (order, lines, totalCents, config) =>
  `Olá, ${config.name}! Pedido antecipado ${order.code}:\n` +
  lines.map(l => `• ${l.qty}× ${l.name}`).join('\n') +
  `\nTotal: ${formatBRL(totalCents)}`;
