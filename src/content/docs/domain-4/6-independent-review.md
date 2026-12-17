---
title: 4.6 Independent review in several passes
description: Who should check the work, how to divide a large review, and what to do with uncertain findings.
phrases: [calibrated, at-face-value, surface, spell-out]
sources:
  - title: Best practices for Claude Code
    url: https://code.claude.com/docs/en/best-practices
  - title: Prompting Claude Opus 4.8 (code review)
    url: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-4-8
  - title: Prompting Claude Opus 5
    url: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5
  - title: Code Review
    url: https://code.claude.com/docs/en/code-review
---

**Main idea.** A session that has written something is a poor reviewer of it: it remembers its own arguments and tends to agree with them. Let a session with a **clean context** do the review. Divide a large review into passes, and keep **finding** problems apart from **filtering** them.

## What is independent

| Who reviews | Independent? |
| --- | --- |
| The same session: "now check your work" | No |
| The same session with more time to think | No |
| The same session, continued with `--resume` | No |
| A new session that gets only the code and the requirements | **Yes** |
| A new subagent that gets only the code and the requirements | **Yes** |

The model can be **the same**. What matters is that the reviewer does not see the author's arguments.

Tell the reviewer what to check: "Every requirement from `PLAN.md` is done, and every special case has a test. Report what is missing. Do not comment on style." Without such a task it approves everything or finds fault with small things.

:::note[In the product now]
The newest models check their own work better than before. For Claude Opus 5, Anthropic even advises removing general instructions like "check everything again" from prompts. On the exam, an independent reviewer is still the right answer.
:::

## A large change: two kinds of passes

One request reviews 18 files. Some get detailed comments, and others get almost none. The same mistake is reported in one file and accepted in another. This is **attention dilution**, see [1.6](../../domain-1/6-split-a-task/).

1. **One pass for each file** (**per-file pass**). It finds errors inside the file.
2. **One pass across the files** (**cross-file integration pass**). It checks how they work together.

Here is an error that only the second pass can find. `search.ts` sends dates in local time, and `booking.ts` expects UTC. Each file is correct by itself.

## First find, then filter

If you tell the reviewer "report only serious problems", it finds a smaller one and says nothing. You will never know about it. So divide the work:

1. **Find.** "Report every problem, also those you are not sure about. For each one give the severity and your confidence."
2. **Check.** A second pass looks at each finding in the code and removes the false ones.
3. **Sort.** Remove repetitions and put the most serious ones first.

## What to do with uncertain findings

```json wrap
{
  "file": "booking.ts",
  "line": 42,
  "problem": "Two guests can book the last room at the same time",
  "severity": "critical",
  "confidence": 0.55,
  "evidence": "Free rooms are counted before the payment and not checked again after it"
}
```

- **High confidence:** the finding goes straight to the author of the code.
- **Low confidence:** an experienced reviewer looks at it first. The author gets it only if it is confirmed.

So the author does not lose time on false alarms. This is called **confidence-based routing**.

But what does 0.55 mean? It is only Claude's own estimate. Before you choose a limit, **calibrate** it: take old findings where you know the truth and see how often Claude was right at 0.5, at 0.7 and at 0.9. See [5.5](../../domain-5/5-human-review/).

## Traps

- **"Ask the same session to look at its code again, more critically."** Wrong. Its arguments are still in the context.
- **"The reviewer must be another model."** Wrong. It needs a clean context.
- **"The change has 18 files, so take a model with a larger window."** Wrong. Divide the review into passes.
- **"Review all files three times and keep what was found twice."** Wrong. All three passes are overloaded in the same way.
- **"Tell the first pass to report only serious problems."** Wrong. Filter in a separate step.
