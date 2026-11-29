---
titulo: Um VLM pode aprovar fotos de cardápio sozinho?
resumo: Um harness que mede, com 200 fotos rotuladas e 5 regras, se um validador de fotos de cardápio baseado em um modelo de visão e linguagem pode ir para produção. O gate é 94% de acurácia.
status: em-construcao
frente: testar-ia
resultado:
  valor: "90%"
  legenda: "gate de 94%: versão rejeitada"
  passou: false
categoria: laboratorio
metricas:
  - valor: 90,0%
    legenda: acurácia por imagem, gate de 94%
  - valor: 98,8%
    legenda: precision ao reprovar, na v6
stack: [Python, FastAPI, Ollama, qwen2.5vl:7b, Food-101]
links:
  repo: https://github.com/HelderSousa07/menu-photo-vlm-qa
ordem: 2
---

## Problema

Um app de delivery recebe fotos de cardápio enviadas pelos restaurantes, e cada foto precisa
seguir regras: sem texto por cima, sem mãos, mostrando o prato certo, foto real e prato bem
enquadrado. Um modelo de visão e linguagem (VLM) pode fazer essa triagem, mas "parece
funcionar" não é critério para produção. A pergunta do estudo é se ele acerta o bastante
para entrar, e como provar isso com números.

## O que fiz e resultado

Projeto independente de estudo. Montei um validador que recebe a foto e o nome do item e
aprova ou reprova segundo 5 regras (`no_text`, `no_hands`, `matches_name`, `real_photo`,
`whole_centered`), com o modelo `qwen2.5vl:7b` rodando localmente via Ollama. Em volta dele,
um harness envia as fotos em lotes de 20, mede o resultado e devolve exit code 0 só se a
acurácia por imagem passar de 94%, pronto para CI.

O melhor prompt chegou a **90,0%**. O gate não foi atingido e a versão foi **rejeitada**.
Esse é o achado: o próprio teste barrou o modelo.

## Versão pública e repositório

O código do validador e do harness está no GitHub: [menu-photo-vlm-qa](https://github.com/HelderSousa07/menu-photo-vlm-qa).

As imagens vêm do Food-101 (uso em pesquisa) e não são redistribuídas: os scripts baixam as
fotos.

## Como eu testo a própria IA

- **Dataset rotulado e separado.** 200 fotos de teste (5 categorias × 40: 20 aprovadas e 4
  por regra, cada reprovada com exatamente um defeito) e 50 de ajuste. O prompt só foi
  ajustado no conjunto de ajuste; o de teste roda uma vez por versão.
- **Matriz de confusão, não só acurácia.** "Positivo" é reprovar a imagem. Da v2 para a v6,
  os falsos positivos caíram de 9 para 1, mas os falsos negativos ficaram em 19.

| Versão | Acurácia | Precision | Recall | Motivo certo | s/imagem |
|---|---|---|---|---|---|
| v2 (primeiro prompt) | 86,5% | 90,1% | 82,0% | 98,8% | 6,15 |
| v6 (após ajuste) | 90,0% | 98,8% | 81,0% | 100% | 2,45 |

- **Por regra.** `real_photo` acertou 100%; `no_text` e `matches_name` tiveram recall de
  100%. O ponto fraco é `whole_centered`, com recall de 25%: um modelo local de 7B não julga
  enquadramento de forma confiável só pela redação do prompt.
- **Limitação do gabarito.** A pré-seleção das fotos foi rascunhada com apoio de outro
  modelo e aceita por mim; as fotos com mãos foram conferidas uma a uma. Não é um gabarito
  com dupla revisão humana.

## O que levo para qualquer time

- **Defina o gate antes de rodar.** Com 94% decidido antes, 90% é uma reprovação clara, e não
  uma discussão.
- **Separe ajuste de teste.** Ajustar o prompt olhando o conjunto de teste infla o número.
- **Olhe por regra.** A média de 90% esconde uma regra com recall de 25%; é ela que define o
  próximo passo.
