// Gera o site final em _site/ a partir dos arquivos HTML e das notícias em content/noticias.
// Uso: node scripts/build.mjs            (publicação)
//      node scripts/build.mjs --rascunhos (inclui notícias marcadas como rascunho, para pré-visualizar)
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, '_site');
const NEWS_DIR = path.join(ROOT, 'content', 'noticias');
const SHOW_DRAFTS = process.argv.includes('--rascunhos');
const IGNORE = new Set(['_site', 'node_modules', 'content', 'scripts', '.git', '.netlify', 'package.json', 'package-lock.json', 'README.md', 'GUIA-DE-PUBLICACAO.md', 'netlify.toml', '.gitignore']);

const settings = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'configuracoes.json'), 'utf8'));
const SITE_URL = (settings.site_url || '').replace(/\/$/, '');
const CATEGORIES = ['Institucional', 'Eventos', 'Projetos', 'Parcerias', 'Cursos e capacitações', 'Comunidade', 'Imprensa'];

// ---------- utilidades ----------
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const toDate = d => (d instanceof Date ? new Date(d.getTime() + 12 * 3600e3) : new Date(String(d).length <= 10 ? `${d}T12:00:00Z` : d));
const fmtDate = d => new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
const isoDay = d => d.toISOString().slice(0, 10);
// Caminho de imagem do painel ("/assets/noticias/x.jpg") → relativo à página (prefixo "" ou "../")
const rel = (src, prefix) => !src ? '' : /^(https?:)?\/\//.test(src) ? src : prefix + src.replace(/^\/+/, '');
const abs = src => !src ? '' : /^https?:/.test(src) ? src : `${SITE_URL}/${src.replace(/^\/+/, '')}`;

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    if (IGNORE.has(e.name) || e.name.startsWith('.')) continue;
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    e.isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d);
  }
}

