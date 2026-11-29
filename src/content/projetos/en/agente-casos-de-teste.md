---
titulo: An agent that writes the sprint's test scenarios
resumo: An AI agent that reads the sprint's user stories, checks the product documentation and proposes test scenarios for the team to review.
status: publicado
frente: ia-no-qa
resultado:
  valor: "1 day"
  legenda: was 3 to 4, with almost twice the coverage
  passou: true
categoria: caso-real
metricas:
  - valor: 88–96%
    legenda: expected facts, up from 37%
  - valor: 95–100%
    legenda: sources cited, up from 0%
stack: [Python, LLM, RAG, Qdrant, fastembed, Jira, Zephyr]
links:
  repo: https://github.com/HelderSousa07/ai-test-case-study
  video: /projetos/agente-casos-de-teste.mp4 # poster: mesmo nome, .jpg
  linkedin: https://www.linkedin.com/posts/helder-sousa-qa_qa-testesdesoftware-inteligenciaartificial-ugcPost-7532431288784338944-O7mi/
ordem: 1
---

## Problem

Writing each sprint's scenarios took the team 3 to 4 days, and coverage depended on who
wrote them. Asking an LLM for test cases with only the story does not fix it: the story
says *what* should happen, not the product rules (exact messages, limits, prices,
exceptions). The model fills those gaps with guesses, and a confident guess looks just
like a real rule.

## What I did and the result

This study came from a real problem at work. Over three versions I built a tool that
fetches the task from Jira, checks the product wiki and sends the reviewed cases straight
to Zephyr. Writing the scenarios went from 3–4 days down to 1 day, with almost twice the
coverage. How I got there, and what each version taught me, is in the article
[How I cut test case writing from 3 days to 1](/en/content/como-construi-o-agente-de-casos-de-teste/).

## Public version and repo

The GitHub repo is not the tool from work. It is a study based on this case, at a much
smaller scope, built to show the idea that solved the problem: giving the model the product
context. The work code cannot leave work, so I rebuilt only that part from scratch, with a
fictional store, ShopDemo, and an 8-page wiki. The platform, the login and the Zephyr
integration are left out. Anyone can run it and adapt it to their own team, with no API key.

Same story, same model, same criterion: *"only one coupon can be applied per order"*.

**Story only:**

```gherkin
Scenario: Second coupon code is rejected when one is already applied
Given the coupon code "FIRST10" is already applied
When the shopper applies a second coupon code "SECOND15"
Then the message "Only one coupon can be applied per order" is displayed
```

**With the wiki, citing its source (`coupons#applying-a-coupon`):**

```gherkin
Scenario: Apply a second coupon to replace an existing active coupon
Given the customer has applied coupon "FIRST10" to the order
When the customer applies a second valid coupon code "SECOND20"
Then the system displays the message "Coupon replaced"
```

The first one looks specific, and it is wrong: in ShopDemo a second coupon *replaces* the
first. Run as written, it would open a false bug. The rule is in the wiki, not in the
story, and no prompt can guess it.

## How I test the AI itself

Five stories with a gold file (the wiki sections and facts a good suite should contain)
score each prompt and model with deterministic metrics: the same output always gets the
same score, and it runs in CI without a key. Results in the public study, on two models
from different vendors:

| Prompt | Expected facts | Expected sources |
|---|---|---|
| Story only | 37% | 0% |
| Story + wiki | 88–96% | 95–100% |

Both models covered every criterion either way. The gap is not coverage of the story, it
is coverage of the **rules**, and it comes from the context, not the model.

Metrics do not replace the reviewer. In one run the model expected the tax to stay the same
after a discount; the rule lived on another page, the search did not bring it and no metric
caught it. The AI drafts, the QA decides.

## What I take to any team

- **The edge is the context, not the prompt.** A better prompt asks for exact values, but
  it cannot supply rules the model has never seen.
- **Make the AI cite its sources.** A case that says where its expected result comes from
  takes seconds to review.
- **Start with a small gold set and measure the baseline.** Five stories were enough to
  compare "story only" with "story + wiki".
