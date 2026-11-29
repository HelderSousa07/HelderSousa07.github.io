# Repaginada do helder.dev: plano de implementação

> **Para agentes:** SUB-SKILL OBRIGATÓRIA: use superpowers:subagent-driven-development (recomendado) ou superpowers:executing-plans para executar tarefa por tarefa. Os passos usam checkbox (`- [ ]`).

**Objetivo:** Levar o site ao layout J2 (claro) / J3 (escuro): nova home de 8 seções, página Estudos, tema com botão, Bricolage Grotesque, e posicionamento "QA Engineer | AI QA" sem "QA Lead" em lugar nenhum.

**Arquitetura:** Astro 7 estático, componentes `.astro` por seção da home, todos parametrizados por `lang` (padrão do projeto: objeto `tx = {pt, en}[lang]`). Tokens de cor com `light-dark()` num único `tokens.css`; o tema escolhido vai em `<html data-tema>` por um script inline no `<head>`. Conteúdo novo (projeto menuqa, Estudos) entra pelas Content Collections, nunca hardcoded na página.

**Stack:** Astro 7 (Content Collections, Fonts API, `astro:assets`), CSS puro, Playwright + @axe-core/playwright, sharp (já instalado) para o recorte da foto.

**Spec:** `docs/superpowers/specs/2026-11-29-repaginada-design.md`. Vocabulário: `GLOSSARY.md`. Referência visual: `docs/mockups/j2-bricolage.html` (claro) e `docs/mockups/j3-escuro.html` (escuro). Leia os três antes da primeira tarefa; o CSS das seções sai do mockup J2 e as cores escuras do J3.

## Restrições globais

- Nunca "QA Lead" como cargo, em lugar nenhum: site, CVs, `og.png`, textos de autor, metadados. Liderança só como bullet: "liderança técnica de 6 QAs".
- "SIDIA" aparece só na Experiência (`#experiencia` / `#experience`). Nunca em projetos, conteúdos, RSS, llms.txt. Nunca nome de cliente ("ecossistema Google" fica fora).
- Não inventar fatos. O que o Helder não deu vira `PENDENTE` (EN: `PENDING`).
- Frase de contato, exata: PT "Aberto a conversas sobre vagas de QA Engineer Sênior e AI QA, remotas ou híbridas." / EN "Open to conversations about Senior QA Engineer and AI QA roles, remote or hybrid."
- Cargo do hero, exato: "QA Engineer · AI QA · Manaus".
- Fontes: Bricolage Grotesque (texto e títulos) e JetBrains Mono (código e etiquetas), servidas pelo próprio site via Fonts API.
- Cinza neutro; cor só em resultado de teste (`--verde` passou, `--verm` reprovou). "Em construção" é neutro.
- Títulos de seção até 42px (`clamp(30px,3.3vw,42px)`); nome do hero até 180px (`min(14vw,180px)`).
- URLs atuais não mudam. Rotas novas: `/estudos/` e `/en/studies/`.
- Sem dependência nova. Sem commit em `master` (push em master publica o site): tudo na branch `repaginada`.
- Toda rota pública entra em `tests/e2e/rotas.ts` (overflow a 360px + axe claro + axe escuro).
- Commits em português, no estilo do histórico (`feat: ...`), terminando com a linha `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Foco de revisão

1. **Tema salvo × sistema:** quem escolheu claro com o sistema em escuro deve ver claro já no primeiro pixel, em qualquer página, sem piscar. Teste na Tarefa 1 (`tema escolhido vence o do sistema e não pisca`).
2. **Nome do hero entre 760px e 1100px** (em aberto na spec): o nome não pode estourar a largura nem a foto cobrir a frase e os botões. Teste na Tarefa 4 (`hero a 1000px: nome inteiro e botões clicáveis`).
3. **Contraste do cinza claro:** o `--cinza-2` do mockup (#8a8c8f) reprova AA em fundo branco. Valores fixados na Tarefa 1; o axe nos dois temas cobre todas as rotas.
4. **Rascunho exposto na home:** hoje 3 dos 4 Conteúdos são `rascunho: true` com texto de exemplo (guia golden dataset, prompt de cenários, reel). A home é o que o recrutador vê: nenhum link da home pode levar a página `noindex`. Passo de Comece aqui cujo conteúdo é rascunho aparece sem link, como "em breve". Teste na Tarefa 7 (`home não linka rascunho`).
5. **"QA Lead" sobrando em algum canto** (título, `og.png`, CV, RSS, llms.txt). Teste de varredura na Tarefa 10.

---

### Tarefa 0: Branch

- [ ] **Passo 1:** `git switch -c repaginada`. Commite antes o que já existe solto e pertence ao trabalho: `GLOSSARY.md`, `docs/mockups/`, a spec e este plano (`docs: spec, mockups e plano da repaginada`).
- [ ] **Passo 2:** `npm run build && npx playwright test`. Esperado: tudo verde (linha de base). Se algo falhar aqui, pare e reporte: não é desta mudança.

---

### Tarefa 1: Tokens, fontes e botão de tema

**Arquivos:**
- Modificar: `src/styles/tokens.css`, `src/styles/global.css`, `astro.config.mjs` (array `fonts`), `src/layouts/Base.astro`, `src/components/Header.astro`
- Criar: `src/components/TemaBotao.astro`
- Modificar (troca de nomes de variável): todos os `.astro`/`.css` em `src/` que usam os tokens antigos
- Teste: `tests/e2e/tema.spec.ts`

**Interfaces:**
- Produz: tokens `--fundo --folha --tinta --cinza --cinza-2 --linha --verde --verde-fundo --verm --verm-fundo --largura --margem --raio`; variáveis de fonte `--fonte-texto` (Bricolage) e `--fonte-mono` (JetBrains Mono); `<TemaBotao lang />`; atributo `html[data-tema="claro"|"escuro"]`; chave `localStorage` `tema`.

- [ ] **Passo 1: Escrever os testes que falham** em `tests/e2e/tema.spec.ts`:

```ts
test('fonte do texto é Bricolage Grotesque', async ({ page }) => {
  await page.goto('/');
  expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toContain('Bricolage Grotesque');
});

