# Repaginada do site: design

Decidido com o Helder em 29/11/2026. Mockup de referência: `docs/mockups/j2-bricolage.html` (claro) e `docs/mockups/j3-escuro.html` (escuro). Vocabulário em `GLOSSARY.md`.

## Intenção
Portfólio que um recrutador entende em 3 minutos e lugar onde QAs aprendem IA no QA e teste de IA. Foco: vaga de QA Engineer Sênior / AI QA.

## Posicionamento (fonte: LinkedIn helder-sousa-qa)
- "QA Engineer | AI QA", quase 5 anos. Nunca "QA Lead" como cargo, em lugar nenhum (site, CVs, og.png, textos de autor).
- Liderança só como bullet: "liderança técnica de 6 QAs".
- Experiência segue o LinkedIn, incluindo os bullets de QA Engineer II. Sem nome de cliente ("ecossistema Google" fica fora).
- Contato: "Aberto a conversas sobre vagas de QA Engineer Sênior e AI QA, remotas ou híbridas."
- CVs PT/EN e `og.png` alinhados ao mesmo posicionamento.

## Home (ordem)
1. Hero: nome grande atrás da foto recortada (cabelo encosta na base das letras), frase, "Ver os casos" e "Comece aqui"; faixa com os números.
2. A prova: exemplo do cupom (só história × com wiki) e a tabela 37% → 88–96%, 0% → 95–100%.
3. Casos: agente (IA no QA, publicado) e VLM/menuqa (Testar IA, em construção), com o número de resultado.
4. Comece aqui: caminho de 3 passos para QAs.
5. Citação "A IA rascunha, o QA decide."
6. Conteúdo: lista datada de tudo que foi publicado.
7. Estudos: rotina de estudos, com data de atualização; seções marcadas PENDENTE para o Helder preencher.
8. Contato + experiência resumida.

Menu: A prova, Casos, Comece aqui, Estudos, Baixar CV (PDF no idioma da página), troca de tema, pt/en.

## Visual
- Fonte: Bricolage Grotesque em tudo; JetBrains Mono para código e etiquetas pequenas. Servidas pelo próprio site.
- Cinza neutro; cor só onde há resultado de teste (verde passou, vermelho reprovou).
- Títulos moderados (seção até 42px, nome do hero até 180px).
- Tema claro e escuro: segue a preferência do sistema por padrão, com botão no menu que troca e lembra a escolha. Testes axe nos dois.
- Foto recortada gerada a partir de `src/assets/foto-helder.jpg` (script em `scripts/gerar-recorte.mjs`, saída `src/assets/foto-recorte.png`).

## Conteúdo e organização
- Projeto = estudo de caso. Todo Projeto tem uma Frente (IA no QA ou Testar IA); Conteúdo pode ter ou não.
- Página Estudos (`/estudos/`) é viva e atualizada quando muda. Conteúdo segue em `/conteudo/`; URLs atuais não mudam.
- PT padrão; carreira em EN; artigos em PT, traduzindo só os principais. Reels/Instagram continuam.
- Empresa atual só na Experiência.

## Decidido na implementação
- EN espelha o PT com os mesmos componentes; textos só em PT aparecem com `lang="pt-BR"` e aviso.
- Nome do hero: acima de 900px, layout desktop (nome em cima, foto à direita). De 601px a 900px, nome numa linha só (14.5vw) e foto logo abaixo. Até 600px, o nome quebra em duas linhas, na ordem apresentação → nome → foto.
- Seção "Agora" do mockup virou "Estudos", com link para a rotina completa.
- Home mostra só conteúdo publicado; rascunhos aparecem em "Comece aqui" como "em breve", sem link.
