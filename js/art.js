// Ilustrações em SVG inline, todas no mesmo traço: tábua de madeira, chapa de ferro,
// comida em formas simples com luz vinda do alto à esquerda.
// art(id) devolve um <svg> 400x300. heroChapa() devolve a peça grande da abertura.

let uid = 0;
const id = p => `${p}${++uid}`;

const grad = (gid, stops, x2 = 0, y2 = 1) =>
  `<linearGradient id="${gid}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;

function board(x = 30, y = 70, w = 340, h = 200) {
  const g = id('wood');
  let grain = '';
  for (let i = 0; i < 9; i++) {
    const yy = y + 18 + i * (h - 30) / 9;
    grain += `<path d="M${x + 14} ${yy} C ${x + w * .3} ${yy - 6}, ${x + w * .6} ${yy + 7}, ${x + w - 14} ${yy - 2}" stroke="#4A2C17" stroke-opacity=".35" stroke-width="${i % 3 ? 1 : 2}" fill="none"/>`;
  }
  return `<defs>${grad(g, [[0, '#9C6A3F'], [1, '#6B4226']])}</defs>
  <ellipse cx="${x + w / 2}" cy="${y + h + 10}" rx="${w * .52}" ry="14" fill="#000" opacity=".28"/>
  <rect x="${x}" y="${y + 10}" width="${w}" height="${h}" rx="22" fill="#4A2C17"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="url(#${g})"/>
  ${grain}
  <rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="10" rx="5" fill="#fff" opacity=".12"/>`;
}

function plate(x = 70, y = 92, w = 210, h = 150) {
  const g = id('iron');
  return `<defs>${grad(g, [[0, '#3A3632'], [1, '#141110']])}</defs>
  <rect x="${x}" y="${y + 6}" width="${w}" height="${h}" rx="16" fill="#0B0908"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="url(#${g})"/>
  <rect x="${x + 9}" y="${y + 9}" width="${w - 18}" height="${h - 18}" rx="10" fill="#1E1B18" stroke="#4B4540" stroke-width="1.5"/>
  <path d="M${x + 14} ${y + 14} h${w * .55}" stroke="#fff" stroke-opacity=".18" stroke-width="2" stroke-linecap="round"/>`;
}

const steak = (x, y, s = 1, c1 = '#7A3B1C', c2 = '#4E2210') => {
  const g = id('meat');
  return `<defs>${grad(g, [[0, c1], [1, c2]])}</defs>
  <path transform="translate(${x} ${y}) scale(${s})" d="M0 26 C 4 4, 40 -4, 70 6 C 96 14, 104 40, 88 58 C 70 78, 22 76, 6 60 C -4 50, -4 36, 0 26 Z" fill="url(#${g})"/>
  <path transform="translate(${x} ${y}) scale(${s})" d="M14 22 C 30 12, 58 12, 76 20" stroke="#B5653A" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round"/>`;
};

const cheese = (x, y, s = 1, cls = '') =>
  `<g class="${cls}" transform="translate(${x} ${y}) scale(${s})">
    <path d="M6 22 C 14 4, 52 0, 78 10 C 94 18, 92 40, 80 46 C 76 58, 70 60, 68 50 C 56 54, 40 56, 30 52 C 26 62, 18 64, 18 52 C 6 48, 0 36, 6 22 Z" fill="#F2D27A"/>
    <path d="M14 22 C 26 10, 52 8, 70 14" stroke="#FFF1C2" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>
    <circle cx="36" cy="30" r="4" fill="#D9A441" opacity=".7"/><circle cx="58" cy="34" r="3" fill="#C98A2E" opacity=".6"/>
    <path d="M10 40 C 20 44, 30 46, 44 44" stroke="#C8321E" stroke-width="5" fill="none" opacity=".65" stroke-linecap="round"/>
    <g fill="#3E6B2E"><circle cx="30" cy="22" r="1.6"/><circle cx="50" cy="20" r="1.4"/><circle cx="62" cy="28" r="1.6"/><circle cx="42" cy="36" r="1.3"/></g>
  </g>`;

