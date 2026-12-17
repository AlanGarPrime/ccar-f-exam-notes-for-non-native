---
title: 5.6 Where a fact comes from
description: How to keep the source of each fact, and what to do when two sources disagree.
phrases: [side-with, contradict, on-the-strength-of, hop]
sources:
  - title: Citations
    url: https://platform.claude.com/docs/en/build-with-claude/citations
  - title: How we built our multi-agent research system
    url: https://www.anthropic.com/engineering/multi-agent-research-system
  - title: Reduce hallucinations
    url: https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations
---

**Main idea.** A fact passes through several agents, and each one retells it. At the end you read "Traffic has grown a lot", without a number, a source or a date. To prevent this, keep the fact and its source **in one record** from the first step to the last (**information provenance**).

## A record for each fact

The exam calls this a **claim-source mapping**:

```json wrap
{
  "claim": "Ferries carried 2.4 million passengers in 2024",
  "source_url": "https://example.org/port-report-2024",
  "document": "Port of the city, annual report 2024",
  "excerpt": "In 2024 a total of 2.4 million passengers used the ferry lines...",
  "published": "2025-03-12"
}
```

| Field | What it is for |
| --- | --- |
| `source_url`, `document` | To **find** the source |
| `excerpt`, the exact words | To **check** the fact |
| `published` | To compare it with other facts |

- A list of links at the end of the report is not enough. It does not show which fact comes from which link.
- Require these fields with a schema, see [4.3](../../domain-4/3-json-schema/). A request in the prompt is not a guarantee.
- The agent that writes the report must **join** records and not retell them. If two subagents found the same fact in two places, keep one record with both sources.

## Two sources disagree

The port says 2.4 million passengers in 2024. The ministry says 2.1 million in the same year. Both are serious sources.

Keep **both numbers with their sources** and mark the conflict:

```json wrap
{
  "field": "passengers_2024",
  "conflict_detected": true,
  "values": [
    { "value": "2.4 million", "source": "Port, annual report", "note": "counts trips in both directions" },
    { "value": "2.1 million", "source": "Ministry, statistics", "note": "counts tickets" }
  ]
}
```

- The **subagent** finishes its work and reports both values. It does not choose.
- The **coordinator** decides what to do next, before the report is written. It can ask whether the numbers measure the same thing.
- If the question stays open, the **reader** sees both.

Do not take the average. Nobody has ever published 2.25 million.

## Conflict or change over time

One report says 1.9 million passengers, another says 2.4 million. This looks like a conflict. But the first is about 2022 and the second about 2024, so it is simply **growth**.

Without a date you cannot tell one from the other. So make the date a **required** field.

## The form of the report

- Separate what is **well established** from what is **contested**.
- Keep the caution of the source. "A survey of 200 people suggests" must not become "It is proven".
- Choose a form that fits the content: a table for numbers, text for events, a list for technical details.

:::note[In the product now]
The Claude API has a **Citations** feature. It links each part of an answer to the exact place in a document. It does not work together with `output_config.format`: you get a 400 error.
:::

## Traps

- **"Two numbers are different, so take the newer one."** Wrong. Show both, with dates and sources.
- **"Take the more respected source and say nothing."** Wrong. The reader must know about the conflict.
- **"Let the subagent decide which number is right."** Wrong. It sees only its own part.
- **"We have the name of the agent and the time, so the source is known."** Wrong. This says who found the fact, not where.
- **"Remove the quotations, the report will be shorter."** Wrong. Nobody can check the facts then.
