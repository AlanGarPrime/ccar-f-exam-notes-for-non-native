---
title: 2.3 Tools for each agent and tool_choice
description: Why fewer tools work better, and how to make Claude call one.
phrases: [must-not, round-trip, earn-its-place, route, give-up]
sources:
  - title: Define tools
    url: https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools
  - title: Strict tool use
    url: https://platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use
  - title: Scale to many tools with tool search (Agent SDK)
    url: https://code.claude.com/docs/en/agent-sdk/tool-search
  - title: Writing effective tools for agents
    url: https://www.anthropic.com/engineering/writing-tools-for-agents
---

**Main idea.** Give each agent a small set of tools for its own job. The `tool_choice` setting does something different: it decides whether Claude **must** call a tool.

## Fewer tools, better choice

With many tools, each choice is harder, and mistakes are more frequent (**tool overload**). The model has not become weaker. It has more similar options to compare.

An agent also uses tools that it does not need. If the agent that writes a report has web search, sooner or later it starts to search by itself. "Do not search" in the prompt is a request. Taking the tool away is a guarantee.

:::note[On the exam and in the product now]
The exam compares **4 or 5 tools** per agent with **18**. The documentation says that accuracy falls when more than 30 to 50 tools are loaded at once. For such cases there is **tool search**: Claude finds the tool it needs and loads only that one.
:::

## Choose the fix

| Problem | Fix |
| --- | --- |
| There are few tools, but two of them look alike | Improve the descriptions. See [2.1](../1-tool-descriptions/) |
| One agent has tools for several different jobs | Divide the jobs between agents, 4 or 5 tools each |
| Many tools differ in one small detail | Make one tool with an argument: `convert_file` with `format` |
| A tool can do more than the agent needs | Replace it with a narrow one |

The last line is the principle of **least privilege**. `run_sql` can read and delete anything. `get_passenger_count` takes a line and a year and can do nothing else.

Moving half of the tools to a second MCP server does not help. Claude still sees all of them.

## A narrow tool for a frequent small task

A writer agent often checks how a station name is spelled. Each time it asks the coordinator, and the coordinator asks the search agent. Most checks are trivial, but each one costs a **round trip**.

Give the writer a narrow tool, `check_station_name`. Difficult questions still go through the coordinator. The exam calls this a **scoped cross-role tool**. Full web search for the writer would be too much.

## tool_choice

This is a field of the request to the Messages API:

```json
{
  "tool_choice": { "type": "tool", "name": "read_document_header" }
}
```

| Value | What Claude does | When to use it |
| --- | --- | --- |
| `auto` | Decides itself whether to call a tool. The default | The agent may also answer with text |
| `any` | Must call a tool and chooses which one | You need structured data, and there are several forms: an invoice, a contract, a letter |
| `tool` | Must call the tool you name (**forced tool**) | One particular step must come first |
| `none` | Cannot call tools | You need only text |

To start with a required step, name the tool in the first request. Then use `auto` in the next ones. `any` does not help here, because Claude may choose another tool.

`strict: true` in a tool definition is a different guarantee. The arguments will match your schema, but the tool may still not be called.

To stop parallel calls, add `"disable_parallel_tool_use": true` inside the `tool_choice` object.

:::note[In the product now]
Claude Opus 5.5, Sonnet 5.5 and Fable 5.1 and 5.2 do not accept `any` and `tool`: the API returns a 400 error. Use `auto` with `strict: true`, or structured outputs. On the exam, answer with `any` and `tool`.
:::

## Traps

- **"The agent has 18 tools and often chooses wrong, so take a larger model."** Wrong. Divide the tools between agents by job.
- **"Keep all tools and set `tool_choice` for each agent."** Wrong. This setting does not take tools away.
- **"`auto` is enough, the prompt asks for JSON."** Wrong if you need structured data every time. Claude may answer with text.
- **"Send every small check through the coordinator."** Wrong when there are many simple ones. Give a narrow tool.
- **"Give the writer all search tools, it is simpler."** Wrong. It will start to do the work of another agent.