function fries(x, y, s = 1) {
  const g = id('brass');
  let f = '';
  const pal = ['#F6C453', '#EDB43A', '#F9D46E'];
  for (let i = 0; i < 11; i++) {
    const fx = 8 + i * 8, h = 46 + ((i * 37) % 22), r = -14 + ((i * 53) % 28);
    f += `<rect x="${fx}" y="${-h + 26}" width="9" height="${h}" rx="2" fill="${pal[i % 3]}" transform="rotate(${r} ${fx + 4} 26)"/>`;
  }
  return `<g transform="translate(${x} ${y}) scale(${s})"><defs>${grad(g, [[0, '#E0B867'], [1, '#8C6A32']])}</defs>
    ${f}
    <path d="M0 22 L104 22 L94 70 L10 70 Z" fill="url(#${g})"/>
    <path d="M0 22 L104 22" stroke="#F4DE9C" stroke-width="3"/>
    ${[22, 40, 58, 76].map(v => `<path d="M${v} 24 L${v - 4 + (v - 50) * .1} 68" stroke="#6E5023" stroke-width="1.5" opacity=".6"/>`).join('')}
    <path d="M6 44 H98" stroke="#6E5023" stroke-width="1.5" opacity=".5"/></g>`;
}

const knife = (x, y, r = -18) =>
  `<g transform="translate(${x} ${y}) rotate(${r})">
    <path d="M0 0 L112 -6 C 124 -6, 128 4, 112 8 L0 8 Z" fill="#D8DCDF"/><path d="M0 0 L112 -6" stroke="#fff" stroke-width="2"/>
    <rect x="-70" y="-4" width="74" height="16" rx="6" fill="#A61E14"/><rect x="-66" y="-2" width="66" height="4" rx="2" fill="#E0483A" opacity=".6"/>
    <circle cx="-52" cy="4" r="2.2" fill="#E9E2D6"/><circle cx="-30" cy="4" r="2.2" fill="#E9E2D6"/><circle cx="-10" cy="4" r="2.2" fill="#E9E2D6"/></g>`;

const rice = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="40" cy="36" rx="44" ry="14" fill="#000" opacity=".25"/>
    <path d="M0 18 H80 C 78 40, 60 46, 40 46 C 20 46, 2 40, 0 18 Z" fill="#E9E2D6"/><ellipse cx="40" cy="18" rx="40" ry="10" fill="#F7F3EA"/>
    <path d="M10 14 C 24 4, 56 4, 70 14 C 56 20, 24 20, 10 14 Z" fill="#fff"/>
    ${[18, 28, 38, 48, 58, 26, 46].map((v, i) => `<ellipse cx="${v}" cy="${10 + (i % 3) * 3}" rx="3" ry="1.4" fill="#EDE6D8"/>`).join('')}</g>`;

function picanhaSlices(x, y, s = 1) {
  let out = '';
  for (let i = 0; i < 5; i++) {
    out += `<g transform="translate(${i * 26} ${i % 2 * 4}) rotate(${-8 + i * 4} 20 30)">
      <path d="M0 8 C 10 0, 34 0, 42 8 L40 56 C 30 62, 12 62, 2 56 Z" fill="#8E3A22"/>
      <path d="M6 16 C 14 12, 28 12, 36 16 L34 48 C 26 52, 14 52, 8 48 Z" fill="#C45A44"/>
      <path d="M12 24 C 18 22, 26 22, 30 24 L29 40 C 23 42, 17 42, 13 40 Z" fill="#D9786A"/>
      <path d="M0 8 C 10 0, 34 0, 42 8 L42 14 C 32 8, 10 8, 0 14 Z" fill="#F1E2C4"/></g>`;
  }
  return `<g transform="translate(${x} ${y}) scale(${s})">${out}</g>`;
}

const onions = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke-linecap="round">
    ${[[0, 0], [26, 8], [50, -4], [70, 10], [14, 18]].map(([a, b]) => `<path d="M${a} ${b + 10} C ${a + 6} ${b}, ${a + 20} ${b}, ${a + 26} ${b + 10}" stroke="#F3E7C9" stroke-width="5"/><path d="M${a + 2} ${b + 10} C ${a + 8} ${b + 2}, ${a + 18} ${b + 2}, ${a + 24} ${b + 10}" stroke="#C9A56A" stroke-width="2" opacity=".6"/>`).join('')}</g>`;

