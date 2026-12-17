---
title: 2.2 Tool errors
description: How a tool reports a failure so that the agent knows what to do next.
phrases: [surface, raise, plausible, how-respond]
sources:
  - title: "MCP specification: tools"
    url: https://modelcontextprotocol.io/specification/latest/server/tools
  - title: Give Claude custom tools (Agent SDK)
    url: https://code.claude.com/docs/en/agent-sdk/custom-tools
  - title: Handle tool calls
    url: https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls
---

**Main idea.** When a tool fails, its answer must tell Claude what went wrong and what to do next. In MCP this is a normal result with `isError: true` and an explanation. "Operation failed" does not help at all.

## Two kinds of errors in MCP

| Kind | Example | What Claude can do |
| --- | --- | --- |
| **Protocol error** | Unknown tool, broken request | Usually nothing. Claude may not even see it. Fix the code |
| **Tool execution error** | A service is down, a date has the wrong format, a rule forbids the action | Read the explanation and react |

So if a date has the wrong format, return a result with `isError: true`, not a protocol error. Then Claude can correct the date and try again.

## A useful error

A guest wants to leave the room later than usual:

```json wrap {2,10-11}
{
  "isError": true,
  "content": [
    {
      "type": "text",
      "text": "Business rule, do not retry: no late check-out on 14 May, the hotel is full. Offer luggage storage."
    }
  ],
  "structuredContent": {
    "errorCategory": "business",
    "isRetryable": false,
    "message": "No late check-out on 14 May, the hotel is full. Offer luggage storage."
  }
}
```

`isError` is part of MCP. The names `errorCategory` and `isRetryable` come from the exam guide, which also writes the second one as `retriable`. In your own tools they are an agreement between you and your agent.

In the Claude API the field has another spelling: `"is_error": true` inside the `tool_result` block.

:::caution[Check what reaches Claude]
In the Agent SDK for Python, a `@tool` function passes on only `content` and `is_error`. In TypeScript, if you set `structuredContent`, the text blocks do not reach Claude. Put the full explanation where Claude will read it. If you are not sure, put it in both places.
:::

## Four categories

| `errorCategory` | Example | `isRetryable` | What the agent does |
| --- | --- | --- | --- |
| `transient` | The booking system did not answer in 10 seconds | `true` | Waits and repeats the same call |
| `validation` | The date is `14.05` and not `2026-05-14` | `false` | Corrects the arguments and makes a new call |
| `business` | A hotel rule forbids the action | `false` | Explains the rule, offers another way or calls a person |
| `permission` | The assistant's key can read but not write | `false` | Asks for access or calls a person |

`isRetryable` answers a narrow question: can **exactly the same call** work later? If the answer is `false`, the agent does not stop. It tries something else, and the category says what.

When you repeat a `transient` call, wait longer each time: 1 second, 2, 4. This is called **exponential backoff**. Set a limit on the number of attempts.

## Nothing found or could not look

A guest asks: "Do you have a free double room on 14 May?"

- The tool reached the database and found no rooms. This is a **success** with an empty list (**valid empty result**). There is nothing to repeat.
- The tool did not reach the database. This is an **error** (**access failure**).

If the tool returns an empty list in both cases, the assistant says "No free rooms" although nobody has checked. The answer sounds right and is wrong.

## Errors in a team of agents

A subagent collects prices from 8 ferry companies. One site does not answer at first, and another one needs a password.

1. The subagent repeats the first request itself. The coordinator does not need to know.
2. It cannot solve the password problem. It returns 7 prices and one open problem: which site, what happened, what it tried.

The rule is **recover locally, propagate only what you cannot solve**.

## Traps

- **"The search returned nothing, so try again."** Wrong if the search worked. An empty result is an answer.
- **"Return an empty list when the service is down, so the agent does not stop."** Wrong. The agent will treat it as a fact.
- **"`isRetryable: false` means that the task is over."** Wrong. Only this exact call is useless.
- **"The refund is over the limit, so mark the error as retryable."** Wrong. The rule will be the same next time.
- **"One source failed, so the subagent must stop everything."** Wrong. It returns what it has and describes the gap.
