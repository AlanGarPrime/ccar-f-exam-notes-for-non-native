---
title: 1.3 Starting a subagent
description: Where the settings are, and what to write in the task.
phrases: [carry, drop, set-the-scope, re-delegate]
sources:
  - title: Subagents in the SDK
    url: https://code.claude.com/docs/en/agent-sdk/subagents
  - title: Configure permissions (Agent SDK)
    url: https://code.claude.com/docs/en/agent-sdk/permissions
  - title: How we built our multi-agent research system
    url: https://www.anthropic.com/engineering/multi-agent-research-system
---

**Main idea.** The coordinator starts a subagent by calling a tool. The exam calls it the **Task tool**, and current versions call it `Agent`. A good call contains the facts, the goal and the form of the answer.

## Where the settings are

This is the Agent SDK in Python:

```python
options = ClaudeAgentOptions(
    allowed_tools=["Read", "WebSearch", "Agent"],  # "Task" in the exam guide
    agents={
        "stats-finder": AgentDefinition(
            description="Finds official transport statistics. Use for passenger numbers.",
            prompt="You collect statistics. Report only numbers that have a source.",
            tools=["WebSearch", "WebFetch"],
        )
    },
)
```

| Field of `AgentDefinition` | Required | What it does |
| --- | --- | --- |
| `description` | yes | Tells the coordinator when to choose this subagent |
| `prompt` | yes | The subagent's system prompt: its role and permanent rules |
| `tools` | no | The only tools it may use. Without this field it gets all tools available to subagents |
| `disallowedTools` | no | Tools to take away |
| `model` | no | Another model, for example `haiku` |
| `maxTurns` | no | A limit on turns. At the limit it returns what it has, marked as partial |

Only `tools` and `disallowedTools` really limit what a subagent can use. "Never edit files" in a prompt is a request, and `description` only helps the coordinator to choose.

:::note[On the exam and in the product now]
Exam Guide v1.2 says that the coordinator's `allowedTools` must include `"Task"`. Without it the coordinator cannot start subagents.

In the current SDK, `allowedTools` means "run without asking", and the `Agent` tool does not ask anyway. To take a tool away, use `disallowedTools`.
:::

## What to write in the task

A subagent has two prompts. `AgentDefinition.prompt` is the same for every run. The task in the tool call is new each time, and it needs four things: the goal (**objective**), the form of the answer (**output format**), advice on **tools and sources**, and the limits (**task boundaries**).

Weak:

```text
Research bus traffic.
```

Better:

```text
Goal: find how many people used city buses each year from 2019 to 2025.
Sources: start with the city's open data site, then news.
Limits: buses only. Another agent covers the metro.
Answer: JSON with year, passengers, source_url, published.
If a year is missing, say so.
```

Give a goal, not a list of clicks. Nobody knows in advance what the search will find. "Open the first three results" fails when the first three are advertisements.

## Keep the source next to the fact

The coordinator passes results from one subagent to another. If the text and the source are separate, the source is lost first. Keep them in one record:

```json
{
  "claim": "Bus trips grew by 8% in 2024",
  "source_url": "https://example.org/bus-2024",
  "page": 7,
  "published": "2025-02-10"
}
```

Pass on the full findings, not a short retelling. If they are large, the subagent can save them to a file and return the path.

## Several subagents at once

Independent tasks can run **in parallel**. For this the coordinator makes several calls **in a single response**. Three jobs of 4 minutes then take about 4 minutes. If each call waits for the one before, they take 12.

## A new subagent or a fork of the session

- The task fits into a prompt: start a new subagent.
- You need the whole history so far, for example to compare two designs after an hour of analysis: use `fork_session`. See [1.7 Sessions](../7-sessions/).

## Traps

- **"The report has no sources, so tell the writer to add them."** Wrong if the writer received text without sources. The coordinator must pass the sources on.
- **"The answer is too general, so raise `maxTurns` or take a larger model."** Wrong if the subagent never got the notes. Put them in the task.
- **"The description says 'read-only', so it cannot change files."** Wrong. Only `tools` and `disallowedTools` control that.
- **"A step-by-step script keeps the subagent on track."** Wrong for research. Give a goal and say what a good result looks like.
