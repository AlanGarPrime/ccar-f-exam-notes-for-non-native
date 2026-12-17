---
title: 3.6 Claude Code in CI
description: How to run Claude without a person at the keyboard.
phrases: [hold-up, fortnight, raise, by-the-time]
sources:
  - title: Run Claude Code programmatically
    url: https://code.claude.com/docs/en/headless
  - title: CLI reference
    url: https://code.claude.com/docs/en/cli-reference
  - title: Claude Code GitHub Actions
    url: https://code.claude.com/docs/en/github-actions
  - title: Get structured output from agents (Agent SDK)
    url: https://code.claude.com/docs/en/agent-sdk/structured-outputs
  - title: Turns and budget (Agent SDK)
    url: https://code.claude.com/docs/en/agent-sdk/agent-loop#turns-and-budget
  - title: Customize Code Review (REVIEW.md)
    url: https://code.claude.com/docs/en/code-review-customize
---

**Main idea.** **CI** is a server that checks your code after every change. Nobody sits there at the keyboard. So the command must contain everything: the prompt, the allowed tools and the format of the answer.

## The most important flag: -p

```bash
# Wrong: opens a conversation and waits for a person
claude "Check this change for security problems"

# Right: does the work, prints the answer and ends
claude -p "Check this change for security problems"
```

If a job in CI hangs and its log is empty, the first thing to check is `-p`. The long form is `--print`.

## Permissions

With `-p` nobody can answer a question about permissions, so a call that needs approval is **denied**. List the tools that the job needs:

```bash
claude -p "Review the changes in this branch. Report only bugs." \
  --allowedTools "Read,Grep,Glob,Bash(git diff *)" \
  --permission-mode dontAsk
```

## An answer for a program

A script needs JSON, not text:

```bash
claude -p "Review the changes in this branch. Report only bugs." \
  --output-format json \
  --json-schema "$(cat review.schema.json)" > review.json
```

| Flag | What you get |
| --- | --- |
| `--output-format json` | JSON with the answer as text in `result`, plus the session ID and the cost |
| `--json-schema` together with it | Data that matches your schema, in `structured_output` |

A request for JSON in the prompt is not a guarantee. The schema is. If Claude could not do the task, `structured_output` is missing, so check that it exists.

## A limit on turns and money

Nobody sees that a job is going round in circles. So give it a limit, and Claude Code will stop by itself:

```bash
claude -p "Review the changes in this branch. Report only bugs." \
  --max-turns 15 \
  --max-budget-usd 2
```

| Flag | What it limits |
| --- | --- |
| `--max-turns` | The number of passes of the [agentic loop](../../domain-1/1-agentic-loop/) |
| `--max-budget-usd` | The cost in US dollars, together with subagents. It is an estimate, and the last answer can go a little over the limit |

Both flags work only with `-p`. Without them there is no limit.

A job that reached the limit is **not finished**. In the JSON answer `subtype` is then `error_max_turns` or `error_max_budget_usd`. Check it before you use the result.

## Your own system prompt

| Flag | What happens to the standard prompt of Claude Code |
| --- | --- |
| `--append-system-prompt "…"` | It stays, and your text is **added** at the end |
| `--system-prompt "…"` | Your text **replaces** all of it, also the advice on tools and the safety rules |

For a review or tests, add. Replace only if the job is not about code at all.

## The reviewer must be independent

A session that has just written the code remembers why it made each decision. It rarely doubts them. Start the review as a separate `claude -p`, without `--continue` and without `--resume` (**independent review instance**). Give it only the changes and the rules.

## The same comments again and again

After each new commit the review reports the same 5 problems, and the developers stop reading it. Give the reviewer its **earlier findings** and ask: "Report only new problems and those that are still not fixed."

Let it check the whole change, not only the last commit. Otherwise it forgets the problems that nobody has fixed.

## Rules only for reviews: REVIEW.md

`CLAUDE.md` is loaded for every task. `REVIEW.md` in the root of the project is only for **code review**: what to report, how serious it is and what to skip. How to write such rules is in [4.1](../../domain-4/1-clear-criteria/).

Two features read this file: Code Review on GitHub and the command `/code-review`. In CI you can run `claude -p "/code-review"`. If you write your own prompt, name the file in it: "Follow the rules in REVIEW.md."

## What the job knows about the project

A run in CI starts without any history. It learns about the project from `CLAUDE.md`. Write there what a good test is, which test data exists and which problems are serious.

If Claude writes tests, show it the tests that you already have. Otherwise it writes some of them a second time.

:::note[In the product now]
`--bare` starts faster because it skips `CLAUDE.md`, hooks, skills and MCP servers. If you use it, give Claude the context with flags such as `--append-system-prompt-file`.
:::

## Now or at night

A check that blocks the merge must be quick, because a developer is waiting. Use a normal request. A report that is needed tomorrow can go through the Batch API at half the price. See [4.5 Batch API](../../domain-4/5-batch/).

## Traps

- **"The job hangs, so give it more time."** Wrong. It is waiting for a person. Use `-p`.
- **"Let the session that wrote the code review it, it knows the code."** Wrong. It also knows its own excuses. Start a separate one.
- **"Write the JSON format in the prompt."** Wrong if a program reads the answer. Use `--json-schema`.
- **"Review only the last commit to avoid repeated comments."** Wrong. Old problems disappear from the report. Pass the earlier findings.
- **"Repeat the rules for tests in the prompt of every job."** Wrong. Write them once in `CLAUDE.md`.
- **"Write in the prompt: stop after 15 steps."** Wrong. This is a request. Use `--max-turns`.
- **"Add our two rules with `--system-prompt`."** Wrong. You lose the whole standard prompt. Use `--append-system-prompt`.