const calabresa = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${[[0, 0], [30, 6], [60, -2], [14, 28], [44, 30], [74, 26], [30, 54], [60, 52]].map(([a, b]) =>
    `<ellipse cx="${a + 14}" cy="${b + 16}" rx="16" ry="12" fill="#6E1E14"/><ellipse cx="${a + 14}" cy="${b + 13}" rx="15" ry="11" fill="#B23A28"/>
     <circle cx="${a + 9}" cy="${b + 11}" r="2" fill="#F2D6C4"/><circle cx="${a + 18}" cy="${b + 15}" r="1.8" fill="#F2D6C4"/><circle cx="${a + 13}" cy="${b + 17}" r="1.4" fill="#F2D6C4"/>`).join('')}</g>`;

const can = () =>
  `<ellipse cx="200" cy="262" rx="70" ry="12" fill="#000" opacity=".25"/>
   <rect x="150" y="70" width="100" height="190" rx="14" fill="#A61E14"/><rect x="150" y="70" width="34" height="190" rx="14" fill="#C8321E"/>
   <rect x="156" y="62" width="88" height="20" rx="8" fill="#C9CDD1"/><ellipse cx="200" cy="64" rx="44" ry="7" fill="#E4E7E9"/>
   <rect x="168" y="138" width="64" height="44" rx="6" fill="#F4EBDD"/><path d="M176 160 h48" stroke="#A61E14" stroke-width="6" stroke-linecap="round"/>
   <rect x="164" y="80" width="8" height="170" rx="4" fill="#fff" opacity=".25"/>`;

const juice = () => {
  const g = id('juice');
  return `<defs>${grad(g, [[0, '#FFB84D'], [1, '#F08A1C']])}</defs>
   <ellipse cx="200" cy="262" rx="60" ry="10" fill="#000" opacity=".25"/>
   <path d="M150 60 L250 60 L238 256 L162 256 Z" fill="#F7F3EA" opacity=".35"/>
   <path d="M156 96 L244 96 L236 250 L164 250 Z" fill="url(#${g})"/>
   <path d="M150 60 L250 60" stroke="#fff" stroke-width="3" opacity=".7"/>
   <rect x="170" y="70" width="8" height="176" rx="4" fill="#fff" opacity=".35"/>
   <path d="M226 30 L206 200" stroke="#2C2A28" stroke-width="7" stroke-linecap="round"/>
   <circle cx="250" cy="64" r="26" fill="#F6C453"/><circle cx="250" cy="64" r="20" fill="#FBE19A"/>
   <path d="M250 44 V84 M230 64 H270 M236 50 L264 78 M264 50 L236 78" stroke="#F6C453" stroke-width="2"/>`;
};

const SCENES = {
  'chapa-parmegiana': () => board() + plate() + steak(92, 120, 1.05) + cheese(92, 116, 1.05) + steak(176, 150, .9) + cheese(176, 146, .9) + fries(250, 168, .95) + knife(70, 268, -6),
  'chapa-picanha': () => board() + plate() + picanhaSlices(92, 126, 1.05) + fries(250, 168, .95) + knife(70, 268, -6),
  'chapa-fraldinha': () => board() + plate() + steak(96, 118, 1.15, '#6A3016', '#3E1A0B') + onions(104, 126, 1.2) + fries(250, 168, .95),
  'prato-executivo': () => `<ellipse cx="200" cy="262" rx="150" ry="18" fill="#000" opacity=".25"/><ellipse cx="200" cy="170" rx="160" ry="92" fill="#F7F3EA"/><ellipse cx="200" cy="168" rx="130" ry="72" fill="#fff" stroke="#E7DFD2" stroke-width="3"/>` + rice(90, 120, 1) + steak(190, 120, 1) + `<path d="M110 196 C 130 186, 160 190, 170 204 C 150 214, 124 212, 110 196 Z" fill="#4E2A14"/><g fill="#6BA34A"><ellipse cx="270" cy="200" rx="22" ry="10"/><ellipse cx="292" cy="186" rx="16" ry="8"/></g><g fill="#D23A2A"><circle cx="252" cy="190" r="8"/></g>`,
  'porcao-fritas': () => board(50, 80, 300, 180) + fries(132, 150, 1.4) + `<path d="M140 190 C 170 170, 230 172, 262 190" stroke="#F0B23A" stroke-width="16" fill="none" stroke-linecap="round" opacity=".9"/>` + `<g fill="#9A3A1E">${[150, 178, 206, 234, 254].map((x, i) => `<rect x="${x}" y="${170 + (i % 2) * 8}" width="11" height="9" rx="2"/>`).join('')}</g>`,
  'porcao-calabresa': () => board(50, 80, 300, 180) + plate(92, 100, 216, 140) + calabresa(120, 116, 1.25) + onions(150, 150, 1),
  'bebida-lata': can,
  'bebida-suco': juice,
  salada: () => `<ellipse cx="200" cy="262" rx="140" ry="16" fill="#000" opacity=".25"/>
    <path d="M70 150 Q200 330 330 150 Z" fill="#F7F3EA"/><ellipse cx="200" cy="150" rx="130" ry="34" fill="#EFE6D6"/>
    <g fill="#5E9B3C">${[[120, 140, 34, 18, -20], [170, 128, 38, 20, 10], [230, 132, 36, 18, -10], [280, 146, 28, 15, 25], [150, 156, 30, 14, 30], [250, 158, 32, 14, -25]].map(([x, y, rx, ry, r]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${x} ${y})"/>`).join('')}</g>
    <g fill="#83BE4F">${[[140, 132, 22, 10, 15], [205, 140, 26, 11, -15], [262, 136, 20, 9, 20]].map(([x, y, rx, ry, r]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${x} ${y})"/>`).join('')}</g>
    <g fill="#D23A2A">${[[160, 126], [222, 124], [276, 132], [190, 150]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13"/>`).join('')}</g>
    <g fill="#F4E9C8">${[[130, 150], [246, 148]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="13" ry="10"/><ellipse cx="${x}" cy="${y}" rx="6" ry="5" fill="#F2C94C"/>`).join('')}</g>
    <g fill="none" stroke="#B98BC4" stroke-width="4">${[[205, 120], [258, 152]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="14" ry="7"/>`).join('')}</g>`
};
export const SCENE_IDS = Object.keys(SCENES);

export function art(name) {
  const scene = SCENES[name] || SCENES['chapa-parmegiana'];
  return `<svg viewBox="20 40 360 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${scene()}</svg>`;
}

// Peça grande da abertura: mesma chapa, com vapor, brilho e queijo animáveis.
export function heroChapa() {
  const shine = id('shine'), clip = id('clip');
  return `<svg viewBox="0 0 400 330" class="hero-art" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="${shine}" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <clipPath id="${clip}"><rect x="70" y="122" width="210" height="150" rx="16"/></clipPath>
    </defs>
    <g class="board">${board(30, 100, 340, 200)}${plate(70, 122, 210, 150)}
      ${steak(92, 150, 1.05)}<g id="cheese" class="cheese">${cheese(92, 146, 1.05)}</g>
      ${steak(176, 180, .9)}${cheese(176, 176, .9, 'cheese')}
      <g clip-path="url(#${clip})"><rect id="shine" class="shine" x="-40" y="110" width="70" height="180" fill="url(#${shine})" transform="skewX(-20)"/></g>
      ${fries(250, 198, .95)}${knife(70, 298, -6)}
    </g>
    <g id="steam" class="steam" fill="none" stroke="#F4EBDD" stroke-linecap="round" stroke-width="5" opacity=".55">
      <path d="M130 130 C 120 110, 142 96, 130 72 C 120 52, 136 40, 130 22"/>
      <path d="M180 128 C 170 104, 194 92, 182 66 C 172 46, 190 34, 182 14"/>
      <path d="M230 132 C 220 112, 240 100, 230 78 C 222 60, 236 48, 230 30"/>
    </g>
  </svg>`;
}

// Mini-ilustrações dos passos do preparo (viewBox 0 0 120 90).
export const stepArt = [
  // chapa no fogo
  `<svg viewBox="0 0 120 90" aria-hidden="true"><rect x="18" y="36" width="84" height="22" rx="6" fill="#1E1B18" stroke="#4B4540"/><g class="flame">${[30, 48, 66, 84].map(x => `<path d="M${x} 82 C ${x - 8} 72, ${x - 2} 66, ${x} 60 C ${x + 2} 66, ${x + 8} 72, ${x} 82 Z" fill="#F08A1C"/><path d="M${x} 82 C ${x - 4} 76, ${x - 1} 72, ${x} 68 C ${x + 1} 72, ${x + 4} 76, ${x} 82 Z" fill="#FBE19A"/>`).join('')}</g><path d="M26 40 h50" stroke="#fff" stroke-opacity=".2" stroke-width="2"/></svg>`,
  // carne selando
  `<svg viewBox="0 0 120 90" aria-hidden="true"><rect x="14" y="46" width="92" height="22" rx="6" fill="#1E1B18" stroke="#4B4540"/>${steak(30, 26, .6)}<g stroke="#F4EBDD" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round" class="sizzle"><path d="M36 18 l-4 -8"/><path d="M60 14 v-9"/><path d="M84 18 l4 -8"/></g></svg>`,
  // queijo gratinando
  `<svg viewBox="0 0 120 90" aria-hidden="true"><rect x="14" y="52" width="92" height="22" rx="6" fill="#1E1B18" stroke="#4B4540"/>${steak(30, 30, .62)}${cheese(30, 26, .62)}</svg>`,
  // chega chiando na tábua
  `<svg viewBox="0 0 120 90" aria-hidden="true"><rect x="6" y="44" width="108" height="36" rx="10" fill="#8A5A36"/><rect x="16" y="40" width="70" height="30" rx="6" fill="#1E1B18"/>${steak(20, 32, .5)}${cheese(20, 30, .5)}${fries(80, 40, .35)}<g stroke="#F4EBDD" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round" class="steam-mini"><path d="M34 30 c-4 -8 4 -12 0 -22"/><path d="M52 28 c-4 -8 4 -12 0 -22"/></g></svg>`
];
