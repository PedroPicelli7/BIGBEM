import { CONFIG } from './config.js';
import { formatBRL } from './money.js';
import * as Cart from './cart.js';
import { slotsFor, validate, waLink, reservationText, orderText, parseLocalDate } from './reserve.js';
import { next, nextLabel, makeCode, statusText } from './order.js';
import { art, heroChapa, stepArt } from './art.js';

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const WHATS = CONFIG.whatsapp || window.BIGBEM_WHATSAPP || '';
const D = CONFIG.dishes;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

let store = null;
try { store = window.localStorage; } catch { store = null; }
const memStore = { m: {}, getItem(k) { return this.m[k] ?? null; }, setItem(k, v) { this.m[k] = String(v); } };
const storage = store || memStore;

let cart = Cart.load(storage, D);
let cat = CONFIG.categories[0].id;
let order = { step: 'sacola', mode: 'mesa', code: '', timers: [] };

/* ---------- textos fixos vindos da configuração ---------- */
const DAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const hh = t => t.replace(':00', 'h').replace(':', 'h');
const fmtHours = list => list.length ? list.map(([a, b]) => `${hh(a)} às ${hh(b)}`).join(' · ') : 'Fechado';
const fmtHoursHTML = list => list.length ? list.map(([a, b]) => `<span class="nw">${hh(a)} às ${hh(b)}</span>`).join(' · ') : 'Fechado';
function renderInfo() {
  const now = new Date(), today = now.getDay(), h = CONFIG.hours[today];
  const mins = now.getHours() * 60 + now.getMinutes();
  const toMin = t => +t.slice(0, 2) * 60 + +t.slice(3);
  const openNow = h.some(([a, b]) => mins >= toMin(a) && mins < toMin(b));
  const el = $('#hoje');
  el.textContent = h.length ? (openNow ? `Aberto agora · hoje ${fmtHours(h)}` : `Fechado agora · hoje ${fmtHours(h)}`) : 'Fechado hoje · voltamos amanhã';
  el.classList.toggle('closed', !openNow);
  $('#semana').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d =>
    `<tr class="${d === today ? 'today' : ''} ${CONFIG.hours[d].length ? '' : 'off'}"><td>${DAYS[d]}</td><td>${fmtHoursHTML(CONFIG.hours[d])}</td></tr>`).join('');
  $('#endereco').textContent = CONFIG.address;
  $('#insta').textContent = CONFIG.instagram;
  $('#max-party').textContent = `Pelo botão Reservar, para até ${CONFIG.maxParty} pessoas`;
}

/* ---------- abertura e preparo ---------- */
$('#hero-pic').innerHTML = heroChapa();
const STEP_TXT = [
  ['Chapa no ponto', 'O ferro esquenta até chiar com uma gota de água.'],
  ['Carne selada', 'Selada dos dois lados, suculenta por dentro.'],
  ['Queijo gratinando', 'Molho da casa e muçarela derretendo por cima.'],
  ['Chega chiando', 'Na tábua, com fritas na cestinha, direto para a mesa.']
];
$('#steps').innerHTML = STEP_TXT.map(([t, d], i) => `<li class="step">${stepArt[i]}<span class="n">Passo ${i + 1}</span><b>${t}</b><span>${d}</span></li>`).join('');

