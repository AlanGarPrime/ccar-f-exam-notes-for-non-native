---
title: 2.1 Tool descriptions
description: How Claude chooses a tool, and what to fix when it chooses the wrong one.
phrases: [do-first, most-effectively, already-tried, fix-the-cause]
sources:
  - title: Define tools
    url: https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools
  - title: Troubleshooting tool use
    url: https://platform.claude.com/docs/en/agents-and-tools/tool-use/troubleshooting-tool-use
  - title: Writing effective tools for agents
    url: https://www.anthropic.com/engineering/writing-tools-for-agents
  - title: Claude prompting best practices
    url: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices
---

**Main idea.** Claude chooses a tool mostly by its `description`. If two descriptions say almost the same thing, Claude has to guess, and some calls go to the wrong tool (**misrouting**). Fix the descriptions first.

## An example of confusion

A hotel assistant has two tools:

| Tool | Description |
| --- | --- |
| `get_room_price` | "Gets the price of a stay." |
| `get_invoice` | "Gets the cost of a stay." |

A guest asks: "How much will two nights in May cost?" Claude sometimes calls `get_invoice`. The two descriptions do not say which tool is for future stays and which is for past ones.

## A good description

```json wrap {3}
{
  "name": "get_room_price",
  "description": "Returns the price in euros of a stay that is NOT booked yet. Use it when a guest asks what a room will cost on given dates. It does not show payments or invoices. For a stay that has already happened, use get_invoice.",
  "input_schema": {
    "type": "object",
    "properties": {
      "room_type": { "type": "string", "enum": ["single", "double", "family"] },
      "check_in": { "type": "string", "description": "Date, for example 2026-05-14" },
      "check_out": { "type": "string", "description": "Date, for example 2026-05-16" }
    },
    "required": ["room_type", "check_in", "check_out"]
  }
}
```

Anthropic advises at least 3 or 4 sentences. Say:

- what the tool does and what it returns;
- **when** to use it and when not to;
- what each argument means and in which format;
- what the tool cannot do, and which other tool to use instead.

Claude sees only these fields and the results. It never sees the code behind the tool.

For arguments that are hard to fill in, add `input_examples`. Examples support the description but do not replace it.

## Rename, split or join

- **Rename** a tool if its name is too general. `analyze` says little, `find_late_payments` says a lot. If you have tools of several services, start the name with the service: `slack_send_message`.
- **Split** a tool that does different jobs with different input and output. One `process_file` becomes `extract_table`, `translate_text` and `check_signature`.
- **Join** tools that do similar things with the same object. `open_ticket`, `close_ticket` and `reopen_ticket` can become `update_ticket` with an `action` argument.

## Check the system prompt too

The API puts your tool definitions and your system prompt into one prompt. So a sentence there can pull Claude to a tool. "Always look at the guest's invoice first" may send a question about future prices to `get_invoice`.

Words like "CRITICAL: you MUST use this tool" also cause trouble. Newer models then call the tool too often (**overtriggering**). A calm "Use this tool when…" is enough.

## Traps

These traps all start in the same way: two tools have short, similar descriptions, and Claude confuses them.

- **"Add examples of correct choices to the prompt."** Wrong as the first step. The descriptions stay unclear, and every request becomes longer.
- **"Train a classifier that chooses the tool."** Wrong as the first step. You add a new system before you have tried a cheap fix.
- **"Join the two tools into one."** Wrong as the first step. They do different jobs.
- **"Add `input_examples`, then the description does not matter."** Wrong. Examples show how to fill in the arguments. The description says when to use the tool.
- **"The descriptions are good now, so we are done."** Not yet. Read the system prompt again and look for sentences that contradict them.
