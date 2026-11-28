---
# DRAFT: sample text for Helder to replace
titulo: An agent that writes the sprint's test scenarios
resumo: An AI agent that reads the sprint's user stories and proposes test scenarios for the team to review.
status: publicado
categoria: caso-real
metricas:
  - valor: 1 day
    legenda: down from 3 to 4 days
  - valor: ~2×
    legenda: coverage
stack: [Python, LLM, RAG, vector database, Jira, Zephyr]
links: {}
ordem: 1
rascunho: true
---

## Problem

PENDING: the pain in two or three sentences.

## What I did and the result

The agent reads each task's requirements in Jira and combines them with the projects'
wiki documentation, stored in a vector database (RAG). With that context it generates test
cases that the team reviews and records in Zephyr.

Result: from 3–4 days down to 1 day, with almost twice the coverage.

## Public version and repo

PENDING: how I rebuilt the idea with open data, plus the repository link.

## How I test the AI itself

PENDING: the golden set, the metrics and how I review the output before trusting it.