/* ---------- cardápio ---------- */
function renderTabs() {
  $('#tabs').innerHTML = CONFIG.categories.map(c =>
    `<button class="tab" role="tab" type="button" data-cat="${c.id}" aria-selected="${c.id === cat}" tabindex="${c.id === cat ? 0 : -1}">${esc(c.label)}</button>`).join('');
}
const servesTxt = n => n === 1 ? 'serve 1' : `serve ${n}`;
function renderDishes(animate) {
  $('#pratos').innerHTML = D.filter(d => d.cat === cat).map(d => `
    <article class="prato" data-id="${d.id}">
      <div class="pic">${art(d.art)}</div>
      <div class="body">
        <h3>${esc(d.name)}</h3>
        <p>${esc(d.desc)}</p>
        <div class="meta">
          <span class="serves"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2" fill="currentColor"/><circle cx="16.5" cy="9" r="2.6" fill="currentColor" opacity=".7"/><path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" fill="currentColor"/><path d="M14 19c.2-2.4 1.6-4.2 3.8-4.2 2.3 0 3.2 1.8 3.2 4.2" fill="currentColor" opacity=".7"/></svg>${servesTxt(d.serves)}</span>
          <span class="price-wrap"><span class="price">${formatBRL(d.priceCents)}</span>
          <button class="add" type="button" data-add="${d.id}" aria-label="Adicionar ${esc(d.name)}">+</button></span>
        </div>
      </div>
      ${d.tag ? `<span class="tag">${esc(d.tag)}</span>` : ''}
      ${cart[d.id] ? `<span class="qty" aria-label="${cart[d.id]} na sacola">${cart[d.id]}</span>` : ''}
    </article>`).join('');
  if (animate) document.dispatchEvent(new CustomEvent('bb:dishes'));
}
$('#tabs').addEventListener('click', e => {
  const b = e.target.closest('[data-cat]'); if (!b) return;
  cat = b.dataset.cat; renderTabs(); renderDishes(true);
  $('#tabs [aria-selected=true]').focus({ preventScroll: true });
});
$('#tabs').addEventListener('keydown', e => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  const ids = CONFIG.categories.map(c => c.id), i = ids.indexOf(cat);
  cat = ids[(i + (e.key === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length];
  renderTabs(); renderDishes(true); $('#tabs [aria-selected=true]').focus();
});
$('#pratos').addEventListener('click', e => {
  const b = e.target.closest('[data-add]'); if (!b) return;
  const id = b.dataset.add, rect = b.getBoundingClientRect(), hadFocus = document.activeElement === b;
  setCart(Cart.add(cart, id));
  const nb = document.querySelector(`#pratos [data-add="${id}"]`);
  if (nb && hadFocus) nb.focus({ preventScroll: true });
  document.dispatchEvent(new CustomEvent('bb:added', { detail: { rect } }));
});

/* ---------- sacola e barra ---------- */
function setCart(c) {
  cart = c; Cart.save(storage, cart);
  renderBar(); renderDishes(false);
  if ($('#sacola').open && order.step === 'sacola') renderSacola();
}
function renderBar() {
  const n = Cart.count(cart);
  $('#bar-count').textContent = String(n);
  $('#bar-total').textContent = formatBRL(Cart.totalCents(cart, D));
  $('#bar').classList.toggle('empty', n === 0);
  $('#bar-sacola').setAttribute('aria-label', `Abrir sacola: ${n} ${n === 1 ? 'item' : 'itens'}, ${formatBRL(Cart.totalCents(cart, D))}`);
}

function fakeQR(seed) {
  let s = seed * 9301 + 49297, cells = '';
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < 25; y++) for (let x = 0; x < 25; x++) {
    const finder = (x < 7 && y < 7) || (x > 17 && y < 7) || (x < 7 && y > 17);
    if (!finder && rnd() > .5) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
  }
  const fp = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
  return `<svg viewBox="0 0 25 25" shape-rendering="crispEdges" aria-label="QR Code ilustrativo"><g fill="#141110">${cells}${fp(0, 0)}${fp(18, 0)}${fp(0, 18)}</g></svg>`;
}

function trackHTML() {
  const flow = ['pago', 'chegou', 'na-chapa', 'pronto'];
  const label = { pago: 'Pago', chegou: 'Você chegou', 'na-chapa': 'Na chapa', pronto: 'Pronto' };
  const at = flow.indexOf(order.step);
  return `<ol class="track">${flow.map((s, i) => `<li class="${i < at ? 'done' : i === at ? 'now' : ''}">${label[s]}</li>`).join('')}</ol>`;
}

