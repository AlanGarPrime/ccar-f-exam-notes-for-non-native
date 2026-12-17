---
title: 3.5 Improving the result step by step
description: Examples, tests and questions work better than a longer description.
phrases: [tangle, already-tried, participle-start]
sources:
  - title: Best practices for Claude Code
    url: https://code.claude.com/docs/en/best-practices
  - title: Claude prompting best practices
    url: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices
---

**Main idea.** Give Claude something to compare the result with: an example, a failing test or your answer to a question. "This is not quite right" only makes it guess again.

## Which method to choose

| Situation | Method |
| --- | --- |
| Claude understands your description differently each time | 2 or 3 **examples**: input and expected output (**input/output examples**) |
| The task has many special cases | **Tests** first, then the code (**test-driven iteration**) |
| You do not know all the requirements yet | Claude asks you questions (**interview pattern**) |
| Several problems that are connected | One message about all of them |
| Several problems that are not connected | One at a time |

## Examples

"Clean up the guest names" can mean many things. Three examples say exactly what you want:

```text
Input:  "  anna-maria o'neil "    Output: "Anna-Maria O'Neil"
Input:  "VAN DER BERG, jan"       Output: "Jan van der Berg"
Input:  ""                        Output: "Guest"
```

Take examples from real data. Each one should show a different case.

## Tests

1. Write the tests first, or ask Claude to write them. Include unusual cases.
2. Ask for code that passes them.
3. Show Claude the **real output** of a failed test:

```text
FAIL  price with discount
Expected: 90.00
Received: 89.99
```

"The tests fail" is not enough. This output says what is wrong and by how much.

If you find a new error later, first write a test for it. Then it cannot come back without being noticed.

## Let Claude ask the questions

Use it when the subject is new to you:

```text
I want guests to cancel bookings online. Before you write any code,
ask me questions about the rules, the money and the special cases.
```

Claude asks about things that you have not thought of: what happens after check-in, who returns the money, what to do with a group. Save the answers to a file and start the work from it.

## Together or one at a time

**Connected problems: one message.** The tax on an invoice is wrong, and the total is wrong too. The total depends on the tax. If you report only the total, Claude may "repair" code that works.

**Separate problems: one at a time.** The search is slow, and a button has the wrong colour. Fix one, check it, go to the next. If something breaks, you know which change did it.

## When nothing helps

You have corrected the same thing twice, and it is still wrong. Do not try a third time in the same session. The failed attempts are in the context and confuse Claude. Use `/clear` and write a better first prompt with everything you have learned.

## Traps

- **"The description is understood differently each time, so write it in more detail."** Wrong. Words stay ambiguous. Give 2 or 3 examples.
- **"Let Claude ask questions."** Wrong if you already know exactly what you want. Give examples or tests.
- **"Let Claude write the tests from the same unclear description."** Wrong. The tests will repeat its first guess.
- **"Report connected problems one by one, it is tidier."** Wrong. Claude does not see how they are connected.
- **"Report everything in one message, it is faster."** Wrong for separate problems. You will not know which change broke something.
