---
tipo: artigo
titulo: Como tirei a escrita de casos de teste de 3 dias para 1, em três versões
resumo: De um prompt copiado e colado a uma plataforma ligada ao Jira e ao Zephyr que consulta a wiki do produto. O que cada versão resolveu e o que ela deixou para a próxima.
temas: [cenários, rag, automação]
data: 2026-11-28
leitura: 6 min
---

Escrever os cenários de cada sprint tomava de 3 a 4 dias do time, e a cobertura dependia
de quem escrevia. Quando passamos a ter acesso a IA no trabalho, propus automatizar essa
parte. Não saiu pronto. Comecei pelo mais simples, usei de verdade, olhei o que ainda
incomodava e só então dei o passo seguinte. Foram três versões, e cada uma nasceu do
problema que a anterior deixou.

## Versão 1: um prompt padrão

O primeiro passo era descobrir se a IA ajudava. Montamos um prompt que recebia a história
e devolvia os casos em Gherkin. Ajudava, mas o uso no dia a dia deixou claros dois problemas.

O resto continuava manual: copiar a resposta, colar no Zephyr, aproveitar uns casos,
reescrever outros. E os casos saíam genéricos. Ataquei primeiro o trabalho repetitivo,
que era o mais fácil de medir.

## Versão 2: uma plataforma ligada ao Jira e ao Zephyr

Se o gargalo era levar o texto de um lugar para outro, a ferramenta precisava falar
direto com o Jira e o Zephyr. Criei uma aplicação web para tirar o copiar e colar do
caminho. Cada pessoa entra com o próprio login e cadastra seu token do Jira (o mesmo vale
para o Zephyr). O fluxo:

- informa o ID da tarefa e a plataforma busca a descrição na API do Jira;
- a descrição aparece num campo livre, onde dá para completar com o que a história não diz;
- escolhe o modelo (um open source, GPT-OSS, ou o Gemini) e gera os casos, com um prompt
  fixo da plataforma somado ao texto;
- edita os casos na tela, marca os que valem e clica em enviar: eles são criados no
  Zephyr e já ficam vinculados à tarefa.

O conector MCP do Jira não era liberado no nosso ambiente, então a integração foi feita
direto pelas APIs REST do Jira e do Zephyr. Para quem não pode usar MCP, a API resolve.

## Versão 3: levar a wiki até o modelo

A plataforma tirou o trabalho repetitivo, mas os casos ainda eram genéricos. Primeiro
pensei em melhorar o prompt, até perceber que o problema era outro.

A história diz *o que* deve acontecer, não as regras do produto: mensagens exatas,
limites, preços, exceções. O modelo preenche essas lacunas com palpites, e um palpite
confiante parece igual a uma regra real. Nenhum prompt ensina o que não está no texto.

As regras estavam na wiki dos projetos. Então a solução era levar a wiki até o modelo:
passei a guardar a documentação em um banco vetorial e, a cada geração, buscar os trechos
ligados à tarefa e mandar junto com ela (RAG).

## Resultado

De 3–4 dias para 1 dia, com quase o dobro de cobertura. A IA rascunha, o time revisa e
decide o que vai para o Zephyr.

## O estudo público

O código do trabalho não pode sair de lá. Para mostrar a ideia central, a de que o
contexto do produto pesa mais que o prompt, recriei só essa parte num
[estudo aberto](/projetos/agente-casos-de-teste/), com uma loja fictícia e uma wiki de
8 páginas. Lá estão a comparação entre "só a história" e "história + wiki" e como eu meço
a própria IA. O [repositório](https://github.com/HelderSousa07/ai-test-case-study) roda
sem chave de API.

## O que eu faria de novo

- **Comece pelo mais simples e use antes de construir.** O prompt da versão 1 mostrou os
  dois problemas reais. Sem ele, eu teria construído a plataforma errada.
- **Resolva um problema por vez.** A plataforma não deixou os casos melhores, só tirou o
  trabalho repetitivo. Isso deixou claro que o problema que sobrou era outro.
- **Quando a resposta é genérica, olhe o que o modelo recebeu.** Antes de reescrever o
  prompt, pergunte se a informação que falta está no texto.
