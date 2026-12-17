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

## The reviewer must be independent

A session that has just written the code remembers why it made each decision. It rarely doubts them. Start the review as a separate `claude -p`, without `--continue` and without `--resume` (**independent review instance**). Give it only the changes and the rules.

## The same comments again and again

After each new commit the review reports the same 5 problems, and the developers stop reading it. Give the reviewer its **earlier findings** and ask: "Report only new problems and those that are still not fixed."

Let it check the whole change, not only the last commit. Otherwise it forgets the problems that nobody has fixed.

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
