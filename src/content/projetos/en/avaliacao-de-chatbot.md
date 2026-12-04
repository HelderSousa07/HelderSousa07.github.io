---
titulo: Chatbot evaluation with a golden dataset and LLM as judge
resumo: A set of questions with reference answers and an automatic judge to catch regressions.
status: em-construcao
frente: testar-ia
categoria: laboratorio
stack: [Python, RAG, LLM as judge]
links:
  repo: https://github.com/HelderSousa07/rag-eval-lab
ordem: 4
rascunho: false
---

## Problem

A plausible answer can hide a failure in retrieval or generation. This lab evaluates both stages in a local RAG system that uses the FastAPI documentation.

## Public version and repo

The lab is in progress. The repository contains the code, tests, and evaluation results.

## How I test the AI itself

I use a set of 140 cases with reference answers and track retrieval metrics separately from the automated judge's scores. A CI gate checks for regressions, and mutation tests show whether the evaluation detects deliberately introduced failures. The next step is to calibrate the judge against human labels.
