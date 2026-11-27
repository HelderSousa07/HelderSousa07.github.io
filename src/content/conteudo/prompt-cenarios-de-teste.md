---
# RASCUNHO: prompt de exemplo para o Helder substituir
tipo: prompt
titulo: Prompt para gerar cenários de teste a partir de uma história
resumo: Cole a história e os critérios de aceite; o modelo devolve cenários em Gherkin, com casos de borda.
temas: [cenários, llm]
data: 2026-11-20
leitura: 2 min
rascunho: true
---

Você é um analista de QA sênior. Vou te passar uma história de usuário e os critérios de aceite.

Gere cenários de teste em Gherkin (Dado / Quando / Então) que cubram:
1. o caminho feliz de cada critério de aceite;
2. entradas inválidas e limites;
3. permissões e estados vazios.

Regras:
- um cenário por comportamento, sem repetir passos desnecessários;
- marque com [DÚVIDA] tudo o que a história não deixa claro, em vez de inventar;
- no fim, liste os riscos que você não conseguiu cobrir.

História:
{{cole aqui}}
