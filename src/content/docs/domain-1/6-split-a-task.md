---
title: 1.6 Splitting a task
description: Fixed steps or a plan that changes, and why one big pass misses things.
phrases: [do-first, surface, tangle, slip-through]
sources:
  - title: Building effective agents
    url: https://www.anthropic.com/engineering/building-effective-agents
  - title: Effective context engineering for AI agents
    url: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
---

**Main idea.** Ask one question: can you write the list of steps before the work starts? If yes, let your code follow the list. If the steps appear during the work, let the model plan.

| Pattern | Who decides the steps | When to use it | Example |
| --- | --- | --- | --- |
| **Prompt chaining** | Your code, before the start | Each step needs the result of the step before | Pull the terms out of a contract, check them, write a summary |
| **Parallelization** | Your code, before the start | The steps do not depend on each other | Translate one page into five languages |
| **Orchestrator-workers** | The model, during the work | Nobody knows the steps in advance | Find out why some phones cannot open the booking page |

The exam also calls the last one **dynamic** or **adaptive decomposition**.

## A chain with checks

Between two steps your code can check the result and stop the chain. Anthropic calls such a check a **gate**. A chain is slower than one large request, but each step is easier, so the result is more accurate.

"First pull out the terms, then check them, then write a summary" inside one prompt is not a chain. Your code cannot stop it after the middle step.

## A plan that changes

Who decides the steps matters, not the number of agents. Suppose three subagents always check the database, the cache and the network. That is a fixed plan. If the fault is in the payment service, nobody will look there.

For a large task with unknown parts, such as adding monitoring to an old system without documentation:

1. **Map.** Find out what exists and how the parts are connected.
2. **Prioritize.** Start where a failure costs most.
3. **Adapt.** Change the plan when the work shows something new.

Such a loop needs a rule for when to stop, for example "two rounds without new findings".

## Too much in one pass

One request reviews 20 rental contracts. The first three get detailed comments, and the last ones get one line each. A missing signature in contract 15 is not noticed. The same clause is marked in contract 2 and ignored in contract 11.

This is **attention dilution**: the model spreads its attention over too much text. The fix is a **multi-pass** review:

- one pass **for each contract**, to find problems inside it;
- one more pass **across all contracts**, to find conflicts between them.

You need both. Without the last pass nobody compares the contracts with each other.

A larger context window does not solve this. Anthropic describes **context rot**: the more text in the window, the worse the model finds a fact in it. A larger window holds more text but does not give more attention to each page.

## Traps

- **"Take a larger model or a larger window."** Wrong for attention dilution. Split the work.
- **"Sort the files by importance and review them in one request."** Wrong. It is still one overloaded pass.
- **"Review the files in groups of five and stop there."** Wrong. Problems between the groups stay hidden.
- **"An agent that plans is more modern, so use it everywhere."** Wrong for steps that never change. You pay for planning and get different results each time.
- **"Fix the list of steps for an open investigation."** Wrong. The important step may not be on the list.
