// Etapas do pedido antecipado (simulado).
export const STEPS = ['sacola', 'pagamento', 'pago', 'chegou', 'na-chapa', 'pronto'];

export const next = s => STEPS[Math.min(STEPS.indexOf(s) + 1, STEPS.length - 1)];

const LABELS = {
  sacola: 'Ir para o pagamento',
  pagamento: 'Pagar com Pix (simulado)',
  pago: 'Cheguei no restaurante'
};
export const nextLabel = s => LABELS[s] || '';

export const STATUS = {
  pago: 'Pago. Avise quando chegar e a cozinha começa.',
  chegou: 'Recebemos seu aviso. Separando sua mesa.',
  'na-chapa': 'Na chapa! Seu pedido está sendo preparado.',
  pronto: 'Pronto! Já está a caminho da sua mesa.'
};

const STATUS_PICKUP = {
  pago: 'Pago. Avise quando chegar e a cozinha começa.',
  chegou: 'Recebemos seu aviso. Seu pedido vai para a chapa.',
  'na-chapa': 'Na chapa! Seu pedido está sendo preparado.',
  pronto: 'Pronto! Retire no balcão com seu código.'
};
export const statusText = (step, mode) => (mode === 'retirar' ? STATUS_PICKUP : STATUS)[step] || '';

export function makeCode(seed) {
  let x = (Math.abs(Math.floor(seed)) * 2654435761 + 12345) % 1679616; // 36^4
  return 'BB-' + x.toString(36).toUpperCase().padStart(4, '0');
}
