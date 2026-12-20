# Guia rápido — Site do Instituto Humanora Brasília

## Parte 1. Colocar o site no ar (uma vez só, cerca de 30 minutos)

Tudo gratuito. Você vai precisar de um e-mail.

1. **Crie uma conta no GitHub** em https://github.com/signup (é onde o site fica guardado).
2. **Crie um repositório**: no GitHub, clique em **New repository**, nome `site-humanora`, marque **Private** e clique em **Create repository**.
3. **Envie os arquivos**: na página do repositório, clique em **uploading an existing file** e arraste **todo o conteúdo** da pasta do site (não a pasta em si, e sem as pastas `node_modules` e `_site`, se existirem). Clique em **Commit changes**.
4. **Painel**: o arquivo `admin/config.yml` já aponta para `institutohumanorabrasilia/site-humanora`. Se você usar outro nome de repositório, troque ali.
5. **Crie uma conta no Netlify** em https://app.netlify.com/signup usando **Sign up with GitHub**.
6. No Netlify: **Add new site → Import an existing project → GitHub** e escolha `site-humanora`. Não mude nada e clique em **Deploy**. Em 1 ou 2 minutos o site está no ar num endereço tipo `nome.netlify.app`.
7. **Crie a chave de acesso do painel (uma vez só)**: o painel (Sveltia CMS) entra com um token do GitHub, sem configurar nada no Netlify.
   - No GitHub, abra https://github.com/settings/personal-access-tokens/new (Fine-grained token).
   - Nome: `Painel do site`. Validade: 1 ano (anote a data para renovar).
   - Em **Repository access**, escolha **Only select repositories** → `site-humanora`.
   - Em **Permissions → Repository permissions**, coloque **Contents: Read and write**.
   - Clique em **Generate token** e copie o código (ele só aparece uma vez). Guarde num gerenciador de senhas. Não envie esse código para ninguém.
8. **Formulário de propostas**: no Netlify, **Forms → Enable form detection** e faça um novo deploy (**Deploys → Trigger deploy**). As propostas chegarão no painel do Netlify, e você pode ativar aviso por e-mail em **Forms → Form notifications**.
9. **(Recomendado) Domínio próprio**: registre `institutohumanora.org.br` (ou similar) no https://registro.br (cerca de R$ 40/ano) e conecte em **Domain management → Add a domain** no Netlify. O certificado de segurança (cadeado) é gratuito e automático.

## Parte 2. Publicar uma notícia (2 minutos)

1. Acesse `seusite/admin` (ex.: `https://www.institutohumanora.org.br/admin`) clique em **Entrar Usando Token de Acesso** e cole o token criado no passo 7. O navegador lembra o login nas próximas vezes.
2. Clique em **Notícias → Nova Notícia**.
3. Preencha: **Título**, **Data**, **Categoria**, **Resumo** (1 ou 2 frases) e envie a **Foto principal** (pode ser a mesma do Instagram).
4. Escreva o **Texto**. Dá para usar negrito, títulos, listas, citações e links.
5. Opcional: adicione mais fotos em **Galeria**, cole o **link do post do Instagram**, ou marque **Destacar na página inicial**.
6. Clique em **Publicar → Publicar agora**. Em cerca de 1 minuto a notícia aparece no site, na página inicial e na busca.

Dicas:
- Para guardar sem publicar, marque **Salvar como rascunho**.
- Para corrigir algo, abra a notícia no painel, altere e publique de novo.
- Fotos muito grandes deixam o site lento: prefira imagens com até 2 MB.
- Em **Configurações do site** você coloca os links do Instagram, Facebook, WhatsApp etc. Eles aparecem no rodapé de todas as páginas.

## Fluxo sugerido com o Instagram
Publicou no Instagram → copie o link do post → abra o painel → crie a notícia com a mesma foto, um texto um pouco mais completo e cole o link do post. Assim o site vira o arquivo oficial de tudo o que o Instituto faz.