// ---------- lê as notícias ----------
function loadNews() {
  if (!fs.existsSync(NEWS_DIR)) return [];
  return fs.readdirSync(NEWS_DIR).filter(f => f.endsWith('.md')).map(f => {
    const { data, content } = matter(fs.readFileSync(path.join(NEWS_DIR, f), 'utf8'));
    const date = toDate(data.data);
    if (isNaN(date)) throw new Error(`Data inválida na notícia ${f}`);
    const slug = f.replace(/\.md$/, '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9-]+/g, '-');
    return {
      slug, date,
      title: data.titulo || 'Sem título',
      category: data.categoria || 'Institucional',
      summary: data.resumo || '',
      image: data.imagem || '',
      imageAlt: data.descricao_imagem || data.titulo || '',
      caption: data.legenda_imagem || '',
      gallery: (data.galeria || []).filter(g => g && g.imagem),
      instagram: data.instagram || '',
      featured: !!data.destaque,
      draft: !!data.rascunho,
      html: marked.parse(content || ''),
      text: content || '',
    };
  }).filter(n => SHOW_DRAFTS || !n.draft).sort((a, b) => b.date - a.date);
}

// ---------- blocos de HTML ----------
const LOGO_PH = prefix => `<div class="ph"><img src="${prefix}assets/favicon.svg" alt=""></div>`;

function card(n, prefix, { featured = false } = {}) {
  const img = n.image
    ? `<img src="${esc(rel(n.image, prefix))}" alt="${esc(n.imageAlt)}" loading="lazy">`
    : LOGO_PH(prefix);
  const text = `${n.title} ${n.summary} ${n.category} ${n.text}`.replace(/[#*_>`]|\]\([^)]*\)|\[/g, ' ').replace(/\s+/g, ' ').slice(0, 1500);
  return `<article class="news-card${featured ? ' news-featured' : ''}" data-cat="${esc(n.category)}" data-ano="${n.date.getUTCFullYear()}" data-text="${esc(text)}">
  <a class="thumb" href="${prefix}noticias/${n.slug}.html" tabindex="-1" aria-hidden="true">${img}</a>
  <div class="body">
    <div class="news-meta"><span class="tag">${esc(n.category)}</span><time datetime="${isoDay(n.date)}">${fmtDate(n.date)}</time>${n.draft ? ' <b style="color:#b45309">· RASCUNHO</b>' : ''}</div>
    <h3><a href="${prefix}noticias/${n.slug}.html">${esc(n.title)}</a></h3>
    ${n.summary ? `<p>${esc(n.summary)}</p>` : ''}
    <a class="more" href="${prefix}noticias/${n.slug}.html">Ler notícia →</a>
  </div>
</article>`;
}

const ICONS = {
  instagram: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
  facebook: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H8v4h2v8h4v-8h3l1-4h-4V8z"/></svg>',
  youtube: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.8 15.1V8.9L15.6 12l-5.8 3.1z"/></svg>',
  linkedin: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.2c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4z"/></svg>',
  whatsapp: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.3-.8-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.2.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.1.1.6-.1 1.2z"/></svg>',
};
const NAMES = { instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube', linkedin: 'LinkedIn', whatsapp: 'WhatsApp' };
const socialLinks = () => Object.keys(NAMES).filter(k => settings[k]).map(k => {
  const url = k === 'whatsapp' ? `https://wa.me/${String(settings[k]).replace(/\D/g, '')}` : settings[k];
  return { k, url };
});
const footerSocial = () => {
  const l = socialLinks();
  return l.length ? `<div class="footer-social">${l.map(({ k, url }) => `<a href="${esc(url)}" target="_blank" rel="noopener" aria-label="${NAMES[k]}">${ICONS[k]}</a>`).join('')}</div>` : '';
};
const socialButtons = () => {
  const l = socialLinks();
  return l.length
    ? `<div class="doc-actions">${l.map(({ k, url }) => `<a class="btn btn-outline" href="${esc(url)}" target="_blank" rel="noopener">${ICONS[k]} ${NAMES[k]}</a>`).join('')}</div>`
    : '';
};

// ---------- página de cada notícia ----------
function articlePage(n, all, shell) {
  const P = '../';
  const url = `${SITE_URL}/noticias/${n.slug}.html`;
  const ogImg = abs(n.image) || `${SITE_URL}/assets/hero-humanora-nascer-do-sol.jpg`;
  const desc = n.summary || n.text.replace(/[#*_>\[\]()!`-]/g, '').replace(/\s+/g, ' ').slice(0, 160);
  const related = all.filter(x => x.slug !== n.slug).sort((a, b) => (b.category === n.category) - (a.category === n.category) || b.date - a.date).slice(0, 3);
  const gallery = n.gallery.length ? `<h2>Galeria de fotos</h2><div class="gallery">${n.gallery.map(g =>
    `<figure style="margin:0"><a href="${esc(rel(g.imagem, P))}"><img src="${esc(rel(g.imagem, P))}" alt="${esc(g.legenda || n.title)}" loading="lazy"></a>${g.legenda ? `<figcaption>${esc(g.legenda)}</figcaption>` : ''}</figure>`).join('')}</div>` : '';
  const enc = encodeURIComponent;
  const jsonld = { '@context': 'https://schema.org', '@type': 'NewsArticle', headline: n.title, datePublished: n.date.toISOString(), image: [ogImg], description: desc,
    author: { '@type': 'Organization', name: 'Instituto Humanora Brasília' }, publisher: { '@type': 'Organization', name: 'Instituto Humanora Brasília', logo: { '@type': 'ImageObject', url: `${SITE_URL}/assets/logo.svg` } }, mainEntityOfPage: url };
  const head = `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#b99bd3">
<title>${esc(n.title)} | Instituto Humanora Brasília</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article"><meta property="og:site_name" content="Instituto Humanora Brasília">
<meta property="og:title" content="${esc(n.title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(ogImg)}"><meta property="og:url" content="${url}"><meta property="og:locale" content="pt_BR">
<meta name="twitter:card" content="summary_large_image">
<meta property="article:published_time" content="${n.date.toISOString()}">
${n.draft ? '<meta name="robots" content="noindex">' : ''}
<link rel="icon" href="${P}assets/favicon.ico" sizes="any"><link rel="icon" type="image/svg+xml" href="${P}assets/favicon.svg">
<link rel="manifest" href="${P}manifest.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700;800&display=swap">
<link rel="stylesheet" href="${P}styles.css">
<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>`;
  const main = `<main id="conteudo">
<section class="article-hero"><div class="wrap">
  <div class="crumb"><a href="${P}index.html">Início</a> / <a href="${P}noticias.html">Notícias</a> / <a href="${P}noticias.html?categoria=${enc(n.category)}">${esc(n.category)}</a></div>
  <div class="news-meta"><span class="tag">${esc(n.category)}</span><time datetime="${isoDay(n.date)}">${fmtDate(n.date)}</time></div>
  <h1>${esc(n.title)}</h1>
  ${n.summary ? `<p class="lede">${esc(n.summary)}</p>` : ''}
</div></section>
${n.image ? `<div class="wrap"><figure class="article-cover"><img src="${esc(rel(n.image, P))}" alt="${esc(n.imageAlt)}">${n.caption ? `<figcaption>${esc(n.caption)}</figcaption>` : ''}</figure></div>` : ''}
<div class="wrap"><article class="article-body">
${n.html}
${gallery}
${n.instagram ? `<p><a class="insta-link" href="${esc(n.instagram)}" target="_blank" rel="noopener">${ICONS.instagram} Ver esta publicação no Instagram</a></p>` : ''}
<div class="share">Compartilhar:
  <a href="https://wa.me/?text=${enc(n.title + ' ' + url)}" target="_blank" rel="noopener">${ICONS.whatsapp} WhatsApp</a>
  <a href="https://www.facebook.com/sharer/sharer.php?u=${enc(url)}" target="_blank" rel="noopener">${ICONS.facebook} Facebook</a>
  <a href="https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}" target="_blank" rel="noopener">${ICONS.linkedin} LinkedIn</a>
  <button type="button" data-copy-link>Copiar link</button>
</div>
<p><a class="btn btn-outline" href="${P}noticias.html">← Todas as notícias</a></p>
</article></div>
${related.length ? `<section class="section soft"><div class="wrap"><div class="section-head"><div class="eyebrow">Continue lendo</div><h2>Outras notícias</h2></div><div class="news-grid">${related.map(r => card(r, P)).join('\n')}</div></div></section>` : ''}
</main>`;
  return `<!doctype html>
<html lang="pt-BR">
<head>
${head}
</head>
<body>
${shell.skip}${prefixLinks(shell.header, P)}
${main}
${prefixLinks(shell.footer, P)}
<script src="${P}script.js"></script>
</body></html>`;
}

// Ajusta links relativos do cabeçalho/rodapé para páginas dentro de /noticias/
const prefixLinks = (html, P) => html.replace(/(href|src)="(?!https?:|mailto:|tel:|#|\/|data:)([^"]+)"/g, `$1="${P}$2"`);

// ---------- seções geradas ----------
function newsListSection(news) {
  const years = [...new Set(news.map(n => n.date.getUTCFullYear()))].sort((a, b) => b - a);
  const cats = CATEGORIES.filter(c => news.some(n => n.category === c)).concat([...new Set(news.map(n => n.category))].filter(c => !CATEGORIES.includes(c)));
  if (!news.length) return `<div class="empty"><div class="eyebrow">Publicações oficiais</div><h2>Primeiras publicações em breve.</h2><p>As notícias do Instituto aparecerão aqui assim que forem publicadas.</p></div>`;
  return `<div class="news-tools">
  <label class="search-wrap"><span class="skip">Buscar notícias</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input class="search-input" type="search" placeholder="Buscar por tema, projeto, local, parceiro..." data-news-search></label>
  <select class="filter-select" data-news-year aria-label="Filtrar por ano"><option value="">Todos os anos</option>${years.map(y => `<option>${y}</option>`).join('')}</select>
</div>
<div class="chips" role="group" aria-label="Filtrar por categoria"><button type="button" class="chip" data-news-cat="" aria-pressed="true">Todas</button>${cats.map(c => `<button type="button" class="chip" data-news-cat="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join('')}</div>
<p class="news-count" data-news-count aria-live="polite">${news.length} publicações</p>
<div class="news-grid" data-news-list>
${news.map(n => card(n, '')).join('\n')}
<div class="empty news-empty" data-news-empty hidden><h3>Nenhuma notícia encontrada</h3><p>Tente outra palavra ou remova os filtros.</p></div>
</div>
<div class="load-more" data-news-more hidden><button type="button" class="btn btn-outline">Carregar mais notícias</button></div>`;
}

function heroSlides(news) {
  if (!news.length) return '';
  const top = news.find(n => n.featured) || news[0];
  const picks = [top, ...news.filter(n => n !== top)].slice(0, 3);
  return picks.map((n, i) => `<article class="hc-slide hc-news${i === 0 ? ' is-active' : ''}" aria-roledescription="slide" aria-label="${i + 1} de ${picks.length + 1}">
    ${n.image ? `<img class="hc-bg" src="${esc(rel(n.image, ''))}" alt="" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}>` : ''}
    <div class="hc-shade"></div>
    <div class="wrap hc-inner">
      <div class="hc-copy">
        <div class="hc-kicker"><span class="hc-live">${i === 0 ? 'Em destaque' : 'Notícia'}</span><span>${esc(n.category)}</span><time datetime="${isoDay(n.date)}">${fmtDate(n.date)}</time></div>
        <h2><a href="noticias/${n.slug}.html">${esc(n.title)}</a></h2>
        ${n.summary ? `<p>${esc(n.summary)}</p>` : ''}
        <div class="hero-actions"><a class="btn hc-read" href="noticias/${n.slug}.html">Leia a notícia →</a><a class="btn btn-white-outline" href="noticias.html">Todas as notícias</a></div>
      </div>
    </div>
  </article>`).join('\n');
}

function homeSection(news) {
  if (!news.length) return '';
  const latest = news.slice(0, 6);
  return `<section class="home-news">
  <div class="wrap">
    <div class="section-head"><div><div class="eyebrow">Notícias</div><h2>Acontece no Instituto</h2><p class="lede">Encontros, parcerias e conquistas do Instituto, contados de perto.</p></div><a class="btn btn-outline" href="noticias.html">Ver todas as notícias →</a></div>
    <div class="news-grid home-news-list">
      ${latest.map(n => card(n, '')).join('\n')}
    </div>
    <div class="home-news-cta"><div><b>Quer acompanhar tudo?</b><span>Todas as ações ficam registradas na central de notícias, com busca por tema e por ano.</span></div><a class="btn btn-primary" href="noticias.html">Abrir a central de notícias</a></div>
  </div>
</section>`;
}

function newsStrip(news) {
  if (!news.length) return '';
  const items = news.slice(0, 6).map(n => `<a href="noticias/${n.slug}.html"><time datetime="${isoDay(n.date)}">${fmtDate(n.date)}</time>${esc(n.title)}</a>`).join('<span class="tk-sep" aria-hidden="true">•</span>');
  return `<div class="news-strip" role="region" aria-label="Últimas notícias"><div class="wrap news-strip-inner"><span class="news-strip-label">Últimas notícias</span><div class="tk"><div class="tk-move">${items}<span class="tk-sep" aria-hidden="true">•</span><span class="tk-dup" aria-hidden="true">${items.replace(/<a /g, '<a tabindex="-1" ')}</span></div></div><a class="news-strip-go" href="noticias.html">Ver todas →</a></div></div>`;
}

function sitemap(pages, news) {
  const urls = pages.map(p => `  <url><loc>${SITE_URL}/${p}</loc></url>`)
    .concat(news.filter(n => !n.draft).map(n => `  <url><loc>${SITE_URL}/noticias/${n.slug}.html</loc><lastmod>${isoDay(n.date)}</lastmod></url>`));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

function feed(news) {
  const items = news.filter(n => !n.draft).slice(0, 30).map(n => `<item><title>${esc(n.title)}</title><link>${SITE_URL}/noticias/${n.slug}.html</link><guid>${SITE_URL}/noticias/${n.slug}.html</guid><pubDate>${n.date.toUTCString()}</pubDate><category>${esc(n.category)}</category><description>${esc(n.summary)}</description></item>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Notícias — Instituto Humanora Brasília</title><link>${SITE_URL}/noticias.html</link><description>Notícias do Instituto Humanora Brasília</description><language>pt-BR</language>\n${items.join('\n')}\n</channel></rss>\n`;
}

// ---------- execução ----------
fs.rmSync(OUT, { recursive: true, force: true });
copyDir(ROOT, OUT);
const news = loadNews();

const listTpl = fs.readFileSync(path.join(OUT, 'noticias.html'), 'utf8');
const shell = {
  skip: (listTpl.match(/<a class="skip"[^>]*>.*?<\/a>/s) || [''])[0],
  header: (listTpl.match(/<header class="site-header">.*?<\/header>/s) || [''])[0],
  footer: (listTpl.match(/<footer class="footer">.*?<\/footer>/s) || [''])[0],
};

const pages = fs.readdirSync(OUT).filter(f => f.endsWith('.html') && !['obrigado.html', 'cursos.html'].includes(f)).sort((a, b) => (a === 'index.html' ? -1 : b === 'index.html' ? 1 : a.localeCompare(b)));
for (const f of fs.readdirSync(OUT).filter(f => f.endsWith('.html'))) {
  const p = path.join(OUT, f);
  let html = fs.readFileSync(p, 'utf8')
    .replace('<!-- NOTICIAS:LISTA -->', newsListSection(news))
    .replace('<!-- NOTICIAS:HOME -->', homeSection(news))
    .replace('<!-- NOTICIAS:SLIDES -->', heroSlides(news))
    .replace('<!-- NOTICIAS:FAIXA -->', newsStrip(news))
    .replaceAll('<!-- REDES:BOTOES -->', socialButtons())
    .replace(/(<div class="footer-brand">.*?<\/p>)(<\/div>)/s, `$1${footerSocial()}$2`);
  fs.writeFileSync(p, html);
}
// rodapé das notícias também com redes sociais
shell.footer = shell.footer.replace(/(<div class="footer-brand">.*?<\/p>)(<\/div>)/s, `$1${footerSocial()}$2`);

fs.mkdirSync(path.join(OUT, 'noticias'), { recursive: true });
for (const n of news) fs.writeFileSync(path.join(OUT, 'noticias', `${n.slug}.html`), articlePage(n, news, shell));

fs.writeFileSync(path.join(OUT, 'sitemap.xml'), sitemap(pages, news));
fs.writeFileSync(path.join(OUT, 'feed.xml'), feed(news));
fs.writeFileSync(path.join(OUT, 'noticias.json'), JSON.stringify(news.filter(n => !n.draft).map(n => ({ titulo: n.title, data: isoDay(n.date), categoria: n.category, resumo: n.summary, imagem: n.image, url: `/noticias/${n.slug}.html` })), null, 1));

console.log(`Site gerado em _site/ com ${news.length} notícia(s)${SHOW_DRAFTS ? ' (incluindo rascunhos)' : ''}.`);
