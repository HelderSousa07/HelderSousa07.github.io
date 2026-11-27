---
# RASCUNHO: guia de exemplo para o Helder substituir
tipo: guia
titulo: Seu primeiro golden dataset para testar um chatbot
resumo: Como montar 30 perguntas com respostas de referência e usar isso para pegar regressões.
temas: [rag, avaliação]
data: 2026-11-10
leitura: 8 min
rascunho: true
---

PENDENTE: texto do guia.

## Por que um golden dataset

Um chatbot muda de comportamento sem que ninguém mude o código: basta trocar o modelo,
o prompt ou os documentos. Um conjunto fixo de perguntas com respostas esperadas é o
jeito mais barato de perceber isso.

## Passo a passo

1. Separe 30 perguntas reais, das mais comuns às mais estranhas.
2. Escreva a resposta de referência de cada uma, com a fonte.
3. Rode o chatbot e compare, primeiro à mão e depois com um juiz automático.
