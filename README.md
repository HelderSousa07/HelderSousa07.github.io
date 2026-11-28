# helder.dev

Meu site pessoal: https://heldersousa07.github.io

Ele tem dois públicos: quem está recrutando (quem eu sou, resultados, experiência, projetos, CV) e quem está aprendendo QA com IA (artigos, guias, prompts e Reels). A parte de carreira também existe em inglês, em `/en/`.

## Como rodar

Precisa de Node 24.

```powershell
npm ci
npm run dev
```

O site abre em http://localhost:4321.

## Como testar

```powershell
npx playwright install chromium
npm run build
npm test
```

Os testes (Playwright + axe) abrem cada página do site e verificam:

- **Navegação:** cabeçalho, troca de idioma e página 404.
- **Filtros e Copiar:** filtros de conteúdo e o botão Copiar dos prompts.
- **Leiaute:** ordem das seções e ausência de rolagem lateral em 360px.
- **Acessibilidade:** regras WCAG A/AA.
- **SEO:** título e descrição únicos, Open Graph, hreflang, RSS, sitemap e `llms.txt`.

## Como publicar

Um push na `master` dispara o workflow [deploy.yml](.github/workflows/deploy.yml). Primeiro ele roda os testes, depois faz o build e publica no GitHub Pages. Se algum teste falhar, nada é publicado e o relatório do Playwright fica nos artefatos da execução. Pull requests rodam só os testes.

No GitHub, a origem do Pages precisa estar em "GitHub Actions" (Settings → Pages → Build and deployment → Source).

## Onde mexer

| Quero mudar… | Arquivo |
|---|---|
| Cores, fontes e espaçamentos | `src/styles/tokens.css` |
| Textos de menu e descrição do site | `src/i18n/ui.ts` |
| Links de contato e caminhos dos CVs | `src/data/contato.ts` |
| Projetos | `src/content/projetos/pt/*.md` e `en/*.md` |
| Artigos, guias, prompts e Reels | `src/content/conteudo/*.md` |
| Experiência | `src/content/experiencia/*.md` |
| Foto | `src/assets/foto-helder.jpg` (retrato 4:5) |
| CVs | `public/cv/helder-sousa-cv-pt.pdf` e `-en.pdf` |
| Imagem de prévia dos links | `public/og.png`, gerada por `scripts/gerar-og.mjs` |

Um conteúdo novo é só um arquivo `.md` em `src/content/conteudo/` com os campos `tipo`, `titulo`, `resumo`, `temas` e `data`. Um Reel também precisa de `instagram`, `capa` e `duracao`, senão o build falha de propósito.

Para gerar de novo a imagem de prévia (depois de trocar a foto, por exemplo), use dois terminais. No primeiro:

```powershell
npm run build
```

```powershell
npx astro preview
```

E no segundo:

```powershell
node scripts/gerar-og.mjs
```

## Decisões, em poucas palavras

- **Astro gera HTML estático.** O site não tem servidor nem banco de dados. Só há JavaScript em três lugares: os filtros, o botão Copiar e o cursor piscando, que é só CSS.
- **O conteúdo é escrito em Markdown com schema.** Cada tipo de conteúdo tem campos obrigatórios conferidos no build. Por exemplo, um Reel sem link do Instagram não chega a ser publicado.
- **Os filtros guardam o estado na URL** (`?tipo=prompt&tema=rag`). Dá para compartilhar o link já filtrado. Sem JavaScript, a lista aparece inteira.
- **O Reel é publicado como capa e link, sem embed do Instagram.** O embed pesa e rastreia o visitante, e a capa leve mantém o Lighthouse alto.
- **As fontes ficam no próprio site.** A Fonts API do Astro baixa as fontes no build, então nenhuma requisição vai para o Google.
- **Os testes vêm antes do deploy.** O site só vai ao ar se os testes E2E e de acessibilidade passarem.
- **Tema escuro automático.** Segue a preferência do sistema (`prefers-color-scheme`), sem botão. A paleta escura fica em `src/styles/tokens.css`, e os testes rodam o axe nas duas paletas.
- **Rascunhos (`rascunho: true`) aparecem no site, mas ficam fora do RSS, do sitemap e do `llms.txt`.** As páginas também levam `noindex`, para o Google não indexar.
- **Ajustei dois tons de cor para passar no contraste AA.** `--cinza-3` foi de #7B8079 para #696D67, e `--ambar` de #94701F para #85651C.

## Domínio próprio (opcional, ainda não feito)

Para usar um domínio como `helder.dev`:

1. Crie o arquivo `public/CNAME` com uma linha só, contendo o domínio (por exemplo, `helder.dev`).
2. No provedor do domínio, aponte o DNS para o GitHub Pages: registros `A` para os IPs da [documentação do GitHub](https://docs.github.com/pages/configuring-a-custom-domain-for-your-github-pages-site) ou um `CNAME` de `www` para `heldersousa07.github.io`.
3. Em `astro.config.mjs`, troque `site` pelo novo endereço.
4. Em Settings → Pages, marque "Enforce HTTPS".

## O que ainda é provisório (`PENDENTE`)

Tudo que aparece como `PENDENTE` no site, ou está marcado com `rascunho: true`, está esperando o texto ou arquivo real.

- **Sobre mim:** o parágrafo pessoal, em `src/components/Sobre.astro`.
- **LinkedIn:** a URL, em `src/data/contato.ts` (enquanto estiver vazia, aparece como PENDENTE). O e-mail é opcional: vazio, ele não aparece.
- **CVs:** os dois PDFs em `public/cv/` são de exemplo.
- **Experiência:** datas, empresas e bullets em `src/content/experiencia/`. Decida se o nome da empresa atual aparece. Hoje não aparece.
- **Projetos:** os textos dos 3 projetos, em PT e EN, além dos links de repositório, vídeo e LinkedIn de cada um.
- **Conteúdos de exemplo:**
  - o prompt e o guia precisam do texto real;
  - o Reel precisa da URL do post, da capa real (em `src/content/conteudo/capas/`) e da duração.
- **`rascunho: true`:** troque para `false` (ou apague a linha) quando o texto for o definitivo.
