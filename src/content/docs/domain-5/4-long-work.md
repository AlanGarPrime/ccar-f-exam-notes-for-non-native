---
title: 5.4 Long work in a large project
description: Notes on the disk, subagents, /compact and a file with the state of the work.
phrases: [pull-into, spend-context, carry, hold]
sources:
  - title: Effective context engineering for AI agents
    url: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
  - title: Effective harnesses for long-running agents
    url: https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents
  - title: What survives compaction (Claude Code)
    url: https://code.claude.com/docs/en/context-window#what-survives-compaction
  - title: Create custom subagents (Claude Code)
    url: https://code.claude.com/docs/en/sub-agents
---

**Main idea.** After hours of reading code, early discoveries are lost among thousands of lines. Write discoveries to a **file**, give long searches to **subagents**, and shorten the conversation before it becomes a problem.

## How to notice the problem

In the morning Claude found that the class `PriceRules` reads discounts from `discounts.yaml`. In the afternoon it answers: "Such classes **typically** read settings from a database."

It speaks about what is usual and not about what it found. Or two answers about the same class contradict each other. This is called **context degradation**. The window is not full, but there is too much text in it.

## Notes in a file

This is the main method. The exam calls such a file a **scratchpad**:

```markdown
# Notes: prices

- `PriceRules` (src/prices/rules.ts) reads discounts from config/discounts.yaml
- `TaxTable` (src/prices/tax.ts) has the rates for 2025 only
- The total is rounded in two places: rules.ts and invoice.ts
```

- **Write at once**, from the beginning of the work.
- **Write exactly:** names, paths, numbers. "There is something about discounts" will not help later.
- **Read before you answer.** A file that nobody opens is useless. Put this rule into the instructions.
- **One file for each agent.** If several agents write to one file at the same time, they destroy each other's notes.

## Subagents for long searches

"Find all tests that use prices" returns hundreds of lines that you need only once. A subagent reads them in its own context and returns a short answer. The main advantage here is a **clean context** (**context isolation**), not speed.

Do a small search in the main session. A subagent starts from zero and needs time.

## From one stage to the next

First three subagents study the parts of the project. Then three others follow a payment through these parts. The second group **does not know** what the first one found.

The coordinator puts a short summary of stage one into each task of stage two (**summary injection**). Without it every subagent studies the project again. The full conversation is too much.

## /compact and /clear

- `/compact` replaces the conversation with a summary. Say what must stay: `/compact keep the list of price rules`. Use it **before** the window is full.
- `/clear` starts from zero. Use it for a different task.

A summary loses details, so use it **together with notes in a file**. The main `CLAUDE.md` is loaded again after `/compact`. Files that Claude has read are not: it gets only the paths of the last few changed files.

## If the work stops halfway

The program crashes after two of five agents have finished. To avoid starting again, the coordinator keeps a file with the state of the work, a **state manifest**:

```json
{
  "stage": 2,
  "agents": [
    { "id": "study-prices", "status": "done", "result": "state/prices.json" },
    { "id": "study-invoices", "status": "done", "result": "state/invoices.json" },
    { "id": "follow-payment", "status": "in_progress", "result": null }
  ]
}
```

After a restart the coordinator reads this file first. It does not repeat what is done, and it puts the saved results into the new tasks. JSON is better than Markdown here: Anthropic noticed that the model damages it less often.

:::note[On the exam and in the product now]
Today Claude Code can also resume a subagent with its full history after a restart. On the exam, the answer is the state manifest.
:::

## Traps

- **"Claude forgets what it found, so take a larger window."** Wrong. Less text helps, not more space.
- **"Start a new session and search more carefully."** Wrong. Everything found so far is lost. Save it first.
- **"Use `/compact` only when the window is full."** Wrong. By then the quality has already fallen.
- **"The new subagents know the results of the first ones."** Wrong. Put a summary into their task.
- **"All agents write to one common file."** Wrong. Give each one its own.