function renderSacola() {
  const body = $('#sacola-body'), L = Cart.lines(cart, D), total = Cart.totalCents(cart, D);
  const title = $('#sacola-t');
  if (order.step === 'sacola') {
    title.textContent = 'Sua sacola';
    if (!L.length) {
      body.innerHTML = `<p class="empty-bag">Sua sacola está vazia.<br>Que tal começar por uma chapa?</p><a class="btn btn-brasa btn-full" href="#cardapio" data-close>Ver cardápio</a>`;
      return;
    }
    body.innerHTML = L.map(l => `<div class="line"><div><b>${esc(l.name)}</b><div class="ctl"><button type="button" data-minus="${l.id}" aria-label="Remover um ${esc(l.name)}">−</button><span>${l.qty}</span><button type="button" data-plus="${l.id}" aria-label="Adicionar mais um ${esc(l.name)}">+</button></div></div><span class="sub">${formatBRL(l.subtotalCents)}</span></div>`).join('') +
      `<div class="seg" role="radiogroup" aria-label="Como você vai comer">
        <label><input type="radio" name="modo" value="mesa" ${order.mode === 'mesa' ? 'checked' : ''}><span>Vou comer aí</span></label>
        <label><input type="radio" name="modo" value="retirar" ${order.mode === 'retirar' ? 'checked' : ''}><span>Vou retirar</span></label></div>
       <div class="total"><span>Total</span><b>${formatBRL(total)}</b></div>
       <button class="btn btn-brasa btn-full" type="button" data-step-next>${nextLabel('sacola')}</button>`;
  } else if (order.step === 'pagamento') {
    title.textContent = 'Pagamento';
    body.innerHTML = `<div class="pix">${fakeQR(total)}<p>Escaneie com o app do seu banco<br>ou toque em pagar.</p></div>
      <div class="total"><span>Total</span><b>${formatBRL(total)}</b></div>
      <p class="sim">Pagamento simulado – nenhum valor é cobrado. Esta é uma demonstração.</p>
      <div class="btn-row"><button class="btn btn-brasa btn-full" type="button" data-step-next>${nextLabel('pagamento')}</button>
      <button class="btn btn-full" type="button" data-step-back style="background:#EDE2D1">Voltar à sacola</button></div>`;
  } else {
    title.textContent = 'Seu pedido';
    const s = order.step;
    const help = order.mode === 'retirar'
      ? (s === 'pago' ? 'Ao chegar no balcão, toque em “Cheguei” e mostre o código.' : 'Mostre este código no balcão.')
      : 'Mostre este código ao garçom.';
    body.innerHTML = `<p class="code" aria-label="Código do pedido ${order.code}">${order.code}</p><p style="text-align:center;color:var(--mute)">${help}</p>
      ${trackHTML()}
      <p class="status" role="status">${esc(statusText(s, order.mode))}</p>
      ${s === 'pago' ? `<button class="btn btn-brasa btn-full" type="button" data-step-next style="margin-top:16px">${nextLabel('pago')}</button>` : ''}
      <button class="btn btn-dark btn-full" type="button" data-new-order style="margin-top:${s === 'pago' ? 10 : 16}px">${Cart.count(cart) ? `Fazer outro pedido (${Cart.count(cart)} na sacola)` : 'Fazer outro pedido'}</button>
      ${WHATS ? `<a class="btn btn-full" style="margin-top:10px;background:#EDE2D1;color:var(--ink)" target="_blank" rel="noopener" href="${esc(waLink(WHATS, orderText(order, Cart.lines(order.items, D), Cart.totalCents(order.items, D), CONFIG)))}">Enviar pedido pelo WhatsApp</a>` : ''}
      <p class="sim">Demonstração: os status avançam sozinhos para mostrar como seria.</p>`;
  }
}

function advance() {
  const s = order.step;
  if (s === 'pagamento') {
    order.code = makeCode(Date.now() % 100000);
    order.items = { ...cart };
    order.step = 'pago';
    setCart({});
  } else if (s === 'pago') {
    order.step = 'chegou';
    order.timers.push(setTimeout(() => { order.step = 'na-chapa'; renderSacola(); }, 3000));
    order.timers.push(setTimeout(() => { order.step = 'pronto'; renderSacola(); }, 13000));
  } else order.step = next(s);
  renderSacola();
  $('#sacola .sheet-in').scrollTop = 0;
}
$('#sacola').addEventListener('click', e => {
  const t = e.target;
  if (t.closest('[data-step-next]')) return advance();
  if (t.closest('[data-step-back]')) { order.step = 'sacola'; return renderSacola(); }
  if (t.closest('[data-new-order]')) { order.timers.forEach(clearTimeout); order = { step: 'sacola', mode: 'mesa', code: '', timers: [] }; return renderSacola(); }
  const m = t.closest('[data-minus]'), p = t.closest('[data-plus]');
  if (!m && !p) return;
  const id = (m || p).dataset[m ? 'minus' : 'plus'];
  setCart(m ? Cart.remove(cart, id) : Cart.add(cart, id));
  const back = $(`#sacola [data-${m ? 'minus' : 'plus'}="${id}"]`) || $(`#sacola [data-plus="${id}"]`) || $('#sacola [data-step-next]') || $('#sacola [data-close]');
  back?.focus({ preventScroll: true });
});
$('#sacola').addEventListener('change', e => { if (e.target.name === 'modo') order.mode = e.target.value; });

/* ---------- abrir e fechar folhas ---------- */
let opener = null;
function openSheet(d) {
  opener = document.activeElement;
  if (d.id === 'sacola') renderSacola();
  if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
  document.dispatchEvent(new CustomEvent('bb:sheet', { detail: d }));
}
function closeSheet(d) { d.close ? d.close() : d.removeAttribute('open'); }
document.querySelectorAll('dialog').forEach(d => {
  d.addEventListener('click', e => {
    if (e.target === d || e.target.closest('[data-close]')) closeSheet(d);
  });
  d.addEventListener('close', () => { if (opener && opener.focus) opener.focus({ preventScroll: true }); });
});
$('#bar-sacola').addEventListener('click', () => openSheet($('#sacola')));
$('#como-sacola').addEventListener('click', () => {
  if (Cart.count(cart)) openSheet($('#sacola'));
  else $('#cardapio').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
});
document.querySelectorAll('[data-open-reserva]').forEach(b => b.addEventListener('click', () => { resetReserva(); openSheet($('#reserva')); }));