test('botão troca o tema e lembra a escolha entre páginas', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const botao = page.getByRole('banner').getByRole('button', { name: 'Tema escuro' });
  await expect(botao).toHaveAttribute('aria-pressed', 'false');
  await botao.click();
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'escuro');
  await expect(botao).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/projetos/');
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'escuro');
  const fundo = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const [r, g, b] = fundo.match(/\d+/g)!.map(Number);
  expect(r + g + b).toBeLessThan(150);
});

test('tema escolhido vence o do sistema e não pisca', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addInitScript(() => localStorage.setItem('tema', 'claro'));
  await page.goto('/', { waitUntil: 'commit' });
  // o atributo já está no <html> antes de qualquer CSS de componente pintar
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'claro');
  const fundo = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(fundo.match(/\d+/g)!.map(Number).reduce((a, b) => a + b)).toBeGreaterThan(600);
});

test('botão de tema em inglês', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.getByRole('banner').getByRole('button', { name: 'Dark theme' })).toBeVisible();
});
```

- [ ] **Passo 2:** `npx playwright test tema` → FALHA (sem botão, fonte Hanken).
- [ ] **Passo 3: Fontes.** Em `astro.config.mjs`, troque Hanken Grotesk por `Bricolage Grotesque` (`--fonte-texto`, pesos `[300, 400, 500, 600, 650, 700]`, fallbacks `['system-ui','sans-serif']`) e IBM Plex Mono por `JetBrains Mono` (`--fonte-mono`, `[400, 500]`). Se a Fonts API do provider Google aceitar eixo variável (`weights: ['300 800']`), prefira assim. O `Base.astro` já usa as duas variáveis; mantenha `preload` só na do texto.
- [ ] **Passo 4: Tokens.** Reescreva `tokens.css` com um bloco só, usando `light-dark(claro, escuro)`:

| token | claro | escuro |
|---|---|---|
| `--fundo` | `#f1f1ef` | `#161718` |
| `--folha` | `#ffffff` | `#1f2022` |
| `--tinta` | `#161617` | `#ececea` |
| `--cinza` | `#5b5d60` | `#a7a9ac` |
| `--cinza-2` | `#6b6d70` | `#8d9094` |
| `--linha` | `#d9d9d6` | `#2e3033` |
| `--verde` | `#1e7a4c` | `#6fcf9a` |
| `--verde-fundo` | `#e4f1ea` | `#16291f` |
| `--verm` | `#bf3622` | `#f2907b` |
| `--verm-fundo` | `#f8e6e2` | `#351d18` |

