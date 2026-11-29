---
titulo: Can a VLM approve menu photos on its own?
resumo: A harness that measures, with 200 labeled photos and 5 rules, whether a menu photo validator built on a vision-language model can go to production. The gate is 94% accuracy.
status: em-construcao
frente: testar-ia
resultado:
  valor: "90%"
  legenda: "94% gate: version rejected"
  passou: false
categoria: laboratorio
metricas:
  - valor: 90.0%
    legenda: per-image accuracy, 94% gate
  - valor: 98.8%
    legenda: precision when rejecting, in v6
stack: [Python, FastAPI, Ollama, qwen2.5vl:7b, Food-101]
links:
  repo: https://github.com/HelderSousa07/menu-photo-vlm-qa
ordem: 2
---

## Problem

A delivery app receives menu photos uploaded by restaurants, and every photo must follow
rules: no text on top, no hands, the right dish, a real photo and a well-framed dish. A
vision-language model (VLM) can do this screening, but "seems to work" is not a production
criterion. The question is whether it is accurate enough to ship, and how to prove it with
numbers.

## What I did and the result

An independent study project. I built a validator that takes the photo and the item name
and approves or rejects it against 5 rules (`no_text`, `no_hands`, `matches_name`,
`real_photo`, `whole_centered`), with `qwen2.5vl:7b` running locally through Ollama. Around
it, a harness sends the photos in batches of 20, measures the result and exits with 0 only
if per-image accuracy reaches 94%, ready for CI.

The best prompt reached **90.0%**. The gate was not met and the version was **rejected**.
That is the finding: the test itself stopped the model.

## Public version and repo

The validator and harness code is on GitHub: [menu-photo-vlm-qa](https://github.com/HelderSousa07/menu-photo-vlm-qa).

The images come from Food-101 (research use) and are not redistributed: the scripts
download them.

## How I test the AI itself

- **A labeled, separate dataset.** 200 test photos (5 categories × 40: 20 approved and 4 per
  rule, each rejected one with exactly one defect) and 50 tuning photos. The prompt was only
  tuned on the tuning set; the test set runs once per version.
- **A confusion matrix, not just accuracy.** "Positive" means rejecting the image. From v2 to
  v6, false positives dropped from 9 to 1, but false negatives stayed at 19.

| Version | Accuracy | Precision | Recall | Right reason | s/image |
|---|---|---|---|---|---|
| v2 (first prompt) | 86.5% | 90.1% | 82.0% | 98.8% | 6.15 |
| v6 (after tuning) | 90.0% | 98.8% | 81.0% | 100% | 2.45 |

- **Per rule.** `real_photo` was 100% accurate; `no_text` and `matches_name` had 100% recall.
  The weak spot is `whole_centered`, with 25% recall: a local 7B model does not judge framing
  reliably from prompt wording alone.
- **Answer key limitation.** The photo pre-selection was drafted with help from another model
  and accepted by me; the photos with hands were checked one by one. It is not a
  double-reviewed human answer key.

## What I take to any team

- **Set the gate before you run.** With 94% decided up front, 90% is a clear fail, not a
  debate.
- **Keep tuning and test apart.** Tuning the prompt while looking at the test set inflates
  the number.
- **Look per rule.** A 90% average hides a rule with 25% recall, and that rule decides the
  next step.
