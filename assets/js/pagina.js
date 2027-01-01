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
  ['.cenas', '.galeria', '.placas'].forEach(s => $$('[data-r]', $(s)).forEach((el, i) => el.style.setProperty('--d', i * .1 + 's')));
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

  /* 7. Tudo o que acompanha a rolagem roda em um único quadro */
  const barra = $('.progresso i'), nuvens = $$('[data-vel]');
  let pedido = 0;
  function quadro() {
    pedido = 0;
    const y = scrollY, h = innerHeight, raiz = document.documentElement;
    barra.style.setProperty('--p', Math.min(1, y / Math.max(1, raiz.scrollHeight - h)));
    if (!calmo) nuvens.forEach(n => { const r = n.parentNode.getBoundingClientRect(); if (r.bottom > 0 && r.top < h) n.style.setProperty('--y', -r.top * n.dataset.vel + 'px'); });
  }
  const agenda = () => { pedido ||= requestAnimationFrame(quadro); };
  addEventListener('scroll', agenda, { passive: true });
  addEventListener('resize', agenda);
  agenda();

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

  /* 9. Cenas: a visitante marca o que reconhece */
  const cenas = $$('.cena'), balao = $('.balao');
  const falas = ['Quase sempre não falta esforço. Falta a ordem certa do treino.',
    'Conheço essa cena. Quase sempre não falta esforço, falta ordem no treino.',
    'Duas cenas que costumam andar juntas. O treino na ordem certa ajuda a destravar.',
    'Três cenas. Dá para começar com um passo curto por dia.',
    'As quatro? Respire. Vocês começam pela sílaba, com 15 minutos por dia.'];
  cenas.forEach(c => c.addEventListener('click', () => {
    const ligada = c.getAttribute('aria-pressed') !== 'true';
    c.setAttribute('aria-pressed', ligada);
    balao.textContent = falas[cenas.filter(x => x.getAttribute('aria-pressed') === 'true').length];
    if (ligada) avisa('CenaMarcada', { cena: c.textContent.trim() });
  }));

  /* 10. Leitor: seis paradas hoje, nenhuma na meta */
  const leitor = $('.leitor'), silabas = $$('.sil', leitor), numero = $('.paradas b', leitor), veredito = $('.veredito', leitor), repete = $('.repete', leitor);
  const travas = [1, 3, 6, 7, 10, 13];
  const ave = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  ave.setAttribute('class', 'ave'); ave.setAttribute('viewBox', '0 0 240 240');
  ave.innerHTML = '<use href="#lino"/>';
  let modo = 'hoje', rodada = 0;
  const espera = ms => new Promise(r => setTimeout(r, ms));
  async function le() {
    const minha = ++rodada, hoje = modo === 'hoje';
    leitor.classList.toggle('meta-on', !hoje);
    $$('.chave button', leitor).forEach(b => b.setAttribute('aria-pressed', b.dataset.modo === modo));
    silabas.forEach(s => s.classList.remove('vez', 'lida', 'engasgou'));
    ave.remove();
    let n = 0;
    if (!calmo) {
      numero.textContent = 0; veredito.textContent = 'Lendo...'; repete.disabled = true;
      leitor.classList.add('tocando');
      for (const [i, s] of silabas.entries()) {
        s.classList.add('vez'); s.append(ave);
        const trava = hoje && travas.includes(i);
        if (trava) { s.classList.add('engasgou'); numero.textContent = ++n; }
        await espera(trava ? 820 : hoje ? 300 : 170);
        if (minha !== rodada) return;
        s.classList.remove('vez', 'engasgou'); s.classList.add('lida');
      }
      leitor.classList.remove('tocando');
      repete.disabled = false;
    } else silabas.forEach(s => s.classList.add('lida'));
    numero.textContent = hoje ? 6 : 0;
    veredito.textContent = hoje ? 'Ele para no meio e perde o sentido da frase.' : 'Ele lê até o fim e entende a frase.';
  }
  $$('.chave button', leitor).forEach(b => b.addEventListener('click', () => { modo = b.dataset.modo; le(); avisa('LeituraComparada', { modo }); }));
  repete.addEventListener('click', le);
  const estreia = new IntersectionObserver(([e]) => { if (e.isIntersecting) { estreia.disconnect(); if (!rodada) le(); } }, { threshold: .6 });
  estreia.observe(leitor);

  /* 11. Treino jogável em três degraus */
  const escadaria = $('.escadaria'), degraus = $$('button', escadaria), mesa = $('.mesa');
  const lua = '<svg class="lua" viewBox="0 0 64 64" role="img" aria-label="Desenho de uma lua"><path d="M42 6A27 27 0 1 0 58 42 23 23 0 0 1 42 6Z" fill="#FFCB2E" stroke="#1B2559" stroke-width="4" stroke-linejoin="round"/></svg>';
  const treinos = [
    { titulo: 'Junte as sílabas: gato', pecas: ['to', 'ga'], ordem: ['ga', 'to'], classe: 'silabas', dica: 'Toque na primeira sílaba.', certo: 'Isso! A sílaba virou palavra.' },
    { titulo: 'Qual é a palavra do desenho?', desenho: lua, pecas: ['rua', 'lua', 'lata'], ordem: ['lua'], dica: 'Leia a palavra inteira, sem soletrar.', certo: 'Isso! A palavra saiu inteira.' },
    { titulo: 'Monte a frase', pecas: ['a lua.', 'O gato', 'olhou'], ordem: ['O gato', 'olhou', 'a lua.'], dica: 'Toque no começo da frase.', certo: 'Isso! A frase ganhou sentido.' }
  ];
  const tons = ['#FFD3CA', '#FFF0B8', '#CFEBFC'];
  let etapa = 0;
  function monta(n, foco) {
    etapa = n;
    const vez = n, t = treinos[n];
    let k = 0;
    escadaria.style.setProperty('--d', n);
    degraus.forEach((d, i) => { d.classList.toggle('feito', i < n); i === n ? d.setAttribute('aria-current', 'step') : d.removeAttribute('aria-current'); });
    mesa.innerHTML = `<h3 tabindex="-1">${t.titulo}</h3>${t.desenho || ''}<div class="montado ${t.classe || ''}"></div><div class="pecas">${t.pecas.map((p, i) => `<button type="button" class="peca" style="--c:${tons[i]}">${p}</button>`).join('')}</div><p class="dica" aria-live="polite">${t.dica}</p>`;
    if (foco) $('h3', mesa).focus({ preventScroll: true });
    const montado = $('.montado', mesa), dica = $('.dica', mesa), pecas = $$('.peca', mesa);
    pecas.forEach(p => {
      p.addEventListener('animationend', () => p.classList.remove('erro'));
      p.addEventListener('click', () => {
        if (p.textContent !== t.ordem[k]) { p.classList.add('erro'); dica.textContent = 'Quase! Tente outra.'; return; }
        const s = document.createElement('span');
        s.textContent = p.textContent; montado.append(s); p.disabled = true; k++;
        if (k < t.ordem.length) { dica.textContent = 'Boa! Agora a próxima.'; return; }
        pecas.forEach(x => x.disabled = true);
        montado.classList.add('pronto'); dica.textContent = t.certo;
        avisa('TreinoDegrau', { degrau: vez + 1 });
        // Se a visitante trocou de degrau nesse meio tempo, a mesa já é outra
        setTimeout(() => { if (montado.isConnected) vez < 2 ? monta(vez + 1, true) : fim(); }, 1300);
      });
    });
  }
  function fim() {
    degraus.forEach(d => { d.classList.add('feito'); d.removeAttribute('aria-current'); });
    mesa.innerHTML = `<h3 tabindex="-1">Você subiu a escada!</h3><p>Sílaba, palavra e frase, nessa ordem. No kit, as fichas já vêm prontas para cada passo.</p><button type="button" class="repete">Jogar de novo</button>`;
    $('h3', mesa).focus({ preventScroll: true });
    $('.repete', mesa).addEventListener('click', () => monta(0, true));
    if (!calmo) confete(mesa);
  }
  degraus.forEach((d, i) => d.addEventListener('click', () => monta(i)));
  monta(0);

  function avisa(nome, dados) { document.dispatchEvent(new CustomEvent('metrica', { detail: [nome, dados] })); }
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
  const nomes = { hero: 'topo', projecao: 'projecao-21-dias', previas: 'fichas-reais', oferta: 'oferta', dificuldade: 'dificuldade', rota: 'caminho-dia-a-dia', modulo: 'modulos', treino: 'treino-interativo', chamada: 'como-funciona', quem: 'para-quem-e', garantia: 'garantia', faq: 'perguntas-frequentes' };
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

  /* Interações novas: cenas, leitor e treino */
  document.addEventListener('metrica', e => enviar(e.detail[0], { ...origem, ...e.detail[1] }));

  /* 5. Tempo engajado: 30 e 60 segundos com a página visível */
  let segundos = 0;
  const relogio = setInterval(() => {
    if (document.hidden) return;
    segundos += 5;
    if (segundos === 30 || segundos === 60) enviar('TempoNaPagina', { ...origem, segundos });
    if (segundos >= 60) clearInterval(relogio);
  }, 5000);
})();
