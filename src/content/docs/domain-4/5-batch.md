---
title: 4.5 Batch API
description: Half the price in exchange for waiting, and how to count the hours.
phrases: [within-n-hours, up-to, worst-case, whichever-first, hold-up, lowest-cost]
sources:
  - title: Batch processing
    url: https://platform.claude.com/docs/en/build-with-claude/batch-processing
---

**Main idea.** The **Message Batches API** costs half as much, but the results can come at any time within 24 hours. Ask one question: **is somebody waiting for the answer?** If yes, use normal requests. If no, use a batch.

## Which one to choose

| Work | Is somebody waiting? | Choose |
| --- | --- | --- |
| A chat with a guest | Yes | Normal requests |
| A check that blocks the merge of new code | Yes, a developer | Normal requests |
| Sorting 40,000 old reviews | No | Batch |
| A report that people read in the morning | No | Batch |

Most batches are ready within an hour. But **nobody promises this**. 24 hours is the limit after which a request **expires**.

## How it works

You send a list of requests. Each one has its own `custom_id`:

```json {4,12}
{
  "requests": [
    {
      "custom_id": "review-10482",
      "params": {
        "model": "claude-haiku-5-5",
        "max_tokens": 200,
        "messages": [{ "role": "user", "content": "Sort this review: ..." }]
      }
    },
    {
      "custom_id": "review-10483",
      "params": {
        "model": "claude-haiku-5-5",
        "max_tokens": 200,
        "messages": [{ "role": "user", "content": "Sort this review: ..." }]
      }
    }
  ]
}
```

- The API does not send you the results. Ask for the status from time to time (**polling**). `processing_status` is first `in_progress`, then `ended`, and then you can take the results. `ended` does not mean that every request succeeded.
- The results come in **any order**. Find the right one by `custom_id` and not by its position.
- One batch can have up to 100,000 requests or 256 MB.
- You cannot change a batch after you have sent it.

## Tools in a batch

Each request runs once. If Claude wants to call **your** tool, the request ends, and nobody runs the tool. So an agent that uses your tools in a loop does not fit into a batch.

:::note[On the exam and in the product now]
Exam Guide v1.2 says simply that a batch has no **multi-turn tool calling**. Today Anthropic's own server tools, such as web search, do work in a batch. Your own tools still do not.
:::

## How often to send a batch

The result is needed within 40 hours after a document arrives. How often should you send a batch?

Think of the **worst case**. A document arrives just after a batch has left. It waits for the next one, and that batch takes all 24 hours.

```text
time between batches + 24 hours ≤ deadline
time between batches ≤ 40 - 24 = 16 hours
```

Sixteen hours leaves no reserve for preparing the batch and for problems. Every 12 hours is safer.

## When some requests fail

| `result.type` | What happened | What to do |
| --- | --- | --- |
| `succeeded` | There is an answer | Check the data and save it |
| `errored` | An error in the request or on the server | Correct it and send again |
| `expired` | It was not processed within 24 hours | Send again |
| `canceled` | You cancelled the batch | Send again if you need it |

You pay only for `succeeded`. Send **only the failed requests** again, in a new batch. If a document was too long, divide it first, or it will fail again.

Before you send 40,000 documents, test the prompt on 10 of them with normal requests. A mistake in the prompt is repeated 40,000 times, and you pay for each wrong answer.

## Traps

- **"Move everything to batches and save 50%."** Wrong if somebody is waiting for a part of it.
- **"A batch usually takes less than an hour, so it fits a check before the merge."** Wrong. "Usually" is not a promise.
- **"Send a batch with one request, it will be fast."** Wrong. The same 24 hours apply.
- **"The third result belongs to the third request."** Wrong. Use `custom_id`.
- **"50 requests of 10,000 failed, so send the whole batch again."** Wrong. You pay twice for the other 9,950.
