# Site pessoal: design

O briefing completo do Helder é a fonte da verdade: páginas, coleções, visual, tokens e regras. Este documento registra só o que foi decidido além dele.

## Intenção
Um site, duas portas de entrada. O recrutador entende em segundos quem é o Helder, vê resultados e baixa o CV. O QA que quer aprender encontra artigos, guias, prompts e Reels. O site em si também é vitrine de QA: testes E2E e de acessibilidade rodam no CI antes do deploy.

## Anti-objetivos
- Cara de "site gerado por IA" (ver a lista de proibições no briefing).
- Qualquer menção à empresa atual: nome, projetos internos, dados, telas.
- Segredos no repositório.

## Abordagens consideradas
- **CSS próprio com variáveis (escolhida)** × Tailwind: os tokens já estão definidos, o site é pequeno, e variáveis CSS deixam o sistema visual legível e fácil de defender numa entrevista.
- **Reels como capa + link (escolhida)** × player do Instagram carregado ao clicar: o script do Instagram é pesado, grava cookies e ameaça a meta de Lighthouse 95+.
- **URLs EN traduzidas (escolhida)**, como `/en/projects/…`, × URLs espelhadas, como `/en/projetos/…`: as traduzidas são mais naturais para recrutadores, em troca de um pouco mais de código de rotas.

## Decisões
- Astro 7.x, TypeScript, Content Collections, i18n nativo (`pt` padrão sem prefixo, `en` em `/en`).
- Rotas EN: `/en/`, `/en/projects/`, `/en/projects/[slug]`, `/en/content/`. Na EN, o conteúdo mostra o aviso "Content in Portuguese" e lista os itens em PT, com link para a página PT de cada um.
- Fontes servidas pelo próprio site (arquivos do Google Fonts): melhor desempenho e nenhum dado do visitante enviado ao Google.
- Filtros de conteúdo: HTML estático com todos os itens e um script pequeno que filtra e grava o estado na URL (`?tipo=&tema=`). Sem JavaScript, a página mostra tudo.
- "Sobre" no cabeçalho leva à âncora `/#sobre` na home.
- Sem modo escuro.
- Branch `master` mantida. Pages com fonte "GitHub Actions" (mudança no repositório, com confirmação do Helder).
- Testes Playwright + axe crescem a cada etapa. O CI completo entra na etapa 8.
- O push que apaga o conteúdo antigo só acontece na etapa 9, com confirmação.
- Placeholders marcados como `PENDENTE:` e listados no README.

## Fica a critério de quem implementa
Estrutura interna de componentes, nomes de arquivos e o texto de exemplo (sempre marcado como rascunho).
