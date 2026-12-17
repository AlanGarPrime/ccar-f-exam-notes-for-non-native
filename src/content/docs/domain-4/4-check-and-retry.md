---
title: 4.4 Check the data and try again
description: What to send in a retry, and when a retry cannot help.
phrases: [contradict, side-with, spell-out, surface]
sources:
  - title: Structured outputs
    url: https://platform.claude.com/docs/en/build-with-claude/structured-outputs
  - title: Handle tool calls (errors)
    url: https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls
  - title: Get structured output from agents (Agent SDK)
    url: https://code.claude.com/docs/en/agent-sdk/structured-outputs
---

**Main idea.** Your code checks the data after Claude has extracted it (**validation**). If something is wrong, send the document again **together with the exact error** (**retry with error feedback**). If the document does not contain the answer, a retry is useless.

## Two kinds of errors

| Error | Example | Who finds it |
| --- | --- | --- |
| In the form (**syntax**) | A missing bracket, text where a number should be | The schema with `strict: true` |
| In the meaning (**semantic**) | 3 nights at 80 euros, but the total is 250 | Your code |

A schema looks at each field separately. It cannot say "this number must be equal to those two multiplied".

## The check

This example uses Pydantic, a Python library for checking data:

```python
class Stay(BaseModel):
    nights: int
    price_per_night: float
    total: float

    @model_validator(mode="after")
    def total_is_correct(self):
        expected = round(self.nights * self.price_per_night, 2)
        if abs(expected - self.total) > 0.01:
            raise ValueError(
                f"{self.nights} nights at {self.price_per_night} is {expected}, "
                f"but total is {self.total}"
            )
        return self
```

## The retry

A new request remembers nothing. Send three things:

1. the **original document**;
2. Claude's **previous answer**;
3. the **exact error**.

```text
Document: <the full text of the invoice>
Your answer: {"nights": 3, "price_per_night": 80, "total": 250}
Error: 3 nights at 80 is 240, but total is 250.
Read the document again and correct the answer.
```

"Invalid, try again" is not enough. Claude does not know what to look for and often repeats the mistake.

Limit the number of attempts, for example to 2 or 3. In the Agent SDK, when the attempts are used up, the result has the `subtype` `error_max_structured_output_retries`.

## When a retry helps

Ask one question: **is the correct answer in the document?**

| Situation | Retry? | What to do |
| --- | --- | --- |
| The date has the wrong format | Yes | Send the error |
| The value is in the wrong field | Yes | Say which field is correct |
| Claude missed a line of the invoice | Yes | Send both sums |
| The field in the form is empty | **No** | Write `null` and ask a person |
| The price is in another contract that Claude did not get | **No** | Add that contract |
| The document contradicts itself | **No** | Keep both values and ask a person |

If the answer is not there, each new attempt only pushes Claude to invent one.

## Fields that help to find errors

```json
{
  "stated_total": 410,
  "calculated_total": 380,
  "conflict_detected": true
}
```

- `stated_total` is the number printed in the document, and `calculated_total` is the sum that Claude calculated. If they differ, you see it at once.
- `conflict_detected` means that the document itself says two different things. Claude must not choose one silently.

## Learn from rejected findings

A reviewer reports problems in code, and developers reject some of them. Add a field `detected_pattern` to each finding: which piece of code caused it, for example "text from the user in a query".

After some weeks you see which patterns are rejected most often. Then correct the criteria in the prompt. A retry repairs one answer, and this repairs the system.

## Traps

- **"Try again, the model gives a different answer each time."** Wrong without the exact error.
- **"The field is empty in the form, so try five times."** Wrong. You will get five invented answers.
- **"The sums differ, so make the schema stricter."** Wrong. A schema cannot compare fields.
- **"There are two totals, so take the larger one."** Wrong. Keep both and mark the conflict.
- **"Send every error to a person, to be safe."** Wrong. Claude can correct the simple ones itself.
