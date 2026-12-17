---
title: 1.2 Coordinator and subagents
description: Why one agent gives out the work, and what a subagent does not know.
phrases: [hop, round-trip, re-delegate, drop, set-the-scope]
sources:
  - title: Subagents in the SDK
    url: https://code.claude.com/docs/en/agent-sdk/subagents
  - title: Create custom subagents (Claude Code)
    url: https://code.claude.com/docs/en/sub-agents
  - title: How we built our multi-agent research system
    url: https://www.anthropic.com/engineering/multi-agent-research-system
---

**Main idea.** One agent, the **coordinator**, splits the task, gives the parts to **subagents** and joins their results. A subagent does not see the coordinator's conversation. The coordinator must write everything the subagent needs into its task.

This design is called **hub-and-spoke**: the coordinator is the hub of a wheel, and the subagents are the spokes.

## Why everything goes through the coordinator

- **Observability.** You see all the work in one place.
- **Consistent error handling.** The coordinator checks every result by the same rules.
- **Controlled information flow.** Each subagent gets only what it needs.

## What a subagent knows

| What | Does the subagent get it? |
| --- | --- |
| The task that the coordinator wrote for it | Yes |
| Its own system prompt | Yes, from its definition |
| The project's `CLAUDE.md` | Yes, by default |
| Tools | Those in the `tools` field. Without this field, all tools available to subagents |
| The coordinator's conversation and tool results | **No** |
| The coordinator's system prompt | **No** |
| Results of other subagents | **No**, unless the coordinator passes them on |

Here is how this goes wrong. A user asks for a report on the metro and adds: "Leave out the airport line." Later the coordinator writes to a subagent: "Collect passenger numbers for all metro lines." The report includes the airport line.

The subagent made no mistake. It never saw the user's words. The fix is to write the limit into the task: "all metro lines except the airport line".

These changes do not help, because the fact still does not reach the subagent:

- more tools or a larger model;
- a rule in its system prompt, such as "follow the user's wishes";
- resuming the same subagent. It gets back its own history, not the coordinator's.

## What the coordinator does

1. **Chooses subagents for this request.** A simple question may need one subagent or none.
2. **Divides the work** so that the parts do not overlap and nothing is left out.
3. **Looks for gaps** in the results and sends a narrow follow-up task. It needs a rule for when to stop.
4. **Joins the results** into one answer.

## When a whole area is missing

A report on city transport covers the metro and buses in detail. It says nothing about bicycles, ferries or taxis. Each subagent did its part well.

Look at the list of parts first. If bicycles were never on it, the cause is the coordinator's **decomposition**, the way it divided the task. Better search tools or a better writer will not fix that.

## What it costs

Anthropic [measured its own research system](https://www.anthropic.com/engineering/multi-agent-research-system) in 2025. An agent used about 4 times more tokens than a chat, and a multi-agent system about 15 times more.

Parallel subagents finish when the slowest one finishes, but you pay for all of them. So use them when the parts are independent and the result is worth the price.

:::note[On the exam and in the product now]
The exam uses the basic rule: subagents are isolated, and all communication goes through the coordinator.

Claude Code can do more today. A subagent can start its own subagents, up to three levels below the main conversation. Named agents can send each other messages. A **fork** is a subagent that starts with a copy of the whole conversation.
:::

## Traps

- **"Let the subagents talk to each other, it saves a step."** Wrong. You lose all three advantages of the hub.
- **"Subagents share memory with the coordinator."** Wrong. They know only their own prompt and task.
- **"The report has a gap, so improve the subagent that searches."** Wrong if nobody asked it about that area. Find the step where the mistake began.
- **"Send every request through all subagents, to be safe."** Wrong. Choose them for the request.