`--cinza-2` foi escurecido em relação aos mockups (#8a8c8f / #808387) para passar AA (4.5:1) sobre `--fundo` e `--folha`. `--largura: 1200px`, `--margem: clamp(20px,4vw,40px)`, `--raio` mantém. Regras de tema:

```css
:root { color-scheme: light dark; }
:root[data-tema='claro'] { color-scheme: light; }
:root[data-tema='escuro'] { color-scheme: dark; }
```

- [ ] **Passo 5: Renomear os tokens antigos** em `src/` nesta ordem (a ordem importa: `--cinza-2` muda de papel):
  1. `--cinza-2` → `--cinza`
  2. `--cinza-3` → `--cinza-2`
  3. `--papel` → `--fundo`
  4. `--floresta` → `--tinta`
  5. `--musgo`, `--musgo-2`, `--spec-fundo`, `--ambar-fundo` → `--folha`
  6. `--ambar` → `--cinza`

  `--floresta` era o acento verde de links e rótulos; agora é tinta (cor só em resultado). Depois disso, `grep -rE "floresta|musgo|ambar|papel|spec-fundo|cinza-3" src` não acha nada.
- [ ] **Passo 6: Script anti-pisca.** No `<head>` do `Base.astro`, antes de qualquer CSS, um `<script is:inline>` que lê `localStorage.getItem('tema')` e, se for `claro` ou `escuro`, grava em `document.documentElement.dataset.tema`. Envolva em `try` (localStorage bloqueado não pode quebrar a página).
- [ ] **Passo 7: `TemaBotao.astro`.** `<button type="button" aria-pressed>` com rótulo fixo "Tema escuro" / "Dark theme" (o estado vai no `aria-pressed`, não no texto) e um ícone sol/lua em SVG `aria-hidden`. No clique: tema efetivo = `dataset.tema` ou, sem ele, `matchMedia('(prefers-color-scheme: dark)')`; inverte, grava em `dataset.tema` e `localStorage`, atualiza `aria-pressed`. No load, sincroniza `aria-pressed` com o tema efetivo. Coloque no `Header.astro` atual, ao lado do pt/en.
- [ ] **Passo 8:** `npm run build && npx playwright test`. Esperado: `tema.spec` passa; axe claro e escuro passam em todas as ROTAS. Testes de layout antigos (hero, home) podem continuar passando; os que falharem só por cor/fonte, corrija agora.
- [ ] **Passo 9:** Commit `feat: tema claro e escuro com botão, Bricolage e JetBrains Mono`.

---

### Tarefa 2: Estudos (coleção, rota e página)

**Arquivos:**
- Modificar: `src/content.config.ts`, `src/i18n/ui.ts`, `tests/e2e/rotas.ts`
- Criar: `src/content/estudos/pt.md`, `src/content/estudos/en.md`, `src/pages/estudos.astro`, `src/pages/en/studies.astro`, `src/components/EstudosPagina.astro`
- Teste: `tests/e2e/estudos.spec.ts`

**Interfaces:**
- Produz: coleção `estudos` (ids `pt`, `en`) com schema `{ titulo: string, resumo: string, atualizado: z.coerce.date(), agora: string[] }` e corpo em Markdown; `Pagina` ganha `'estudos'` com caminhos `/estudos/` e `/en/studies/`; `rota(lang,'estudos')`.

- [ ] **Passo 1: Teste que falha:**

```ts
test('Estudos PT mostra data de atualização e os pendentes marcados', async ({ page }) => {
  await page.goto('/estudos/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Estudos');
  await expect(page.locator('time[datetime]').first()).toBeVisible();
  await expect(page.getByText('PENDENTE').first()).toBeVisible();
  await page.getByRole('link', { name: 'en', exact: true }).click();
  await expect(page).toHaveURL(/\/en\/studies\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Studies');
});
```

- [ ] **Passo 2:** `npx playwright test estudos` → FALHA (404).
- [ ] **Passo 3:** Coleção `estudos` (`glob({ pattern: '*.md', base: './src/content/estudos' })`). `pt.md`: `titulo: Estudos`, `resumo: Minha rotina de estudos rumo a uma vaga de QA Engineer Sênior com IA. Atualizo quando muda.`, `atualizado: 2026-11-29`, `agora:` com um item real ("Construindo o harness que decide se um VLM pode aprovar fotos de cardápio.") e dois `PENDENTE: cursos e leituras` / `PENDENTE: horas e dias da semana`. Corpo com as seções `## O que estou estudando`, `## Projetos práticos`, `## Rotina`, cada uma só com `PENDENTE.`. `en.md` espelha com `Studies` e `PENDING`.
- [ ] **Passo 4:** `EstudosPagina.astro` (`lang`) renderiza h1, resumo, "Atualizado em <time>" (data por extenso via `toLocaleDateString(pt-BR|en)`), a lista `agora` e o corpo (`render()`). Itens que começam com `PENDENTE`/`PENDING` ganham a classe `.pend` (fundo `--folha`, texto `--cinza`, mono). Páginas `estudos.astro` e `en/studies.astro` usam `Base` com `alternativa` cruzada. Adicione `/estudos/` e `/en/studies/` em `ROTAS`.
- [ ] **Passo 5:** `npm run build && npx playwright test estudos base` → PASSA (inclui overflow e axe das duas rotas novas).
- [ ] **Passo 6:** Commit `feat: página Estudos viva, PT e EN, com pendentes marcados`.

---

### Tarefa 3: Cabeçalho novo

**Arquivos:**
- Modificar: `src/components/Header.astro`, `src/i18n/ui.ts`, `tests/e2e/base.spec.ts` (teste "cabeçalho mostra nome e navegação"), `tests/e2e/home.spec.ts` (remove o teste do link "Sobre")

**Interfaces:**
- Consome: `rota(lang,'home'|'estudos')`, `contato.cvPt/cvEn` de `src/data/contato.ts`, `<TemaBotao lang />`.
- Produz: âncoras da home por língua, usadas pelas Tarefas 4–8:

| seção | PT | EN |
|---|---|---|
| A prova | `#prova` | `#proof` |
| Casos | `#casos` | `#cases` |
| Comece aqui | `#comece` | `#start` |
| Conteúdo | `#conteudo` | `#content` |
| Estudos (seção da home) | `#estudos` | `#studies` |
| Contato | `#contato` | `#contact` |

- [ ] **Passo 1: Reescrever o teste do cabeçalho:**

```ts
test('cabeçalho: marca, navegação, CV na língua da página, tema e idioma', async ({ page }) => {
  for (const [url, nav, cv] of [
    ['/', [['A prova', '/#prova'], ['Casos', '/#casos'], ['Comece aqui', '/#comece'], ['Estudos', '/estudos/']], '/cv/helder-sousa-cv-pt.pdf'],
    ['/en/', [['Proof', '/en/#proof'], ['Cases', '/en/#cases'], ['Start here', '/en/#start'], ['Studies', '/en/studies/']], '/cv/helder-sousa-cv-en.pdf'],
  ] as const) {
    await page.goto(url);
    const h = page.getByRole('banner');
    await expect(h.getByRole('link', { name: 'Helder Sousa' })).toBeVisible();
    for (const [nome, href] of nav) await expect(h.getByRole('link', { name: nome, exact: true })).toHaveAttribute('href', href);
    await expect(h.getByRole('link', { name: /CV/ })).toHaveAttribute('href', cv);
  }
});
```

- [ ] **Passo 2:** `npx playwright test base` → FALHA.
- [ ] **Passo 3:** Header com marca "HS" (nome acessível "Helder Sousa" via `aria-label`), nav na ordem A prova, Casos, Comece aqui, Estudos, depois "Baixar CV" / "Download CV" (`download`, `hreflang`), `TemaBotao`, pt/en. Chaves novas em `ui.ts` (`nav.prova`, `nav.casos`, `nav.comece`, `nav.estudos`, `nav.cv`); remova `nav.sobre`, `nav.projetos`, `nav.conteudo` se ficarem sem uso. Links de âncora sempre absolutos (`rota(lang,'home') + '#id'`) para funcionar fora da home. Estilo do header: J2 (`.marca`, `nav a`, `.cv`). Na home o header fica sobre o fundo escuro do hero (texto `#f4f4f2`); nas outras páginas usa `--tinta` sobre `--fundo`: passe `sobreHero` como prop booleana do `Base` para o `Header`. Abaixo de 600px, esconda os links de seção e mantenha CV, tema e idioma.
- [ ] **Passo 4:** `npx playwright test base home` → PASSA (axe inclui o header nas duas cores).
- [ ] **Passo 5:** Commit `feat: cabeçalho com A prova, Casos, Comece aqui, Estudos e CV`.

---

### Tarefa 4: Hero com foto recortada

**Arquivos:**
- Criar: `scripts/gerar-recorte.mjs`, `src/assets/foto-recorte.png` (gerado e commitado), `src/components/Estudio.astro`
- Modificar: `src/pages/index.astro`, `src/pages/en/index.astro`, `tests/e2e/hero.spec.ts`, `tests/e2e/home.spec.ts`
- Remover: `src/components/Hero.astro`, `src/components/Spec.astro`, `src/components/Sobre.astro` e seus usos

**Interfaces:**
- Produz: `<Estudio lang />`, raiz `<section class="estudio">`, h1 `.nome-gigante`, `img.retrato`, `.faixa`.

- [ ] **Passo 1: Reescrever `hero.spec.ts`:**

```ts
test('hero PT: nome, cargo, frase, botões e faixa de resultados', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Helder Sousa');
  await expect(page.locator('.estudio .cargo')).toHaveText('QA Engineer · AI QA · Manaus');
  await expect(page.getByRole('link', { name: 'Ver os casos' })).toHaveAttribute('href', '#casos');
  await expect(page.locator('.estudio').getByRole('link', { name: 'Comece aqui' })).toHaveAttribute('href', '#comece');
  await expect(page.locator('.faixa')).toContainText('3–4 dias → 1 dia');
  await expect(page.locator('.faixa')).toContainText('90% < gate 94%');
  await expect(page.locator('img.retrato')).toHaveAttribute('alt', /Helder Sousa/);
});

test('hero EN', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Helder Sousa');
  await expect(page.getByRole('link', { name: 'See the cases' })).toHaveAttribute('href', '#cases');
  await expect(page.locator('.faixa')).toContainText('3–4 days → 1 day');
});

test('hero a 1000px: nome inteiro e botões clicáveis', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 800 });
  await page.goto('/');
  const nome = (await page.locator('.nome-gigante').boundingBox())!;
  expect(nome.x).toBeGreaterThanOrEqual(0);
  expect(nome.x + nome.width).toBeLessThanOrEqual(1000);
  await page.getByRole('link', { name: 'Ver os casos' }).click(); // falha se a foto estiver por cima
  await expect(page).toHaveURL(/#casos$/);
});

test('no celular: nome acima da foto, foto acima da frase', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  const y = async (s: string) => (await page.locator(s).boundingBox())!.y;
  expect(await y('.nome-gigante')).toBeLessThan(await y('img.retrato'));
  expect(await y('img.retrato')).toBeLessThan(await y('.apresenta'));
});
```

Em `home.spec.ts`, troque o teste de ordem por `['.estudio', '#contato']` por enquanto (as Tarefas 5–8 inserem as suas seções no meio) e apague os testes que dependem de `#sobre`.
- [ ] **Passo 2:** `npx playwright test hero home` → FALHA.
- [ ] **Passo 3: Recorte.** Porte `docs/mockups/_recorte.cjs` para `scripts/gerar-recorte.mjs` (ESM, mesma lógica: flood fill de pixels neutros e claros a partir das bordas, erosão de 2px, zerar `x≥940,y≥1120`, blur 1.2 + `extractChannel(0)`), saída `src/assets/foto-recorte.png`. Rode `node scripts/gerar-recorte.mjs` uma vez e commite o PNG; o script fica para regerar se a foto mudar. Apague `_recorte.cjs` e aponte o mockup para o novo caminho.
- [ ] **Passo 4: `Estudio.astro`.** Porte o hero do J2 (`.estudio`, `.retrato`, `.nome-gigante`, `.apresenta`, `.acoes`, `.faixa`, e o bloco `@media (max-width:900px)`) com o gradiente do J3 no escuro (use `light-dark()` nos stops). A foto vem de `<Image src={fotoRecorte} widths={[480, 800, 1100]} sizes="(max-width: 900px) 88vw, 560px" format="webp" alt=... loading="eager" fetchpriority="high" />`. Ordem no DOM para leitores de tela: header, h1, `.apresenta`, foto, `.faixa` (posição visual só por CSS). Textos:
  - PT frase: "Testo IA e uso IA para testar. Agentes que escrevem testes, harnesses que decidem se um modelo vai para produção." Botões "Ver os casos" → `#casos`, "Comece aqui" → `#comece`. Faixa: "✓ cenários da sprint: 3–4 dias → 1 dia" e "✕ VLM: 90% < gate 94%, rejeitado". Alt da foto: "Helder Sousa, de óculos e moletom preto, braços cruzados".
  - EN: "I test AI and use AI to test. Agents that write tests, harnesses that decide whether a model ships." / "See the cases" → `#cases`, "Start here" → `#start` / "✓ sprint scenarios: 3–4 days → 1 day", "✕ VLM: 90% < 94% gate, rejected" / "Helder Sousa, wearing glasses and a black hoodie, arms crossed".
- [ ] **Passo 5: Faixa 760–1100px.** Ajuste até o teste de 1000px passar: o nome continua `min(14vw,180px)` e `.apresenta` ganha `max-width` que não entra embaixo da foto; se a foto cobrir os botões nessa faixa, reduza a altura da `.retrato` (ex.: `height: min(80%, 62vw)`). Confira com screenshot a 1000px, 1280px e 360px, claro e escuro.
- [ ] **Passo 6:** Remova `Hero`, `Spec`, `Sobre` e use `<Estudio>` nas duas homes.
- [ ] **Passo 7:** `npm run build && npx playwright test` → PASSA.
- [ ] **Passo 8:** Commit `feat: hero com nome grande atrás da foto recortada`.

---

### Tarefa 5: A prova

**Arquivos:**
- Criar: `src/components/Prova.astro`
- Modificar: as duas homes, `tests/e2e/home.spec.ts`

- [ ] **Passo 1: Teste que falha** (e insira `'#prova'` depois de `.estudio` no teste de ordem):

```ts
test('A prova: história só × com wiki e placar', async ({ page }) => {
  await page.goto('/');
  const p = page.locator('#prova');
  await expect(p.getByRole('heading', { level: 2 })).toHaveText('Por que contexto importa mais que prompt');
  await expect(p.locator('pre')).toHaveCount(2);
  await expect(p.locator('pre').last()).toContainText('Coupon replaced');
  const linhas = p.locator('table tbody tr');
  await expect(linhas.nth(0)).toContainText(/37%.*88–96%/);
  await expect(linhas.nth(1)).toContainText(/0%.*95–100%/);
});
```

- [ ] **Passo 2:** FALHA. **Passo 3:** Porte `#prova` do J2 (`.cab`, `.historia`, `.duelo`, `.lado`, `.selo`, `pre` com `.k/.certo/.errado`, `table.placar`, `.legenda`) com o texto exato do mockup. A tabela tem `<caption>` visualmente oculta e `<th scope>`. Os blocos Gherkin ficam em inglês nas duas línguas; o resto traduz no EN (h2 "Why context matters more than the prompt"). `pre` com `overflow-x:auto` e `tabindex="0"` (axe exige foco em região rolável).
- [ ] **Passo 4:** `npx playwright test home base` → PASSA. **Passo 5:** Commit `feat: seção A prova com o exemplo do cupom e o placar`.

---

### Tarefa 6: Casos (Frente, resultado e projeto menuqa)

**Arquivos:**
- Modificar: `src/content.config.ts`, os 6 `.md` em `src/content/projetos/{pt,en}/`, `src/components/ProjetosSecao.astro` (página `/projetos/`), `src/components/StatusTag.astro`, `tests/e2e/projetos.spec.ts`, `tests/e2e/home.spec.ts`
- Criar: `src/content/projetos/pt/menuqa-validador-de-fotos.md`, `src/content/projetos/en/menuqa-validador-de-fotos.md`, `src/components/Casos.astro`

**Interfaces:**
- Produz: no schema de `projetos`, `frente: z.enum(['ia-no-qa','testar-ia'])` (obrigatório: todo Projeto tem Frente) e `resultado: z.object({ valor: z.string(), legenda: z.string(), passou: z.boolean() }).optional()`; rótulos de Frente PT "IA no QA"/"Testar IA", EN "AI in QA"/"Testing AI".

- [ ] **Passo 1: Testes que falham** (insira `'#casos'` no teste de ordem; troque o teste "home: publicado em destaque..." por este):

```ts
test('home: dois casos com Frente, status e resultado colorido', async ({ page }) => {
  await page.goto('/');
  const casos = page.locator('#casos .caso');
  await expect(casos).toHaveCount(2);
  await expect(casos.nth(0)).toContainText('IA no QA');
  await expect(casos.nth(0).locator('.r strong')).toHaveText('1 dia');
  await expect(casos.nth(0).locator('.r strong')).toHaveClass(/passou/);
  await expect(casos.nth(1)).toContainText('Testar IA');
  await expect(casos.nth(1)).toContainText('em construção');
  await expect(casos.nth(1).locator('.r strong')).toHaveText('90%');
  await expect(casos.nth(1).locator('.r strong')).toHaveClass(/reprovou/);
  await expect(casos.nth(1)).toHaveAttribute('href', '/projetos/menuqa-validador-de-fotos/');
});
```

Em `/en/projects`, o teste existente passa a esperar `'◷ in progress'` com contagem 3 (2 rascunhos + menuqa).
- [ ] **Passo 2:** FALHA.
- [ ] **Passo 3: Dados.** `frente: ia-no-qa` no agente e no `bugs-padronizados-com-llm`; `testar-ia` no `avaliacao-de-chatbot`. Agente: `resultado: { valor: "1 dia", legenda: "antes 3 a 4, com quase o dobro de cobertura", passou: true }` (EN "1 day" / "was 3 to 4, with almost twice the coverage").
- [ ] **Passo 4: Projeto menuqa**, só com fatos do `README.md` de `../vlm_ai_testing` (leia-o inteiro antes). Frontmatter PT: `titulo: Um VLM pode aprovar fotos de cardápio sozinho?`, `resumo` sobre o harness com 200 fotos rotuladas, 5 regras e gate de 94%, `status: em-construcao`, `frente: testar-ia`, `categoria: laboratorio`, `metricas` `90,0%` (acurácia, gate 94%) e `98,8%` (precision da v6), `resultado: { valor: "90%", legenda: "gate de 94%: versão rejeitada", passou: false }`, `stack: [Python, FastAPI, Ollama, qwen2.5vl:7b, Food-101]`, `ordem: 2` (empurre os rascunhos para 3 e 4), sem `links.repo` (o repositório não tem remoto; deixe `PENDENTE` no corpo). Corpo nas mesmas seções fixas do agente (`Problema`, `O que fiz no trabalho e resultado`, `Versão pública e repositório`, `Como eu testo a própria IA`, `O que levo para qualquer time`), resumindo regras, metodologia, tabela v2 × v6 e a limitação do gabarito. Nada da empresa atual nem de cliente. EN espelha.
- [ ] **Passo 5: `Casos.astro`** (`lang`): projetos de `projetosPorLang(lang)` sem `rascunho`, em `ordem`; cada um é um `<a class="caso">` do J2 com `.frente`, h3, resumo, status (via `StatusTag`) e `.r strong.passou|.reprovou` (`--verde`/`--verm`) com a legenda. Cabeçalho "Casos" + "Projetos públicos com problema, medida e repositório." (EN "Cases" / "Public projects with the problem, the measurement and the repo."). `StatusTag` fica neutro: fundo `--folha`, texto `--cinza`, borda `--linha`.
- [ ] **Passo 6:** `npm run build && npx playwright test` → PASSA (o teste de SIDIA e o axe varrem a página nova se você adicionar `/projetos/menuqa-validador-de-fotos/` e `/en/projects/menuqa-validador-de-fotos/` às ROTAS: adicione).
- [ ] **Passo 7:** Commit `feat: casos com Frente e resultado; projeto menuqa em construção`.

---

### Tarefa 7: Comece aqui, citação e lista de Conteúdo

**Arquivos:**
- Criar: `src/components/ComeceAqui.astro`, `src/components/Citacao.astro`, `src/components/ConteudoDatado.astro`
- Modificar: as duas homes, `tests/e2e/home.spec.ts`, `tests/e2e/conteudo.spec.ts` (substitui "home mostra os 3 últimos conteúdos")
- Remover: `src/components/ConteudoSecao.astro` se ficar sem uso

**Interfaces:**
- Consome: `conteudoPorLang(lang)` (`Item` com `slug`, `href`, `data.titulo/resumo/tipo/leitura/data`), `acaoDe(item)`.

- [ ] **Passo 1: Testes que falham** (ordem da home agora: `.estudio, #prova, #casos, #comece, .citacao, #conteudo, #contato`):

```ts
test('Comece aqui: 3 passos na ordem; o primeiro é o artigo do agente', async ({ page }) => {
  await page.goto('/');
  const passos = page.locator('#comece ol > li');
  await expect(passos).toHaveCount(3);
  await expect(passos.nth(0).getByRole('link')).toHaveAttribute('href', '/conteudo/como-construi-o-agente-de-casos-de-teste/');
  await expect(passos.nth(0)).toContainText('6 min');
  await expect(passos.nth(1)).toContainText('cenários');
  await expect(passos.nth(2)).toContainText('golden dataset');
  await page.goto('/en/');
  await expect(page.locator('#start ol > li').first().getByRole('link')).toHaveAttribute('href', '/en/content/como-construi-o-agente-de-casos-de-teste/');
});

test('Conteúdo: só publicados, mais novo primeiro, com data', async ({ page }) => {
  await page.goto('/');
  const itens = page.locator('#conteudo li');
  expect(await itens.count()).toBeGreaterThan(0);
  const datas = await itens.locator('time').evaluateAll((ts) => ts.map((t) => t.getAttribute('datetime')!));
  expect([...datas].sort().reverse()).toEqual(datas);
});

test('home não linka rascunho', async ({ page, request }) => {
  for (const home of ['/', '/en/']) {
    await page.goto(home);
    const hrefs = await page.locator('main a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
    for (const href of new Set(hrefs.map((h) => h.split('#')[0]).filter((h) => h && !h.endsWith('.pdf')))) {
      expect(await (await request.get(href)).text(), href).not.toContain('noindex');
    }
  }
});
```

- [ ] **Passo 2:** FALHA.
- [ ] **Passo 3: `ComeceAqui.astro`** (`lang`): lista fixa de slugs `['como-construi-o-agente-de-casos-de-teste','prompt-cenarios-de-teste','guia-golden-dataset']`, buscada em `conteudoPorLang(lang)` (falha o build com erro claro se um slug sumir). Layout `.trilha` + `ol.caminho` numerado do J2 (aqui o número é legítimo: é uma sequência). Cada passo: etiqueta mono "tipo · leitura", título, resumo. Título é link só se o item não é `rascunho`; rascunho mostra o título sem link e a etiqueta "em breve" / "coming soon" no lugar da leitura. Quando o Helder publicar, o link aparece sozinho. Intro PT "Se você é QA e quer levar IA para o seu time, eu seguiria esta ordem." / EN "If you're a QA and want to bring AI to your team, this is the order I'd follow." Assinatura com a foto original em miniatura (`alt=""`).
- [ ] **Passo 4: `Citacao.astro`:** `<figure class="citacao">` com `<blockquote>` "A IA rascunha, o QA decide." / "AI drafts, QA decides." e `figcaption` "O que levo de cada caso para qualquer time." / "What I take from every case to any team."
- [ ] **Passo 5: `ConteudoDatado.astro`** (`lang`): h2 "Conteúdo" / "Content", sub "Tudo o que publiquei, do mais novo para o mais antigo." / "Everything I've published, newest first.", `ul.escritos` do J2 só com itens sem `rascunho`, com `<time datetime>` (data curta por extenso), link, tipo. Na EN, link com `hreflang="pt-BR"` quando `href` não começa com `/en/`, e o aviso "Content in Portuguese" que o `ConteudoSecao` já tem (reaproveite o texto e o estilo). Link "Ver tudo com filtros" → `rota(lang,'conteudo')`.
- [ ] **Passo 6:** `npm run build && npx playwright test` → PASSA.
- [ ] **Passo 7:** Commit `feat: Comece aqui, citação e lista datada de conteúdo na home`.

---

### Tarefa 8: Estudos na home, Contato e experiência resumida

**Arquivos:**
- Criar: `src/components/EstudosSecao.astro`
- Modificar: `src/components/Contato.astro`, `src/components/Experiencia.astro`, as duas homes, `tests/e2e/home.spec.ts`

**Interfaces:**
- Consome: `getEntry('estudos', lang)` (Tarefa 2), `contato` de `src/data/contato.ts`, coleção `experiencia`.

- [ ] **Passo 1: Testes** (ordem final da home: `.estudio, #prova, #casos, #comece, .citacao, #conteudo, #estudos, #contato`; substitua o teste de experiência com bullets e mantenha o de links/PDFs do contato):

```ts
test('Estudos na home: data, itens e link para a página', async ({ page }) => {
  await page.goto('/');
  const e = page.locator('#estudos');
  await expect(e.locator('time[datetime]')).toBeVisible();
  await expect(e.locator('li')).toHaveCount(3);
  await expect(e.getByRole('link', { name: /rotina completa/ })).toHaveAttribute('href', '/estudos/');
});

test('contato: frase de vaga e experiência resumida, mais recente primeiro', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#contato h2')).toHaveText('Aberto a conversas sobre vagas de QA Engineer Sênior e AI QA, remotas ou híbridas.');
  const xp = page.locator('#experiencia ol > li');
  await expect(xp).toHaveCount(5);
  await expect(xp.first()).toContainText('QA Engineer III');
  await expect(xp.last()).toContainText('2018');
  await expect(page.locator('#experiencia ul')).toHaveCount(0); // sem bullets na home
  await page.goto('/en/');
  await expect(page.locator('#contact h2')).toHaveText('Open to conversations about Senior QA Engineer and AI QA roles, remote or hybrid.');
});
```

- [ ] **Passo 2:** FALHA.
- [ ] **Passo 3: `EstudosSecao.astro`** (`lang`): bloco `.agora` do J2 com h2 "Estudos"/"Studies", o `resumo`, "atualizado em <time>", a lista `agora` (com `.pend` como na página) e o link "Ver a rotina completa" / "See the full routine" → `rota(lang,'estudos')`.
- [ ] **Passo 4: `Contato.astro`** vira o bloco `.fim` do J2: h2 com a frase de vaga, links LinkedIn, GitHub, Instagram (mantém textos e `rel="me"` atuais, o teste de contato existente continua valendo) e os dois CVs ("CV em português (PDF)", "CV em inglês (PDF)"), e à direita a `<Experiencia lang resumida />`. Rodapé: "Remoto ou híbrido, de Manaus. Este site passa por testes Playwright e axe antes de cada deploy." / EN equivalente.
- [ ] **Passo 5: `Experiencia.astro`** ganha a prop `resumida?: boolean`: com ela, sem h2 próprio e sem bullets, só `<ol>` de período + cargo + empresa, mantendo o `id` `experiencia`/`experience` no wrapper (o teste de SIDIA depende disso). Sem ela, o comportamento atual (ninguém usa hoje; se continuar assim no fim da Tarefa 9, remova o ramo não usado).
- [ ] **Passo 6:** `npm run build && npx playwright test` → PASSA.
- [ ] **Passo 7:** Commit `feat: Estudos na home e contato com experiência resumida`.

---

### Tarefa 9: Páginas internas no visual novo

**Arquivos:**
- Modificar: `src/styles/global.css`, `src/components/{ProjetoPagina,ProjetosSecao,ConteudoPagina,ConteudoLista,Filtros,CopiarBotao}.astro`, `src/pages/404.astro`, `src/pages/projetos/index.astro`, `src/pages/en/projects/index.astro`
- Teste: os existentes (`projetos.spec`, `conteudo.spec`, `base.spec`)

- [ ] **Passo 1:** Aplique a escala tipográfica nova: h1 de página `650 clamp(36px,4.5vw,56px)/1.05` com `letter-spacing:-0.035em`; h2 até 42px como na home; texto 17–18px/1.6; etiquetas em `--fonte-mono` 13px. Remova pesos 300 dos títulos (eram da Hanken). `/projetos/` usa o mesmo cartão `.caso` da home (reaproveite `Casos.astro` com prop `todos` que inclui rascunhos, e apague o que sobrar do `ProjetosSecao`); a página de projeto mostra a Frente ao lado do status. Sem mudar estrutura, ids ou textos que os testes usam.
- [ ] **Passo 2:** Screenshots claro e escuro, 1280px e 360px, de `/projetos/`, `/projetos/agente-casos-de-teste/`, `/conteudo/`, `/conteudo/prompt-cenarios-de-teste/`, `/estudos/`, `/404/`. Corrija o que destoar do J2/J3.
- [ ] **Passo 3:** `npm run build && npx playwright test` → PASSA.
- [ ] **Passo 4:** Commit `feat: páginas de projeto, conteúdo, estudos e 404 no visual novo`.

---

### Tarefa 10: Posicionamento sem "QA Lead": textos, CVs e og.png

**Arquivos:**
- Modificar: `src/i18n/ui.ts`, `src/pages/index.astro`, `src/pages/en/index.astro`, `src/components/ProjetoPagina.astro`, `src/content/experiencia/atual.md`, `src/content/experiencia/qa-engineer-2.md`, `cv/pt.html`, `cv/en.html`, `scripts/gerar-og.mjs`, `public/og.png`, `public/cv/*.pdf`
- Teste: `tests/e2e/seo.spec.ts` (novo teste de varredura)

- [ ] **Passo 1: Teste que falha:**

```ts
test('nenhuma página, feed ou llms.txt chama o Helder de QA Lead', async ({ page, request }) => {
  for (const rota of ROTAS) {
    await page.goto(rota);
    expect((await page.content()).toLowerCase(), rota).not.toMatch(/qa lead|líder de qa|lidero/);
  }
  for (const rota of ['/rss.xml', '/llms.txt']) {
    expect((await (await request.get(rota)).text()).toLowerCase(), rota).not.toContain('qa lead');
  }
});
```

- [ ] **Passo 2:** FALHA (títulos, descrição, autor do projeto, cargo da experiência).
- [ ] **Passo 3: Textos do site.**
  - `site.descricao`: PT "QA Engineer em Manaus. Testo IA e uso IA para testar software." / EN "QA Engineer in Manaus, Brazil. I test AI and use AI to test software."
  - Títulos das homes: "Helder Sousa · QA Engineer que testa IA" / "Helder Sousa · QA Engineer who tests AI".
  - `autor` em `ProjetoPagina`: "Projeto de Helder Sousa, QA Engineer (testa sistemas de IA e usa IA para testar software)." / EN "A project by Helder Sousa, QA Engineer (tests AI systems and uses AI to test software)."
- [ ] **Passo 4: Experiência** (texto do LinkedIn, sem cliente):
  - `atual.md` cargo `{ pt: "QA Engineer III", en: "QA Engineer III" }`. Bullets PT:
    1. "Criei e mantenho um agente integrado ao Jira e ao Zephyr que gera casos de teste a partir dos requisitos e da wiki dos projetos (RAG com banco vetorial): cenários da sprint de 3–4 dias para 1 dia, com quase o dobro de cobertura."
    2. "Automatizei a validação de datasets de imagens para VLMs e conduzo testes de chatbots RAG."
    3. "Liderança técnica de 6 QAs (3 analistas e 3 estagiários): prioridades, acompanhamento e desenvolvimento técnico."
    4. "Automatizei testes de APIs com Python e pytest e jornadas E2E com Playwright, integrados aos pull requests via GitHub Actions."
    5. "Estruturei o processo de qualidade em ambiente ágil (critérios de entrada e saída, análise de risco, refinamentos) e apoio os devs em testes unitários e de integração."

    EN traduzindo os mesmos cinco (o 1º mantém "3–4 days to 1 day").
  - `qa-engineer-2.md` bullets PT:
    1. "QA ponto focal de projeto, validando as entregas da sprint em aplicações web e Android com testes funcionais, exploratórios e de regressão."
    2. "Casos de teste no Jira/Zephyr a partir de requisitos e critérios de aceite, e bugs claros e reproduzíveis para o time de desenvolvimento."
    3. "Início da automação de testes com Python, cobrindo fluxos repetitivos de regressão."
    4. "Testes de API com Postman e validação de dados no banco (MongoDB/PostgreSQL) para confirmar regras de negócio."
    5. "Padronização de casos de teste e bug reports, e apoio no onboarding de novos QAs e estagiários."

    EN traduzindo os mesmos cinco.
- [ ] **Passo 5: CVs.** Em `cv/pt.html` e `cv/en.html`: título "QA Engineer | AI QA"; resumo começando por "QA Engineer com quase 5 anos de experiência" (EN "QA Engineer with almost 5 years of experience"), IA no QA e teste de IA antes de liderança; experiências com os bullets do Passo 4; a frase de vaga da spec no topo ou no contato. Regere os PDFs com `node scripts/gerar-cv.mjs` e confira visualmente as duas primeiras páginas.
- [ ] **Passo 6: og.png.** Em `scripts/gerar-og.mjs`, linha de baixo "QA Engineer · AI QA · Manaus · heldersousa07.github.io" e fontes trocadas para Bricolage. Rode contra `npm run preview` como o script já faz e confira o PNG.
- [ ] **Passo 7:** `npm run build && npx playwright test` → PASSA. Depois `grep -rniE "qa lead|líder de qa" src cv scripts public --include=*.{astro,ts,md,html,mjs}` → vazio.
- [ ] **Passo 8:** Commit `feat: posicionamento QA Engineer | AI QA no site, CVs e og.png`.

---

### Tarefa 11: Verificação final

- [ ] **Passo 1:** `npm run build` (inclui `astro check`) e `npx playwright test` → tudo verde. Cole o resumo do Playwright no relatório.
- [ ] **Passo 2:** Screenshots da home PT em 1440, 1000 e 360px, claro e escuro, e da home EN em 1440 claro. Compare com `docs/mockups/j2-bricolage-desktop.png` e `j3-escuro-desktop.png`; liste diferenças que ficaram de propósito.
- [ ] **Passo 3:** Atualize a spec: a seção "Em aberto" vira "Decidido" com o que a Tarefa 4 fixou para 760–1100px e "EN espelha o PT com os mesmos componentes".
- [ ] **Passo 4:** Commit `docs: spec atualizada com o que ficou decidido na implementação`. Não faça push nem merge em `master`: o Helder revisa a branch e decide.
