# Instituto Humanora Brasília — V13 (central de notícias)

## O que mudou em relação à V12
- **Central de notícias** (`noticias.html`): lista com foto, data e categoria, busca por palavra, filtro por categoria e por ano, "carregar mais".
- **Página própria para cada notícia** (`/noticias/...html`): foto de capa, texto, galeria com ampliação, link do post no Instagram, botões de compartilhar (WhatsApp, Facebook, LinkedIn, copiar link) e "outras notícias".
- **Página inicial** ganhou a seção "Acontece no Instituto" com a notícia em destaque e as 3 mais recentes.
- **Painel de publicação** em `/admin` (Decap CMS, gratuito): publicar notícias e editar redes sociais sem mexer em código.
- **Visual das páginas internas corrigido**: formulário, documentos, transparência, atuação, valores e blocos de texto estavam sem estilo na V12.
- Animações suaves ao rolar, menu destacando a página atual, logo do rodapé legível.
- SEO: sitemap e feed RSS gerados automaticamente, dados estruturados de notícia, prévia bonita ao compartilhar links.
- A capa (hero) e o logo foram preservados.

## Estrutura
- `content/noticias/` — uma notícia por arquivo `.md` (criadas pelo painel).
- `content/configuracoes.json` — endereço do site e redes sociais.
- `assets/noticias/` — fotos enviadas pelo painel.
- `scripts/build.mjs` — gera o site final em `_site/` (o Netlify roda sozinho a cada publicação).
- `admin/` — painel de publicação.

## Testar no computador (opcional)
`npm install` e depois `npm run preview` (abre o site com rascunhos em http://localhost:3000).

## Publicar
Veja o passo a passo em `GUIA-DE-PUBLICACAO.md`.

## Otimização (V13.2)
- Repetições retiradas: valores e "O que nos move" saíram da página inicial (já estão nos pilares e na página O Instituto); os cartões "Quer ser parceiro?/Apoie" saíram porque a faixa de Parcerias já tem os mesmos botões; seção "Políticas" (Transparência), cartão "Próximas etapas" (Documentos), bloco duplicado em Projetos e a seção final de Notícias foram enxugados.
- Menu: "Parcerias" agora leva à página Apoie/Parcerias; o botão verde continua levando ao formulário.
- Desempenho: fotos recomprimidas (capa de 296 KB para 126 KB), fonte carregada em paralelo, imagens e páginas sem uso removidas (cursos.html, config.js e 7 imagens antigas).