/* ---------- reserva ---------- */
const pad = n => String(n).padStart(2, '0');
const localISO = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function resetReserva() {
  $('#r-form').hidden = false; $('#r-done').hidden = true;
  const now = new Date();
  $('#r-date').min = localISO(now);
  const max = new Date(now); max.setDate(max.getDate() + 60); $('#r-date').max = localISO(max);
  if (!$('#r-date').value) {
    // primeiro dia com horário disponível
    const d = new Date(now);
    for (let i = 0; i < 8; i++) { if (slotsFor(localISO(d), CONFIG, now).length) break; d.setDate(d.getDate() + 1); }
    $('#r-date').value = localISO(d);
  }
  fillTimes(); showErrors({});
}
function fillTimes() {
  const now = new Date(), v = $('#r-date').value, slots = slotsFor(v, CONFIG, now), cur = $('#r-time').value;
  const r = validate({ date: v, time: slots[0] || '', people: 1, name: 'x', phone: '0000000000' }, CONFIG, now);
  $('#e-date').textContent = r.errors.date || '';
  $('#r-time').innerHTML = slots.length
    ? slots.map(s => `<option value="${s}" ${s === cur ? 'selected' : ''}>${s}</option>`).join('')
    : '<option value="">Sem horários</option>';
}
$('#r-date').addEventListener('change', fillTimes);
$('#r-date').addEventListener('input', fillTimes);
$('#r-people').addEventListener('input', () => { $('#big-group').hidden = !(+$('#r-people').value > CONFIG.maxParty); });
$('#reserva').addEventListener('click', e => {
  const b = e.target.closest('[data-people]'); if (!b) return;
  const inp = $('#r-people'); inp.value = Math.max(1, Math.min(60, (+inp.value || 0) + +b.dataset.people));
  inp.dispatchEvent(new Event('input'));
});
function showErrors(errors) {
  for (const f of ['date', 'time', 'people', 'name', 'phone']) {
    $('#e-' + f).textContent = errors[f] || '';
    $('#r-' + f).setAttribute('aria-invalid', errors[f] ? 'true' : 'false');
  }
}
$('#r-form').addEventListener('submit', e => {
  e.preventDefault();
  const r = { date: $('#r-date').value, time: $('#r-time').value, people: +$('#r-people').value, name: $('#r-name').value, phone: $('#r-phone').value };
  const v = validate(r, CONFIG, new Date());
  showErrors(v.errors);
  if (!v.ok) { const f = ['date', 'time', 'people', 'name', 'phone'].find(k => v.errors[k]); $('#r-' + f).focus(); return; }
  const text = reservationText(r, CONFIG), link = waLink(WHATS, text);
  const d = parseLocalDate(r.date);
  $('#r-form').hidden = true;
  const done = $('#r-done'); done.hidden = false;
  done.innerHTML = `<div class="ok-ico" aria-hidden="true">✓</div>
    <h3 style="font-size:26px;text-transform:uppercase">Reserva pronta para enviar</h3>
    <p style="color:var(--mute);margin-top:6px">${DAYS[d.getDay()]}, ${pad(d.getDate())}/${pad(d.getMonth() + 1)} às ${r.time} · ${r.people} ${r.people === 1 ? 'pessoa' : 'pessoas'}</p>
    ${v.bigGroup ? '<p class="hint">Grupo grande: o restaurante vai confirmar a disponibilidade pelo WhatsApp.</p>' : ''}
    <div class="msg" id="r-msg"></div>
    <div class="btn-row">
      ${link ? `<a class="btn btn-brasa btn-full" target="_blank" rel="noopener" href="${esc(link)}">Enviar pelo WhatsApp</a>` : ''}
      <button class="btn ${link ? 'btn-dark' : 'btn-brasa'} btn-full" type="button" id="r-copy">Copiar mensagem</button>
      <button class="btn btn-full" type="button" data-close style="background:#EDE2D1">Fechar</button>
    </div>
    ${link ? '' : '<p class="sim">Demonstração: o WhatsApp do restaurante será ligado aqui.</p>'}`;
  $('#r-msg').textContent = text;
  $('#r-copy').addEventListener('click', async ev => {
    try { await navigator.clipboard.writeText(text); ev.target.textContent = 'Copiado!'; }
    catch { ev.target.textContent = 'Selecione o texto acima e copie'; }
  });
});

/* ---------- início ---------- */
renderInfo(); renderTabs(); renderDishes(false); renderBar();
document.documentElement.classList.add('ready');
import('./motion.js').then(m => m.start({ reduce })).catch(() => {});
