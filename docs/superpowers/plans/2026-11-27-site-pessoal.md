# Site pessoal: plano de implementação

> **Para agentes:** sub-skill obrigatório: superpowers:executing-plans (ou subagent-driven-development). Passos em checkbox (`- [ ]`).

**Objetivo:** site pessoal do Helder em Astro, PT/EN, publicado em https://heldersousa07.github.io via GitHub Actions, com testes Playwright + axe como vitrine.

**Arquitetura:** site estático em Astro. O conteúdo vem de três Content Collections em Markdown/MDX. As traduções da interface ficam num dicionário TS. Cada página é um `.astro` fino que monta componentes. O único JavaScript no cliente: filtros de conteúdo e botão Copiar.

**Stack:** Astro 7.x, TypeScript strict, @astrojs/mdx, @astrojs/sitemap, @astrojs/rss, Playwright, @axe-core/playwright, GitHub Actions (`withastro/action` + `actions/deploy-pages`).

**Spec:** briefing do Helder (fonte da verdade para textos, tokens e layout) + `docs/superpowers/specs/2026-11-27-site-pessoal-design.md`.

## Restrições globais
- Tokens exatos: `--papel #FAFAF7`, `--tinta #161A17`, `--floresta #2B5A44`, `--musgo #E3EBE4`, `--musgo-2 #EEF2EC`, `--cinza-2 #4B514B`, `--cinza-3 #7B8079`, `--linha #E4E6E0`, `--ambar #94701F`, `--ambar-fundo #F1EEE4`, `--spec-fundo #F2F3EE`.
- Fontes: Hanken Grotesk 300/400/500; IBM Plex Mono 400/500 só em rótulos, status, tipo, alternador de idioma e linha de comando.
- Proibido: gradientes, sombras decorativas, CAIXA ALTA (inclusive `text-transform`), numeração 01/02, "→" em botões, animações de entrada. Única animação: o cursor do hero (steps, ~1.1s), desligada com `prefers-reduced-motion`.
- Nada da empresa atual (nome, projetos internos, dados, telas).
- Nenhum segredo commitado. Nenhum push e nenhuma mudança no GitHub sem confirmação do Helder.
- Linhas de texto com menos de 80 caracteres (`max-width: 68ch`), contraste AA, foco visível, sem rolagem horizontal a partir de 360px.
- Placeholders começam com `PENDENTE:` e são listados no README.
- Cada tarefa termina com `npm run build` e `npm test` verdes e um commit local.

## Foco de revisão
1. Viewport de 360px: nenhuma página com rolagem horizontal. Teste `sem-overflow` percorre todas as rotas (Tarefa 2, cresce a cada tarefa).
2. Filtro sem resultado (ex.: tipo=reel + um tema sem reels): mostra "Nada por aqui ainda." em vez de lista vazia (Tarefa 6).
3. Copiar sem permissão de área de transferência: o botão mostra "Não foi possível copiar" e não quebra a página (Tarefa 6).
4. URL com filtro inválido (`?tipo=xyz`): cai em "Todos" (Tarefa 6).
5. Item de conteúdo sem versão EN, aberto a partir de `/en/content`: leva à página PT, sem 404 (Tarefa 6).

---

### Tarefa 1: limpar o repositório antigo
- [x] Clonar no diretório do projeto, `git rm -r .`, configurar identidade local com o e-mail noreply do GitHub.
- [ ] Commit: `chore: remove site antigo` (inclui spec e plano).

### Tarefa 2: esqueleto, tokens, layout, cabeçalho, 404

**Arquivos:** `package.json`, `astro.config.mjs`, `tsconfig.json`, `.gitignore`, `src/styles/tokens.css`, `src/styles/global.css`, `src/i18n/ui.ts`, `src/layouts/Base.astro`, `src/components/Header.astro`, `src/pages/index.astro`, `src/pages/en/index.astro`, `src/pages/404.astro`, `playwright.config.ts`, `tests/e2e/base.spec.ts`, `tests/e2e/rotas.ts`.

**Interfaces produzidas:**
- `type Lang = 'pt' | 'en'`; `t(lang: Lang, chave: keyof typeof ui.pt): string`.
- `rota(lang: Lang, pagina: 'home' | 'projetos' | 'conteudo', slug?: string): string`. Exemplos: pt → `/`, `/projetos/`, `/conteudo/x/`; en → `/en/`, `/en/projects/`, `/en/content/`.
- `Base.astro` props: `{ lang: Lang; titulo: string; descricao: string; alternativa?: string }` (`alternativa` = URL da outra língua, usada no alternador e no hreflang).
- `tests/e2e/rotas.ts` exporta `ROTAS: string[]`, que cada tarefa estende.

