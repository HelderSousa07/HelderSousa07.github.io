---
tipo: artigo
titulo: How I cut test case writing from 3 days to 1, in three versions
resumo: From a copy-and-paste prompt to a platform wired to Jira and Zephyr that checks the product wiki. What each version solved and what it left for the next one.
temas: [scenarios, rag, automation]
data: 2026-11-28
leitura: 6 min
idioma: en
---

Writing each sprint's scenarios took the team 3 to 4 days, and coverage depended on who
wrote them. When we got access to AI at work, I proposed automating that part. It did not
come out finished. I started with the simplest thing, used it for real, looked at what
still hurt and only then took the next step. It took three versions, each born from the
problem the previous one left.

## Version 1: a standard prompt

The first step was finding out whether AI helped at all. We built a prompt that took the
story and returned the cases in Gherkin. It helped, but daily use made two problems clear.

The rest stayed manual: copy the answer, paste it into Zephyr, keep some cases, rewrite
others. And the cases were generic. I tackled the repetitive work first, since it was the
easiest to measure.

## Version 2: a platform wired to Jira and Zephyr

If the bottleneck was moving text from one place to another, the tool had to talk to Jira
and Zephyr directly. I built a web app to remove the copy and paste. Each person signs in
and saves their own Jira token (the same one works for Zephyr). The flow:

- enter the task ID and the platform fetches its description from the Jira API;
- the description shows up in a free text field, where you can add what the story leaves out;
- pick the model (an open source one, GPT-OSS, or Gemini) and generate the cases, with a
  fixed platform prompt added to the text;
- edit the cases on screen, tick the good ones and click send: they are created in Zephyr
  and linked to the task.

The Jira MCP connector was not allowed in our environment, so the integration went straight
through the Jira and Zephyr REST APIs. If you cannot use MCP, the API does the job.

## Version 3: bringing the wiki to the model

The platform removed the repetitive work, but the cases were still generic. My first thought
was a better prompt, until I saw the real problem.

The story says *what* should happen, not the product rules: exact messages, limits, prices,
exceptions. The model fills those gaps with guesses, and a confident guess looks just like a
real rule. No prompt teaches what is not in the text.

The rules lived in the projects' wiki, so the fix was to bring the wiki to the model: I
started storing the documentation in a vector database and, on each generation, retrieving
the passages related to the task and sending them along (RAG).

## Result

From 3–4 days down to 1 day, with almost twice the coverage. The AI drafts, the team reviews
and decides what goes into Zephyr.

## The public study

The work code cannot leave work. To show the core idea, that product context matters more
than the prompt, I rebuilt only that part as an [open study](/en/projects/agente-casos-de-teste/),
with a fictional store and an 8-page wiki. It has the "story only" vs "story + wiki"
comparison and how I measure the AI itself. The
[repo](https://github.com/HelderSousa07/ai-test-case-study) runs with no API key.

## What I would do again

- **Start simple and use it before you build.** The version 1 prompt showed the two real
  problems. Without it, I would have built the wrong platform.
- **Solve one problem at a time.** The platform did not make the cases better, it only
  removed the repetitive work. That made it clear the problem left was a different one.
- **When the answer is generic, look at what the model received.** Before rewriting the
  prompt, ask whether the missing information is in the text at all.
