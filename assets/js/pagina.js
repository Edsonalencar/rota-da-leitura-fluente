(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Repassa todos os parâmetros da URL para o checkout da Kiwify */
  const params = new URLSearchParams(location.search);
  $$('a[href^="https://pay.kiwify.com.br/"]').forEach(a => {
    const url = new URL(a.href);
    url.searchParams.set('split', '1');
    params.forEach((valor, nome) => { if (nome !== 'split') url.searchParams.append(nome, valor); });
    a.href = url;
  });

  /* 2. Botão fixo no celular, visível depois da primeira seção */
  const fixo = $('.fixo');
  new IntersectionObserver(([e]) => fixo.classList.toggle('mostra', !e.isIntersecting && e.boundingClientRect.top < 0))
    .observe($('.hero-compra'));

  /* 3. Prévia ampliada */
  const janela = $('.ampliada');
  $$('.galeria button').forEach(b => b.addEventListener('click', () => {
    const origem = $('img', b), destino = $('img', janela);
    destino.src = origem.currentSrc || origem.src;
    destino.alt = origem.alt;
    janela.showModal();
  }));
  janela.addEventListener('click', e => { if (e.target.tagName !== 'IMG') janela.close(); });

  /* 4. Entradas ao rolar */
  $$('[data-lista]').forEach(l => $$('li', l).forEach((li, i) => li.style.setProperty('--i', i)));
  ['.publico', '.galeria', '.trilha ol'].forEach(s => $$('[data-r]', $(s)).forEach((el, i) => el.style.setProperty('--d', i * .1 + 's')));
  document.documentElement.classList.add('js');
  const entrada = new IntersectionObserver(lista => lista.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    entrada.unobserve(e.target);
    if (e.target.hasAttribute('data-festa') && !calmo) setTimeout(() => confete(e.target), 700);
  }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('[data-r],[data-lista]').forEach(el => entrada.observe(el));

  /* 5. Animações contínuas param fora da tela para poupar bateria */
  const palco = new IntersectionObserver(l => l.forEach(e => e.target.classList.toggle('parado', !e.isIntersecting)));
  $$('section,footer').forEach(s => palco.observe(s));

  function confete(alvo) {
    const cores = ['#FF8D7B', '#FFCB2E', '#7DD070', '#5CC3F5', '#B79AF0', '#FF7EB6'];
    for (let i = 0; i < 36; i++) {
      const p = document.createElement('i');
      p.className = 'confete';
      p.setAttribute('aria-hidden', 'true');
      p.style.background = cores[i % 6];
      alvo.append(p);
      const x = (Math.random() - .5) * Math.min(alvo.clientWidth * .9, 800), y = -80 - Math.random() * 140, giro = Math.random() * 900 - 450;
      p.animate([
        { transform: 'translate(0,0) scale(.3)', opacity: 1 },
        { transform: `translate(${x * .7}px,${y}px) rotate(${giro * .5}deg)`, opacity: 1, offset: .35, easing: 'ease-in' },
        { transform: `translate(${x}px,${y + 420}px) rotate(${giro}deg)`, opacity: 0 }
      ], { duration: 1900 + Math.random() * 900, easing: 'cubic-bezier(.1,.8,.3,1)' }).onfinish = () => p.remove();
    }
  }

  /* 6. Caminho pontilhado: passa pelas quatro paradas e acompanha a rolagem */
  const trilha = $('.trilha'), itens = $$('li', trilha), paradas = $$('.parada', trilha);
  const base = $('.base', trilha), feito = $('.feito', trilha), mascara = $('.m', trilha), viajante = $('.viajante', trilha);
  let total = 0, marcos = [], largo = false;
  function desenha() {
    largo = innerWidth >= 900;
    const o = trilha.getBoundingClientRect();
    const pts = paradas.map(p => { const r = p.getBoundingClientRect(); return [r.left - o.left + r.width / 2, r.top - o.top + r.height / 2]; });
    let d;
    if (largo) {
      d = `M${-20} ${pts[0][1] + 30}`;
      let [px, py] = [-20, pts[0][1] + 30];
      for (const [x, y] of [...pts, [o.width + 10, pts[3][1] - 50]]) { const m = (px + x) / 2; d += `C${m} ${py} ${m} ${y} ${x} ${y}`; [px, py] = [x, y]; }
    } else {
      d = `M${pts[0][0]} ${pts[0][1] - 70}`;
      let py = pts[0][1] - 70, lado = 1;
      for (const [x, y] of pts) { const v = 24 * lado; d += `C${x + v} ${py + (y - py) * .35} ${x + v} ${py + (y - py) * .65} ${x} ${y}`; py = y; lado = -lado; }
    }
    [base, feito, mascara].forEach(p => p.setAttribute('d', d));
    total = base.getTotalLength();
    mascara.style.strokeDasharray = total;
    // Distância de cada parada ao longo do caminho
    marcos = pts.map(([x, y]) => {
      let melhor = 0, menor = 1e9;
      for (let s = 0; s <= total; s += 6) { const q = base.getPointAtLength(s), k = (q.x - x) ** 2 + (q.y - y) ** 2; if (k < menor) { menor = k; melhor = s; } }
      return melhor;
    });
  }

  /* 7. Tudo o que acompanha a rolagem roda em um único quadro */
  const barra = $('.progresso i'), nuvens = $$('[data-vel]');
  let pedido = 0;
  function quadro() {
    pedido = 0;
    const y = scrollY, h = innerHeight, raiz = document.documentElement;
    barra.style.setProperty('--p', Math.min(1, y / Math.max(1, raiz.scrollHeight - h)));
    if (!calmo) nuvens.forEach(n => { const r = n.parentNode.getBoundingClientRect(); if (r.bottom > 0 && r.top < h) n.style.setProperty('--y', -r.top * n.dataset.vel + 'px'); });
    const r = trilha.getBoundingClientRect();
    if (r.top > h * 1.2 || r.bottom < -h * .4) return;
    let p = largo ? (h * .82 - r.top) / (h * .55) : (h * .62 - r.top) / r.height;
    p = calmo ? 1 : Math.max(0, Math.min(1, p));
    const s = p * total, a = base.getPointAtLength(s), b = base.getPointAtLength(Math.max(0, s - 8));
    mascara.style.strokeDashoffset = total - s;
    const giro = largo ? Math.max(-16, Math.min(16, Math.atan2(a.y - b.y, a.x - b.x || 1) * 40)) : (a.x - b.x) * 3;
    viajante.style.transform = `translate(${a.x}px,${a.y}px) rotate(${giro}deg)`;
    itens.forEach((li, i) => li.classList.toggle('passou', s >= marcos[i] - 12));
  }
  const agenda = () => { pedido ||= requestAnimationFrame(quadro); };
  const refaz = () => { desenha(); agenda(); };
  addEventListener('scroll', agenda, { passive: true });
  new ResizeObserver(refaz).observe(trilha);
  addEventListener('resize', refaz);

  /* 8. A capa inclina de leve conforme o mouse */
  if (!calmo && matchMedia('(hover: hover)').matches) {
    const capa = $('[data-inclina]');
    capa.addEventListener('pointermove', e => {
      const r = capa.getBoundingClientRect();
      capa.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 18 + 'deg');
      capa.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 18 + 'deg');
    });
    capa.addEventListener('pointerleave', () => { capa.style.setProperty('--ry', '0deg'); capa.style.setProperty('--rx', '0deg'); });
  }
})();

