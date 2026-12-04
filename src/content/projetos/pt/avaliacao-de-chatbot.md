---
titulo: Avaliação de chatbot com golden dataset e LLM as judge
resumo: Um conjunto de perguntas com respostas de referência e um juiz automático para medir regressões.
status: em-construcao
frente: testar-ia
categoria: laboratorio
stack: [Python, RAG, LLM as judge]
links:
  repo: https://github.com/HelderSousa07/rag-eval-lab
ordem: 4
rascunho: false
---

## Problema

Uma resposta plausível pode esconder uma falha na recuperação de trechos ou na geração da resposta. Este laboratório avalia as duas etapas em um RAG que roda localmente sobre a documentação do FastAPI.

## Versão pública e repositório

O laboratório está em construção. O repositório reúne o código, os testes e os resultados das avaliações.

## Como eu testo a própria IA

Uso um conjunto de 140 casos com respostas de referência e acompanho as métricas de recuperação separadamente das notas do juiz automático. Um gate no CI verifica regressões, e os testes de mutação mostram se a avaliação detecta falhas introduzidas de propósito. O próximo passo é calibrar o juiz com rótulos humanos.
