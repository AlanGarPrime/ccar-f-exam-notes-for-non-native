---
title: 4.3 JSON with a schema
description: How to get correct JSON every time, and what a schema cannot check.
phrases: [plausible, guarantee-enforce, reliably]
sources:
  - title: Structured outputs
    url: https://platform.claude.com/docs/en/build-with-claude/structured-outputs
  - title: Strict tool use
    url: https://platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use
  - title: Define tools (tool_choice)
    url: https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools#forcing-tool-use
---

**Main idea.** Describe the data you need as the `input_schema` of a tool. Claude "calls" the tool, and its arguments are your data (**structured output**). You never run this tool. The schema guarantees the **form** of the data but not that the data is **true**.

## An extraction tool

A guest sends an email, and you need the data for a booking:

```json wrap
{
  "name": "save_booking_request",
  "description": "Saves a booking request from a guest's email. Write all dates as YYYY-MM-DD.",
  "strict": true,
  "input_schema": {
    "type": "object",
    "properties": {
      "guest_name": { "type": "string" },
      "check_in": { "type": ["string", "null"], "description": "null if the email does not say it" },
      "guests": { "type": ["integer", "null"] },
      "room": { "type": "string", "enum": ["single", "double", "family", "unclear", "other"] },
      "room_details": { "type": ["string", "null"], "description": "The guest's own words if room is 'other'" }
    },
    "required": ["guest_name", "check_in", "guests", "room", "room_details"],
    "additionalProperties": false
  }
}
```

The data is in the `tool_use` block, in the field `input`:

```json {4-10}
{
  "type": "tool_use",
  "name": "save_booking_request",
  "input": {
    "guest_name": "Ana Ruiz",
    "check_in": "2026-05-14",
    "guests": null,
    "room": "other",
    "room_details": "something quiet, with a desk"
  }
}
```

## What guarantees what

| Setting | What it guarantees |
| --- | --- |
| "Answer in JSON" in the prompt | Nothing. Sometimes a bracket is missing |
| A schema | Claude knows the form and usually follows it |
| A schema and `strict: true` | The form is always correct |
| `tool_choice` | Claude calls the tool and does not answer with text. See [2.3](../../domain-2/3-tools-per-agent/) |

There are two exceptions for `strict`: the answer was cut off (`max_tokens`), or Claude refused (`refusal`). Check `stop_reason` first.

If you have several schemas and do not know the type of the document, use `tool_choice` with `any`. Claude chooses the right schema.

## A schema that does not push Claude to lie

- **Let a field be `null`** (**nullable**) if the information can be missing. If the field must contain a string, Claude has to write something, and it will look plausible. The sentence "do not invent anything" cannot beat the schema.
- **Add `unclear`** to a list of values. It is for cases where the text does not say.
- **Add `other` and a text field** for things that you did not expect. Without them Claude chooses the nearest wrong value.
- **Write the rules for the form** in the description: "all dates as YYYY-MM-DD".

## What a schema cannot check

All these answers have the correct form and are wrong:

- the date of departure is earlier than the date of arrival;
- the sum of the lines is 240, but the total says 250;
- the phone number of the hotel is in the field for the guest's phone.

These are **semantic errors**. Your own code must look for them. See [4.4](../4-check-and-retry/).

:::note[In the product now]
You can also get JSON without a tool: put the schema in `output_config.format`, and the answer itself is JSON. Claude Opus 5.5, Sonnet 5.5 and Fable 5.1 and 5.2 do not accept `any` and a forced tool. For them use `auto` with `strict: true`, or `output_config.format`.
:::

## Traps

- **"We have a schema, so the data is correct."** Wrong. Only the form is correct.
- **"Make all fields strings that cannot be empty, then nothing is missing."** Wrong. Claude will invent the missing values.
- **"Claude invents dates, so turn off `strict`."** Wrong. You lose the correct form, and the cause stays. Allow `null`.
- **"`tool_choice: auto` is enough to get the data each time."** Wrong. Claude may answer with text.
- **"Write in capital letters: ONLY JSON."** Wrong. A prompt is not a guarantee.
