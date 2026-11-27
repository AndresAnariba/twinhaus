---
name: wiki-query
description: Answer a question from the twinhaus wiki with citations. Use when the user asks what was decided, why something is done a certain way, how a component works, or "what does the wiki say about ...".
allowed-tools: Read, Glob, Grep, Bash(python *wiki_log.py*)
---

# wiki-query

Rules: `wiki/CLAUDE.md`.

## Inputs
- A question.

## Steps
1. Read `wiki/index.md`, then the folder indexes that look relevant (progressive disclosure).
   Include `wiki/private/index.md` when the question is about the real house and the file exists.
2. Read the candidate pages. Use Grep for terms that the indexes do not surface.
3. Answer concisely. Cite each claim with a link to the page it comes from. Mark anything
   that is `decision_status: proposed` or `status: draft` as not final.
4. If the wiki does not contain the answer, say so. Do not fill gaps from general knowledge
   without labelling it.
5. If the answer is a reusable synthesis (a comparison, an overview), offer to file it as a
   page with the `wiki-ingest` skill.

## Outputs
- The answer with citations, plus gaps and contradictions noticed on the way.

## Done criteria
- Every factual statement is backed by a cited page or labelled as not from the wiki.
- Answers given outside this machine (issues, PRs, public docs) contain nothing from `private/`.
- If a page was created or changed, a `query` entry was appended to `log.md`.
