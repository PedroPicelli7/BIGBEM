// Sacola: objeto { idDoPrato: quantidade }. Funções puras.
const KEY = 'bigbem.cart.v1';

export const add = (cart, id) => ({ ...cart, [id]: (cart[id] || 0) + 1 });

export const remove = (cart, id) => {
  const next = { ...cart };
  if ((next[id] || 0) <= 1) delete next[id];
  else next[id] -= 1;
  return next;
};

export const count = cart => Object.values(cart).reduce((a, q) => a + q, 0);

export const lines = (cart, dishes) =>
  dishes.filter(d => cart[d.id] > 0).map(d => ({
    id: d.id, name: d.name, qty: cart[d.id], unitCents: d.priceCents, subtotalCents: d.priceCents * cart[d.id]
  }));

export const totalCents = (cart, dishes) => lines(cart, dishes).reduce((a, l) => a + l.subtotalCents, 0);

export function load(storage, dishes) {
  try {
    const raw = JSON.parse(storage.getItem(KEY) || '{}');
    const ids = new Set(dishes.map(d => d.id));
    const out = {};
    for (const [id, q] of Object.entries(raw || {})) {
      if (ids.has(id) && Number.isInteger(q) && q > 0) out[id] = q;
    }
    return out;
  } catch { return {}; }
}

export function save(storage, cart) {
  try { storage.setItem(KEY, JSON.stringify(cart)); } catch { /* armazenamento indisponível: segue só na memória */ }
}