- [ ] Testes em `base.spec.ts`: o cabeçalho mostra "Helder Sousa" e os links Sobre, Projetos, Conteúdo; o alternador em `/` leva a `/en/` e vice-versa; `<html lang>` é `pt-BR` / `en`; `/nao-existe` mostra a 404 com link para a home; `sem-overflow`: para cada rota em `ROTAS`, a 360px, `scrollWidth <= clientWidth`; axe sem violações em cada rota.
- [ ] Rodar e confirmar que falha (o projeto ainda não existe).
- [ ] Criar o projeto Astro (template mínimo), i18n `{ defaultLocale: 'pt', locales: ['pt','en'], routing: { prefixDefaultLocale: false } }`, `site: 'https://heldersousa07.github.io'`, fontes servidas pelo próprio site pela API de fontes do Astro (provedor Google). Implementar tokens, layout, cabeçalho (ponto verde no nome; "pt / en" em mono verde, com o idioma ativo marcado por `aria-current`) e 404. Scripts: `dev`, `build`, `preview`, `test` (Playwright com `webServer: npm run preview`).
- [ ] Rodar build e testes; confirmar que passam.
- [ ] Commit `feat: esqueleto astro com tokens e cabeçalho`.

### Tarefa 3: hero PT/EN
**Arquivos:** `src/components/Hero.astro`, `src/components/Spec.astro`, `public/img/foto-placeholder.svg`, `tests/e2e/hero.spec.ts`.
**Consome:** `t`, `Base`.
- [ ] Testes: `/` tem h1 "Testo IA." e o texto "e uso IA para testar"; `/en/` tem "I test AI." e "and use AI to test"; o botão "Ver meu trabalho" aponta para `#projetos` e "Aprender comigo" para `/conteudo/`; o spec lista 3 linhas (2 com `pass`, 1 com `run`); com `reducedMotion: 'reduce'`, o `animation-name` computado do cursor é `none`; a 360px, a ordem visual é título → foto → spec.
- [ ] Implementar conforme o briefing (grade 1.75fr/1fr com linha fina; 64px/44px; cursor em bloco animado por `steps`). A foto é um placeholder SVG com texto `PENDENTE: foto`.
- [ ] Build e testes verdes. Screenshots a 360px e 1280px, com crítica. Commit.

### Tarefa 4: coleções e conteúdo de exemplo
**Arquivos:** `src/content.config.ts`, `src/content/projetos/{pt,en}/*.md`, `src/content/conteudo/*.{md,mdx}`, `src/content/conteudo/en/` (vazio, com `.gitkeep`), `src/content/experiencia/*.md`, `tests/unit/colecoes.test.ts` (verificação simples via `astro check` + build).
**Produz (schemas zod):**
- `projetos`: `titulo, resumo, status: 'publicado'|'em-construcao', categoria: 'caso-real'|'laboratorio', metricas?: {valor, legenda}[], stack: string[], links?: {repo?, video?, linkedin?}, ordem: number, rascunho: boolean`. O id (nome do arquivo) é o slug; o mesmo nome de arquivo em `pt/` e `en/` liga as duas versões.
- `conteudo`: `tipo: 'artigo'|'guia'|'prompt'|'reel', titulo, resumo, temas: string[], data: Date, leitura?: string, duracao?: string, idioma: 'pt'|'en', instagram?: url, capa?: image(), rascunho: boolean`. Validação: `reel` exige `instagram` e `capa`.
- `experiencia`: `empresa, cargo: {pt,en}, inicio: string, fim?: string, bullets: {pt: string[], en: string[]}, ordem`.
- [ ] Teste: o build falha com um reel sem `instagram` (verificar uma vez à mão e anotar no commit); `astro check` sem erros.
- [ ] Conteúdo de exemplo, todo com `rascunho: true`: 1 projeto publicado (agente de casos de teste, métricas "1 dia / antes, 3 a 4 dias" e "~2× / cobertura", sem mencionar empresa), 2 em construção (bugs padronizados com LLM; avaliação de chatbot com golden dataset e LLM as judge), 1 prompt, 1 guia, 1 reel; experiência com datas `PENDENTE`. A empresa atual aparece só como "PENDENTE: nome da empresa"; o Helder decide o que mostrar.
- [ ] Build verde. Commit.

### Tarefa 5: projetos
**Arquivos:** `src/components/ProjetosSecao.astro`, `src/components/StatusTag.astro`, `src/pages/projetos/index.astro`, `src/pages/projetos/[slug].astro`, `src/pages/en/projects/index.astro`, `src/pages/en/projects/[slug].astro`, `src/lib/projetos.ts`, `tests/e2e/projetos.spec.ts`.
**Produz:** `projetosPorLang(lang: Lang): Promise<Projeto[]>` (a versão EN quando existe, senão a PT; ordenados por `ordem`).
- [ ] Testes: a home mostra o publicado no bloco em destaque com "✓ publicado" e as duas métricas, e os 2 "◷ em construção" na coluna estreita; a página do projeto tem as seções nesta ordem: Problema, O que fiz e resultado, Versão pública e repositório, Como testo a própria IA, Vídeo, Post no LinkedIn (EN: Problem, What I did and the result, Public version and repo, How I test the AI itself, Video, LinkedIn post); seções sem dado mostram `PENDENTE` só em rascunhos. Rotas novas entram em `ROTAS`.
- [ ] Implementar. As seções do corpo vêm de headings `##` fixos no Markdown, e o layout verifica a ordem.
- [ ] Build, testes, screenshots, crítica. Commit.

