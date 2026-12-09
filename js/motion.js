// Animações leves: só transform e opacity, nada com filtro.
// Tudo desligado com "reduzir movimento"; loops pausam fora da tela.
export function start({ reduce }) {
  if (reduce || !document.body.animate) return;
  const $ = s => document.querySelector(s);
  const ease = 'cubic-bezier(.2,.8,.2,1)';
  const hero = $('#inicio');

  /* abertura: tábua assenta, queijo escorre */
  $('.hero-art .board')?.animate([{ transform: 'translateY(24px)', opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 700, easing: ease });
  document.querySelectorAll('.hero-art .cheese').forEach((c, i) => {
    c.style.transformBox = 'fill-box'; c.style.transformOrigin = '50% 0';
    c.animate([{ transform: 'scaleY(.86)' }, { transform: 'scaleY(1)' }], { duration: 900, delay: 250 + i * 120, easing: ease, fill: 'backwards' });
  });

  /* loops: vapor e brilho da chapa (pausam fora da tela) */
  const heroLoops = [];
  document.querySelectorAll('#steam path').forEach((p, i) => {
    p.style.transformBox = 'fill-box'; p.style.transformOrigin = '50% 100%';
    heroLoops.push(p.animate([
      { transform: 'translateY(10px) scaleY(.8)', opacity: 0 },
      { opacity: .9, offset: .35 },
      { transform: 'translateY(-26px) scaleY(1.1)', opacity: 0 }
    ], { duration: 3600, delay: i * 700, iterations: Infinity, easing: 'ease-out' }));
  });
  const shine = $('#shine');
  if (shine) heroLoops.push(shine.animate(
    [{ transform: 'skewX(-20deg) translateX(0)' }, { transform: 'skewX(-20deg) translateX(420px)' }],
    { duration: 1400, iterations: Infinity, easing: 'ease-in-out', delay: 1200, endDelay: 4200 }));
  const watch = (el, anims) => new IntersectionObserver(es => anims.forEach(a => (es[0].isIntersecting ? a.play() : a.pause()))).observe(el);
  watch(hero, heroLoops);

  /* chamas do passo 1 */
  const flames = [...document.querySelectorAll('.step .flame path:nth-child(odd)')].map((f, i) => {
    f.style.transformBox = 'fill-box'; f.style.transformOrigin = '50% 100%';
    return f.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(1.18)' }, { transform: 'scaleY(.94)' }, { transform: 'scaleY(1)' }], { duration: 900 + i * 130, iterations: Infinity });
  });
  watch($('#preparo'), flames);

  /* leve inclinação da chapa com o dedo ou o mouse */
  const tilt = $('.hero-art');
  if (tilt) {
    let raf = 0, tx = 0, ty = 0;
    tilt.style.transition = 'transform .4s ease-out';
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - .5) * 6; ty = ((e.clientY - r.top) / r.height - .5) * -4;
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; tilt.style.transform = `perspective(900px) rotateY(${tx}deg) rotateX(${ty}deg)`; });
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { tilt.style.transform = ''; });
  }

  /* passos do preparo sobem em sequência ao entrar na tela (sempre visíveis) */
  const steps = [...document.querySelectorAll('.step')];
  const stepIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    stepIO.unobserve(e.target);
    e.target.animate([{ transform: 'translateY(14px)' }, { transform: 'none' }], { duration: 600, delay: steps.indexOf(e.target) * 90, easing: ease, fill: 'backwards' });
  }), { threshold: .3 });
  steps.forEach(s => stepIO.observe(s));

  /* troca de aba: pratos entram em cascata */
  document.addEventListener('bb:dishes', () => {
    document.querySelectorAll('#pratos .prato').forEach((p, i) =>
      p.animate([{ transform: 'translateY(12px)', opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 380, delay: i * 40, easing: ease, fill: 'backwards' }));
  });

  /* "+": uma brasa voa até a sacola e a sacola pulsa */
  const bar = $('#bar-sacola');
  document.addEventListener('bb:added', e => {
    const from = e.detail.getBoundingClientRect(), to = bar.getBoundingClientRect();
    const cx = from.left + from.width / 2, cy = from.top + from.height / 2;
    const dot = document.createElement('span');
    dot.style.cssText = `position:fixed;z-index:60;left:${cx - 9}px;top:${cy - 9}px;width:18px;height:18px;border-radius:50%;background:#C8321E;box-shadow:0 0 0 4px rgba(200,50,30,.25);pointer-events:none`;
    document.body.appendChild(dot);
    const dx = to.left + to.width * .55 - cx, dy = to.top + to.height / 2 - cy;
    const fly = dot.animate([
      { transform: 'translate(0,0) scale(1)' },
      { transform: `translate(${dx * .5}px,${dy * .5 - 80}px) scale(1.1)`, offset: .45 },
      { transform: `translate(${dx}px,${dy}px) scale(.5)`, opacity: .6 }
    ], { duration: 520, easing: 'cubic-bezier(.4,0,.6,1)' });
    fly.id = 'fly';
    fly.onfinish = () => dot.remove();
    const pulse = bar.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)', offset: .4 }, { transform: 'scale(1)' }], { duration: 420, delay: 380, easing: ease });
    pulse.id = 'pulse';
  });

  /* folhas inferiores sobem */
  document.addEventListener('bb:sheet', e => {
    e.detail.animate([{ transform: 'translateY(40px)', opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: ease });
  });
}
