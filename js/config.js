// Tudo o que muda de um restaurante para outro fica aqui.
// whatsapp: preencha com DDI+DDD+número (ex.: '5519900000000') antes de enviar a proposta.
export const CONFIG = {
  name: 'Big Bem',
  fullName: 'Big Bem Restaurante',
  city: 'Americana · SP',
  address: 'Endereço de exemplo, Americana · SP',
  whatsapp: '',
  instagram: '@bigbemrestaurante',
  // 0 = domingo … 6 = sábado. Segunda fechado.
  hours: {
    0: [['11:00', '15:30']],
    1: [],
    2: [['11:00', '15:00']],
    3: [['11:00', '15:00']],
    4: [['11:00', '15:00']],
    5: [['11:00', '15:00'], ['18:30', '23:00']],
    6: [['11:00', '15:30'], ['18:30', '23:00']]
  },
  maxParty: 20,
  categories: [
    { id: 'chapas', label: 'Chapas na tábua' },
    { id: 'porcoes', label: 'Porções' },
    { id: 'executivos', label: 'Executivos' },
    { id: 'bebidas', label: 'Bebidas' }
  ],
  dishes: [
    { id: 'parmegiana', cat: 'chapas', name: 'Filé à parmegiana na chapa', desc: 'Filé empanado, molho de tomate da casa e muçarela gratinada, chegando chiando na tábua. Acompanha arroz e fritas.', serves: 2, priceCents: 10990, art: 'chapa-parmegiana', tag: 'Mais pedido' },
    { id: 'picanha', cat: 'chapas', name: 'Picanha na chapa', desc: 'Picanha fatiada no ponto que você pedir, alho dourado, farofa, vinagrete, arroz e fritas.', serves: 2, priceCents: 13990, art: 'chapa-picanha' },
    { id: 'fraldinha', cat: 'chapas', name: 'Fraldinha acebolada', desc: 'Fraldinha macia com cebola na manteiga, servida na chapa de ferro com arroz e fritas.', serves: 2, priceCents: 9890, art: 'chapa-fraldinha' },
    { id: 'familia', cat: 'chapas', name: 'Chapa família', desc: 'Picanha, frango e linguiça na mesma tábua, com arroz, feijão tropeiro, fritas e vinagrete.', serves: 4, priceCents: 21990, art: 'chapa-picanha', tag: 'Para dividir' },
    { id: 'fritas', cat: 'porcoes', name: 'Fritas com cheddar e bacon', desc: 'Batata crocante na cestinha, cheddar cremoso e bacon em cubos.', serves: 3, priceCents: 4490, art: 'porcao-fritas' },
    { id: 'calabresa', cat: 'porcoes', name: 'Calabresa acebolada', desc: 'Calabresa fatiada na chapa com cebola e pão francês.', serves: 3, priceCents: 3990, art: 'porcao-calabresa' },
    { id: 'frango', cat: 'porcoes', name: 'Frango a passarinho', desc: 'Frango temperado no alho, frito na hora, com limão.', serves: 3, priceCents: 4990, art: 'porcao-calabresa' },
    { id: 'contrafile', cat: 'executivos', name: 'Contra-filé executivo', desc: 'Contra-filé grelhado, arroz, feijão, fritas e salada.', serves: 1, priceCents: 3990, art: 'prato-executivo' },
    { id: 'parmegiana-exec', cat: 'executivos', name: 'Parmegiana executivo', desc: 'A parmegiana da casa em porção individual, com arroz e fritas.', serves: 1, priceCents: 4490, art: 'chapa-parmegiana' },
    { id: 'frango-exec', cat: 'executivos', name: 'Frango grelhado executivo', desc: 'Peito de frango grelhado, arroz, feijão, legumes e salada.', serves: 1, priceCents: 3490, art: 'prato-executivo' },
    { id: 'refri', cat: 'bebidas', name: 'Refrigerante lata', desc: '350 ml, vários sabores.', serves: 1, priceCents: 750, art: 'bebida-lata' },
    { id: 'suco', cat: 'bebidas', name: 'Suco natural 500 ml', desc: 'Laranja, limão, abacaxi com hortelã ou maracujá.', serves: 1, priceCents: 1290, art: 'bebida-suco' },
    { id: 'jarra', cat: 'bebidas', name: 'Jarra de suco 1,5 L', desc: 'Para a mesa toda. Mesmos sabores.', serves: 4, priceCents: 3490, art: 'bebida-suco' }
  ]
};