### Tarefa 6: conteúdo com filtros e Copiar
**Arquivos:** `src/components/ConteudoLista.astro`, `src/components/Filtros.astro`, `src/components/CopiarBotao.astro`, `src/components/Reel.astro`, `src/pages/conteudo/index.astro`, `src/pages/conteudo/[slug].astro`, `src/pages/en/content/index.astro`, `src/pages/en/content/[slug].astro` (só para itens com versão EN), `tests/e2e/conteudo.spec.ts`.
- [ ] Testes: o filtro "Prompts" deixa só itens com tipo prompt e grava `?tipo=prompt` na URL; abrir a URL com `?tipo=prompt` já vem filtrado; `?tipo=xyz` mostra "Todos"; um filtro sem resultado mostra "Nada por aqui ainda."; o filtro ativo tem `aria-pressed="true"` e fundo tinta; Copiar na página do prompt põe o corpo inteiro do prompt na área de transferência (`context.grantPermissions(['clipboard-read','clipboard-write'])`) e mostra "Copiado"; sem permissão, mostra "Não foi possível copiar"; `/en/content` mostra "Content in Portuguese" e links para `/conteudo/<slug>/`; o reel mostra a capa como link para o Instagram, sem nenhum iframe e sem script do instagram.com. A home mostra os 3 últimos conteúdos.
- [ ] Implementar: linhas com tipo em mono verde, título e ação ("⧉ copiar", "8 min", "▶ 0:58"). O texto copiado vem de um `<template>` com o corpo cru do prompt.
- [ ] Build, testes, screenshots, crítica. Commit.

### Tarefa 7: sobre, experiência, contato
**Arquivos:** `src/components/Sobre.astro`, `src/components/Experiencia.astro`, `src/components/Contato.astro`, `public/cv/cv-pt.pdf` e `public/cv/cv-en.pdf` (PDF placeholder de 1 página escrito "PENDENTE"), `tests/e2e/home.spec.ts`.
- [ ] Testes: a home tem as seções na ordem hero, projetos, conteúdos, sobre (`id="sobre"`), experiência, contato; a linha do tempo é uma `<ol>` com itens em ordem decrescente; os links de contato são LinkedIn (PENDENTE), GitHub (`https://github.com/HelderSousa07`) e Instagram (`https://instagram.com/heldersousa.ia`); os CVs PT e EN respondem 200 com `application/pdf`; a EN mostra cargos e bullets em inglês.
- [ ] Implementar. Build, testes, screenshots. Commit.

### Tarefa 8: CI com Playwright + axe
**Arquivos:** `.github/workflows/deploy.yml`, `tests/e2e/a11y.spec.ts` (consolida o axe para todas as `ROTAS`).
- [ ] Job `test`: checkout, setup-node 24, `npm ci`, `npx playwright install --with-deps chromium`, `npm run build`, `npm test`, upload do relatório quando falhar. Jobs `build` (`withastro/action`) e `deploy` (`actions/deploy-pages`) dependem de `test`. Gatilho: push em `master` e `workflow_dispatch`. Permissões mínimas (`contents: read`, `pages: write`, `id-token: write`).
- [ ] Validar a sintaxe localmente (`npx action-validator` ou leitura atenta). Commit.

### Tarefa 9: deploy (pede confirmação)
- [ ] Pedir confirmação ao Helder para: (a) mudar a fonte do Pages para "GitHub Actions" (`gh api -X PUT repos/HelderSousa07/HelderSousa07.github.io/pages -f build_type=workflow`); (b) fazer o push na `master`, que apaga o site antigo.
- [ ] Depois do sim: push, acompanhar o workflow uma vez até terminar, abrir o site publicado e conferir.

### Tarefa 10: SEO, RSS, llms.txt, revisão final
**Arquivos:** `src/pages/rss.xml.ts`, `src/pages/llms.txt.ts`, `public/og-default.png`, `README.md`, `tests/e2e/seo.spec.ts`.
- [ ] Testes: cada rota tem `<title>` e `meta description` únicos, `og:title`, `og:image`, `link rel="alternate" hreflang` pt-BR/en/x-default nas páginas com par; `/rss.xml` é XML válido com os itens de conteúdo; `/sitemap-index.xml` existe; `/llms.txt` lista os conteúdos.
- [ ] README: como rodar, testar e publicar; decisões em linguagem simples; seção "Domínio próprio" (criar `public/CNAME` com o domínio e configurar o DNS; o arquivo não é criado agora); lista de `PENDENTE`.
- [ ] Lighthouse (mobile e desktop) no site publicado, meta 95+ em tudo; screenshots finais a 360px e 1280px; crítica. Commit e push (com confirmação).