/* Métricas de navegação da página de vendas, via eventos personalizados do pixel.
   Não dispara InitiateCheckout nem Purchase: quem dispara é a Kiwify no checkout. */
(() => {
  const enviar = (nome, dados = {}) => { if (window.fbq) fbq('trackCustom', nome, dados); };
  const params = new URLSearchParams(location.search);
  const origem = { utm_content: params.get('utm_content') || 'organico' };

  /* 1. Clique no botão de compra, com a posição na página */
  document.querySelectorAll('a[href^="https://pay.kiwify.com.br/"]').forEach(a => {
    a.addEventListener('click', () => {
      const secao = a.closest('section, .fixo, footer');
      const posicao = secao ? (secao.className.split(' ')[0] || 'sem-secao') : 'sem-secao';
      enviar('CliqueBotaoCompra', { ...origem, posicao, texto: a.textContent.trim().slice(0, 60) });
    });
  });

  /* 2. Profundidade de rolagem: 25, 50, 75, 90 e 100 por cento */
  const marcos = [25, 50, 75, 90, 100], disparados = new Set();
  addEventListener('scroll', () => {
    const h = document.documentElement;
    const pct = Math.round((scrollY + innerHeight) / h.scrollHeight * 100);
    marcos.forEach(m => { if (pct >= m && !disparados.has(m)) { disparados.add(m); enviar('RolagemPagina', { ...origem, percentual: m }); } });
  }, { passive: true });

  /* 3. Seção vista: dispara quando metade da seção entra na tela, uma vez por seção */
  const nomes = { hero: 'topo', projecao: 'projecao-21-dias', previas: 'fichas-reais', oferta: 'oferta', dificuldade: 'dificuldade', rota: 'caminho-dia-a-dia', modulo: 'modulos', chamada: 'chamada-intermediaria', quem: 'para-quem-e', garantia: 'garantia', faq: 'perguntas-frequentes' };
  const vistos = new Set();
  const observador = new IntersectionObserver(lista => lista.forEach(e => {
    if (!e.isIntersecting) return;
    const chave = e.target.className.split(' ')[0];
    const nome = nomes[chave] || chave;
    if (vistos.has(nome)) return;
    vistos.add(nome);
    enviar('SecaoVista', { ...origem, secao: nome });
    observador.unobserve(e.target);
  }), { threshold: .5 });
  document.querySelectorAll('main section').forEach(s => observador.observe(s));

  /* 4. Interações: abrir pergunta frequente e ampliar prévia de ficha */
  document.querySelectorAll('.faq details').forEach(d => d.addEventListener('toggle', () => {
    if (d.open) enviar('PerguntaAberta', { ...origem, pergunta: d.querySelector('summary').textContent.trim().slice(0, 80) });
  }));
  document.querySelectorAll('.galeria button').forEach(b => b.addEventListener('click', () =>
    enviar('PreviaAmpliada', { ...origem, ficha: b.getAttribute('aria-label') })));

  /* 5. Tempo engajado: 30 e 60 segundos com a página visível */
  let segundos = 0;
  const relogio = setInterval(() => {
    if (document.hidden) return;
    segundos += 5;
    if (segundos === 30 || segundos === 60) enviar('TempoNaPagina', { ...origem, segundos });
    if (segundos >= 60) clearInterval(relogio);
  }, 5000);
})();
