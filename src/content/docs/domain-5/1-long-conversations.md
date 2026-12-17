---
title: 5.1 Long conversations
description: How to keep exact facts, remove what is not needed and put the rest in the right order.
phrases: [drop, carry, pull-into]
sources:
  - title: Context windows
    url: https://platform.claude.com/docs/en/build-with-claude/context-windows
  - title: Effective context engineering for AI agents
    url: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
  - title: Claude prompting best practices (long context)
    url: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#long-context-prompting
  - title: Manage tool context
    url: https://platform.claude.com/docs/en/agents-and-tools/tool-use/manage-tool-context
  - title: Context editing
    url: https://platform.claude.com/docs/en/build-with-claude/context-editing
---

**Main idea.** The API remembers nothing, so each request carries the whole conversation. The longer it is, the worse Claude finds a detail in it. Keep exact facts in a separate place, remove what you do not need, and put the important things at the beginning or at the end.

## What a summary loses

When a conversation becomes long, old messages are often replaced by a summary. Each summary loses details, and numbers and dates go first. This is the risk of **progressive summarization**.

| Before | After two summaries |
| --- | --- |
| "Booking B-77 was paid twice on 12 May, EUR 240.00 each time. We promised an answer by 16 May" | "The guest has a problem with a payment" |

## A block of facts

Keep exact facts outside the conversation and add them to **every** request. The exam calls this a **case facts block**:

```json
{
  "guest": "G-2041",
  "requests": [
    {
      "booking": "B-77",
      "problem": "paid twice",
      "amount": "EUR 240.00",
      "promised": "answer by 16 May",
      "status": "open"
    },
    {
      "booking": "B-81",
      "problem": "no bed for a child",
      "status": "solved"
    }
  ]
}
```

The conversation may be summarized, but this block stays as it is. If a guest has several problems, give each one its own record. Otherwise "the amount" can belong to any of them.

## Only the last messages (sliding window)

There is a simpler way to keep a conversation short: send only the last 20 messages and drop everything before them. This is a **sliding window**. The same works for search results: keep the last two or three searches.

| Method | What stays | What is lost |
| --- | --- | --- |
| Full history | Everything | Nothing, but it grows all the time |
| Summary | The main points | Exact numbers and words |
| Sliding window | The last messages, word for word | **Everything** before them |

The guest wrote the booking number in the first message. After 20 more messages it is gone. So use the window **together** with the block of facts.

Do not cut between a tool call and its result. A `tool_result` without its `tool_use` causes a 400 error.

## Shorter tool results

`find_booking` returns 45 fields, and the assistant needs 5. The other 40 stay in the history and take attention in every request. Cut them **in code**, before Claude sees them:

```python
KEEP = ["booking_id", "check_in", "check_out", "total", "can_cancel"]

def shorten(booking):
    return {key: booking[key] for key in KEEP if key in booking}
```

Do it inside the tool or in a `PostToolUse` hook, see [1.5](../../domain-1/5-hooks/). Do not simply keep the first 500 characters: the important date may be after them.

For old results the API has **context editing**. It replaces the oldest tool results with a short note when the context becomes too large.

## Tools take space too

The definitions of all tools go into **every** request, also those that Claude does not use. Fifty tools can take 10,000 to 20,000 tokens before the guest has written a word.

- Give the assistant only the tools that it needs, see [2.3](../../domain-2/3-tools-per-agent/).
- If there are really many, use **tool search**. Claude then loads a definition only when it needs it.
- Do not save on good descriptions. Without them Claude chooses the wrong tool.

## The order matters

In a long text Claude uses the beginning and the end better than the middle. This effect is called **lost in the middle**. Five reports in a row mean that three of them are in the weak zone.

1. Put the **main points of all the reports** at the very beginning, one or two lines for each.
2. Then give the full reports, each with its own **heading**.
3. Put **your question at the end**, after the documents.

## What other agents send

A subagent may read a hundred pages. It should return **facts with sources and dates**, not a story about how it searched. See [5.6](../6-sources/).

## Traps

- **"Ask for a summary that keeps all the numbers."** Wrong. The next summary can lose them. Keep them in a separate block.
- **"Take a model with a larger window."** Wrong. More text fits, but details are still lost in it.
- **"Ask the guest to repeat the booking number."** Wrong. It is your job to keep it.
- **"Write: pay attention to all the reports."** Wrong. The order does not change. Put the main points first.
- **"Keep full tool results, just in case."** Wrong. Cut them to the fields that you need.
- **"Send the last 20 messages, the old ones are not important."** Wrong. The number and the promise were at the beginning. Add the block of facts.
