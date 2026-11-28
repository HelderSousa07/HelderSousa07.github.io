---
# RASCUNHO: texto de exemplo para o Helder substituir
titulo: Agente que escreve os cenários de teste da sprint
resumo: Um agente de IA que lê as histórias da sprint e propõe cenários de teste para o time revisar.
status: publicado
categoria: caso-real
metricas:
  - valor: 1 dia
    legenda: antes, 3 a 4 dias
  - valor: ~2×
    legenda: cobertura
stack: [Python, LLM, RAG, banco vetorial, Jira, Zephyr]
links: {}
ordem: 1
rascunho: true
---

## Problema

PENDENTE: em duas ou três frases, a dor. Ex.: escrever os cenários de cada sprint
tomava de 3 a 4 dias do time, e a cobertura dependia de quem escrevia.

## O que fiz no trabalho e resultado

O agente lê os requisitos de cada tarefa no Jira e cruza com a documentação da wiki
dos projetos, guardada em um banco vetorial (RAG). Com esse contexto, ele gera casos de
teste que o time revisa e registra no Zephyr.

Resultado: de 3–4 dias para 1 dia, com quase o dobro de cobertura.

## Versão pública e repositório

PENDENTE: como recriei a ideia com dados abertos, e o link do repositório.

## Como eu testo a própria IA

PENDENTE: o golden set de histórias, as métricas (cobertura, duplicação,
cenários inválidos) e como reviso a saída antes de confiar nela.
