(() => {
  // Menu mobile
  const btn = document.querySelector('[data-menu]'), panel = document.querySelector('#mobilePanel');
  if (btn && panel) btn.addEventListener('click', () => {
    const open = panel.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  // Ano no rodapé
  document.querySelectorAll('[data-year]').forEach(e => e.textContent = new Date().getFullYear());

  // Destaca a página atual no menu
  const here = (location.pathname.split('/').pop() || 'index.html');
  const inNews = /\/noticias\//.test(location.pathname);
  document.querySelectorAll('.site-nav a, .mobile-panel a').forEach(a => {
    const target = (a.getAttribute('href') || '').split('/').pop();
    if (target === here || (inNews && target === 'noticias.html')) a.setAttribute('aria-current', 'page');
  });

  // Sombra no cabeçalho ao rolar
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Animação suave de entrada dos blocos
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) {
    const sel = '.section-head, .focus-card, .trust-card, .statement, .trans-card, .doc-card, .value, .list-item, .news-card, .action-card, .humanity-v8-points > div, .president, .form-card, .impact-grid > div, .home-news-cta';
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll(sel).forEach(el => {
      if (el.getBoundingClientRect().top < window.innerHeight) return; // já visível: não anima
      el.classList.add('reveal'); io.observe(el);
    });
  }

  // Carrossel de destaques da página inicial
  const car = document.querySelector('[data-carousel]');
  if (car) {
    const slides = [...car.querySelectorAll('.hc-slide')];
    const dotsBox = car.querySelector('[data-hc-dots]');
    const TIME = 7000; let i = Math.max(0, slides.findIndex(s => s.classList.contains('is-active'))), timer = null, paused = false;
    const dots = slides.map((s, k) => {
      const b = document.createElement('button'); b.type = 'button';
      b.setAttribute('aria-label', 'Ir para o destaque ' + (k + 1));
      b.addEventListener('click', () => { go(k); restart(); });
      dotsBox.appendChild(b); return b;
    });
    const go = k => {
      i = (k + slides.length) % slides.length;
      slides.forEach((s, n) => { s.classList.toggle('is-active', n === i); s.toggleAttribute('inert', n !== i); });
      dots.forEach((d, n) => d.setAttribute('aria-current', n === i ? 'true' : 'false'));
      car.classList.toggle('on-light', slides[i].classList.contains('hero-v8'));
      const img = slides[i].querySelector('img[loading="lazy"]'); if (img) img.loading = 'eager';
    };
    const restart = () => {
      clearInterval(timer); car.classList.remove('playing');
      if (reduce || paused || slides.length < 2) return;
      void car.offsetWidth; car.classList.add('playing');
      timer = setInterval(() => { go(i + 1); car.classList.remove('playing'); void car.offsetWidth; car.classList.add('playing'); }, TIME);
    };
    car.style.setProperty('--hc-time', TIME / 1000 + 's');
    car.querySelector('[data-hc-prev]').addEventListener('click', () => { go(i - 1); restart(); });
    car.querySelector('[data-hc-next]').addEventListener('click', () => { go(i + 1); restart(); });
    car.addEventListener('mouseenter', () => { paused = true; restart(); });
    car.addEventListener('mouseleave', () => { paused = false; restart(); });
    car.addEventListener('focusin', () => { paused = true; restart(); });
    car.addEventListener('focusout', e => { if (!car.contains(e.relatedTarget)) { paused = false; restart(); } });
    let x0 = null;
    car.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    car.addEventListener('touchend', e => {
      if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) { go(i + (dx < 0 ? 1 : -1)); restart(); }
    });
    go(i); restart();
  }

  // Números de impacto contando ao aparecer
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length && !reduce && 'IntersectionObserver' in window) {
    const run = el => {
      const end = +el.dataset.count, pre = el.dataset.prefix || '', t0 = performance.now(), dur = 1400;
      const step = t => { const p = Math.min(1, (t - t0) / dur); el.textContent = pre + Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };
    const co = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { run(e.target); co.unobserve(e.target); } }), { threshold: .6 });
    counters.forEach(el => co.observe(el));
  }

  // Central de notícias: busca, categorias, ano e "carregar mais"
  const list = document.querySelector('[data-news-list]');
  if (list) {
    const cards = [...list.querySelectorAll('.news-card')];
    const q = document.querySelector('[data-news-search]');
    const year = document.querySelector('[data-news-year]');
    const chips = [...document.querySelectorAll('[data-news-cat]')];
    const count = document.querySelector('[data-news-count]');
    const more = document.querySelector('[data-news-more]');
    const empty = document.querySelector('[data-news-empty]');
    const PAGE = 12; let limit = PAGE, cat = '';
    const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const params = new URLSearchParams(location.search);
    if (params.get('categoria')) cat = params.get('categoria');
    if (params.get('busca') && q) q.value = params.get('busca');
    const apply = () => {
      const term = norm(q && q.value).trim(), y = year ? year.value : '';
      const hits = cards.filter(c =>
        (!cat || c.dataset.cat === cat) && (!y || c.dataset.ano === y) &&
        (!term || norm(c.dataset.text).includes(term)));
      cards.forEach(c => c.hidden = true);
      hits.slice(0, limit).forEach(c => c.hidden = false);
      chips.forEach(ch => ch.setAttribute('aria-pressed', ch.dataset.newsCat === cat ? 'true' : 'false'));
      if (count) count.textContent = hits.length === 1 ? '1 publicação encontrada' : `${hits.length} publicações encontradas`;
      if (more) more.hidden = hits.length <= limit;
      if (empty) empty.hidden = hits.length > 0;
    };
    q && q.addEventListener('input', () => { limit = PAGE; apply(); });
    year && year.addEventListener('change', () => { limit = PAGE; apply(); });
    chips.forEach(ch => ch.addEventListener('click', () => { cat = ch.dataset.newsCat; limit = PAGE; apply(); }));
    more && more.querySelector('button').addEventListener('click', () => { limit += PAGE; apply(); });
    apply();
  }

  // Galeria com ampliação
  const gallery = document.querySelectorAll('.gallery a');
  if (gallery.length) {
    const lb = document.createElement('div');
    lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
    lb.innerHTML = '<button type="button" aria-label="Fechar">×</button><img alt="">';
    document.body.appendChild(lb);
    const img = lb.querySelector('img'), close = () => lb.classList.remove('open');
    gallery.forEach(a => a.addEventListener('click', e => {
      e.preventDefault(); img.src = a.href; img.alt = a.querySelector('img')?.alt || ''; lb.classList.add('open');
    }));
    lb.addEventListener('click', e => { if (e.target !== img) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }

  // Copiar link da notícia
  document.querySelectorAll('[data-copy-link]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(location.href); b.textContent = 'Link copiado ✓'; }
    catch { b.textContent = location.href; }
  }));
})();
