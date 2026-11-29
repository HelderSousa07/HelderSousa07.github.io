---
titulo: Agente que escreve os cenários de teste da sprint
resumo: Um agente de IA que lê as histórias da sprint, consulta a documentação do produto e propõe cenários de teste para o time revisar.
status: publicado
frente: ia-no-qa
resultado:
  valor: "1 dia"
  legenda: antes 3 a 4, com quase o dobro de cobertura
  passou: true
categoria: caso-real
metricas:
  - valor: 88–96%
    legenda: fatos esperados, antes 37%
  - valor: 95–100%
    legenda: fontes citadas, antes 0%
stack: [Python, LLM, RAG, Qdrant, fastembed, Jira, Zephyr]
links:
  repo: https://github.com/HelderSousa07/ai-test-case-study
  video: /projetos/agente-casos-de-teste.mp4 # poster: mesmo nome, .jpg
  linkedin: https://www.linkedin.com/posts/helder-sousa-qa_qa-testesdesoftware-inteligenciaartificial-ugcPost-7532431288784338944-O7mi/
ordem: 1
---

## Problema

Escrever os cenários de cada sprint tomava de 3 a 4 dias do time, e a cobertura dependia
de quem escrevia. Pedir os casos a um LLM só com a história não resolve: a história diz
*o que* deve acontecer, não as regras do produto (mensagens exatas, limites, preços,
exceções). O modelo preenche essas lacunas com palpites, e um palpite confiante parece
igual a uma regra real.

## O que fiz no trabalho e resultado

Este estudo nasceu de um problema real no trabalho. Construí, em três versões, uma
ferramenta que busca a tarefa no Jira, consulta a wiki do produto e envia os casos
revisados direto ao Zephyr. A escrita dos cenários caiu de 3–4 dias para 1 dia, com quase
o dobro de cobertura. Conto como cheguei nela, e o que cada versão ensinou, no artigo
[Como tirei a escrita de casos de teste de 3 dias para 1](/conteudo/como-construi-o-agente-de-casos-de-teste/).

## Versão pública e repositório

O repositório no GitHub não é a ferramenta do trabalho. É um estudo baseado nesse caso,
num escopo bem menor, feito para mostrar a ideia que resolveu o problema: dar ao modelo
o contexto do produto. O código do trabalho não pode sair de lá, então recriei só essa
parte do zero, com uma loja fictícia, a ShopDemo, e uma wiki de 8 páginas. A plataforma, o
login e a integração com o Zephyr ficaram de fora. Qualquer pessoa pode rodar e adaptar
para o próprio time, sem chave de API.

Mesma história, mesmo modelo, mesmo critério: *"só um cupom pode ser aplicado por pedido"*.

**Só com a história:**

```gherkin
Scenario: Second coupon code is rejected when one is already applied
Given the coupon code "FIRST10" is already applied
When the shopper applies a second coupon code "SECOND15"
Then the message "Only one coupon can be applied per order" is displayed
```

**Com a wiki, citando a fonte (`coupons#applying-a-coupon`):**

```gherkin
Scenario: Apply a second coupon to replace an existing active coupon
Given the customer has applied coupon "FIRST10" to the order
When the customer applies a second valid coupon code "SECOND20"
Then the system displays the message "Coupon replaced"
```

O primeiro parece específico e está errado: na ShopDemo o segundo cupom *substitui* o
primeiro. Executado como está, abriria um falso bug. A regra está na wiki, não na
história, e nenhum prompt adivinha isso.

## Como eu testo a própria IA

Cinco histórias com um gabarito (as seções da wiki e os fatos que uma boa suíte deve
conter) medem cada prompt e cada modelo com métricas determinísticas: a mesma saída
sempre recebe a mesma nota, e roda no CI sem chave. Resultado no estudo público, em dois
modelos de empresas diferentes:

| Prompt | Fatos esperados | Fontes esperadas |
|---|---|---|
| Só a história | 37% | 0% |
| História + wiki | 88–96% | 95–100% |

Os dois modelos cobriram todos os critérios nos dois casos. A diferença não é cobertura
da história, é cobertura das **regras**, e ela vem do contexto, não do modelo.

As métricas não substituem quem revisa. Numa rodada o modelo esperou que o imposto
continuasse igual depois de um desconto; a regra estava em outra página, a busca não
trouxe e nenhuma métrica pegou. A IA rascunha, o QA decide.

## O que levo para qualquer time

- **O diferencial é o contexto, não o prompt.** Um prompt melhor pede valores exatos, mas
  não fornece regras que o modelo nunca viu.
- **Faça a IA citar as fontes.** Um caso que diz de onde vem o resultado esperado se
  revisa em segundos.
- **Comece com um gabarito pequeno e meça a linha de base.** Cinco histórias bastaram para
  comparar "só a história" com "história + wiki".
