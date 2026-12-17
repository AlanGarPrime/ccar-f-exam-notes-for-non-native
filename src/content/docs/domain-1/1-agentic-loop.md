---
title: 1.1 The agentic loop
description: How the stop_reason field tells your code to run a tool or to finish.
phrases: [fix-the-cause, reliably, round-trip, most-likely]
sources:
  - title: How tool use works
    url: https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works
  - title: Handle tool calls
    url: https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls
  - title: Stop reasons and fallback
    url: https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons
  - title: How the agent loop works (Agent SDK)
    url: https://code.claude.com/docs/en/agent-sdk/agent-loop
---

**Main idea.** In an **agentic loop** your code calls Claude again and again until the work is done. One field of the API response controls it: `stop_reason`. The value `"tool_use"` means "run the tool and call me again". The value `"end_turn"` means that Claude has finished.

## How the loop works

Claude never runs your tools. It sends a request, and your code does the work.

1. Your code sends the question and the list of `tools`.
2. Claude needs a tool. The answer has `stop_reason: "tool_use"`, and each call is in its own `tool_use` block.
3. Your code runs these tools.
4. Your code sends everything back: the old messages, Claude's answer without changes and the results, in `tool_result` blocks with the role `user`.
5. If `stop_reason` is `"tool_use"` again, go back to step 3.

## Where the fields are

This is a response from Claude. Text and a tool call can come together:

```json {3,8}
{
  "role": "assistant",
  "stop_reason": "tool_use",
  "content": [
    { "type": "text", "text": "Let me find that booking." },
    {
      "type": "tool_use",
      "id": "toolu_01",
      "name": "find_booking",
      "input": { "guest": "Ana Ruiz" }
    }
  ]
}
```

This is your reply. The result goes into a `user` message, and `tool_use_id` repeats the `id` of the call:

```json {2,6}
{
  "role": "user",
  "content": [
    {
      "type": "tool_result",
      "tool_use_id": "toolu_01",
      "content": "Room 12, 3 nights, deposit paid"
    }
  ]
}
```

Rules for the reply:

- Each `tool_use` block needs its own `tool_result` block in the very next message. Put all results in one message.
- The `tool_result` blocks come first. Text before them causes a 400 error.
- Avoid text after them too. The API accepts it, but Claude may then end its turn with an empty answer.
- A failed tool also needs a result. Put the error text in `content` and add `"is_error": true`.

## All values of stop_reason

| Value | What happened | What your code does |
| --- | --- | --- |
| `tool_use` | Claude wants to call a tool | Runs it, sends the result, continues |
| `end_turn` | Claude has finished | Uses the answer |
| `max_tokens` | The answer reached your limit | Raises the limit or asks Claude to continue |
| `stop_sequence` | Claude wrote one of your stop strings | Checks which one |
| `pause_turn` | A server tool, such as web search, reached its own limit | Sends the response back, and Claude continues |
| `refusal` | Claude declined to answer | Reads `stop_details`, may try another model |
| `model_context_window_exceeded` | The context window is full | Treats the answer as cut off |

:::note[On the exam]
Exam Guide v1.2 names only `tool_use` and `end_turn`. The other values are useful in real work.
:::

## The loop in the Agent SDK

The Agent SDK runs this loop for you. One pass is called a **turn**. `max_turns` limits the number of turns, and there is no limit by default.

At the end of a run you get a `ResultMessage`. Check `subtype` and `is_error` before you read the answer. If the run reached the limit, `subtype` is `error_max_turns` and there is no `result` field.

## Workflow or agent

- In a **workflow** your code decides the order of steps before the start.
- In an **agent** the model chooses the next tool after it sees the last result.

Neither is better. A workflow is predictable, and an agent is flexible.

## Traps

- **"The answer says 'all done', so the loop can stop."** Wrong. Words in the text are not a signal. Check `stop_reason`.
- **"The first block is text, so this is the final answer."** Wrong. The next block can be a tool call, as in the example above.
- **"Stop after ten passes."** Wrong as the main rule. A limit protects you from an endless loop. If the loop reaches it, the task is not finished.
- **"The agent stops too early, so raise the limit."** Wrong if the limit was not reached. Look at how the loop decides to stop.
- **"Leave tool results out of the history to save tokens."** Wrong. The Messages API is **stateless**: Claude sees only what you send in this request. Make the tool return less data instead.
