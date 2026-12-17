---
title: 4.1 Clear criteria
description: Why "be careful" does not work, and how to say what counts as a problem.
phrases: [at-face-value, slip-through, while-still, fix-the-cause]
sources:
  - title: Claude prompting best practices
    url: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices
  - title: Customize Code Review
    url: https://code.claude.com/docs/en/code-review-customize
  - title: Prompting Claude Opus 4.8 (code review)
    url: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-4-8
  - title: Define success criteria and build evaluations
    url: https://platform.claude.com/docs/en/test-and-evaluate/develop-tests
---

**Main idea.** If Claude reports too many false problems, it does not know what you call a problem. Give it **explicit criteria**: what to report, what to skip and where the border is. "Be careful" does not move that border.

## Why "be careful" does not help

A reviewer checks the code of a booking site. Its prompt says: "Be conservative. Report only important problems." It still writes 30 comments, and most of them are about names of variables.

Claude was sure that each comment was important. So "be more sure" changes little. It may even make things worse: newer models follow such a sentence literally, find a real error and **do not report it**.

| Vague | Clear |
| --- | --- |
| "Check that the comments are correct" | "Report a comment only if the code does something different from what the comment says" |
| "Report important problems" | "Report errors that give a wrong price, lose a booking or show one guest's data to another" |
| "Do not be too strict" | "Do not report names, formatting or anything that the linter checks" |

A simple test: would a new colleague understand the instruction without asking you? If not, Claude will not either.

## Two lists

```markdown
## Always report
- A price or a tax that is calculated incorrectly
- A query that can return another guest's bookings
- A new page without a test

## Do not report
- Formatting and names: the linter checks them
- Files in src/generated/
- Test data that breaks the rules on purpose
```

In Claude Code such rules for reviews live in a file `REVIEW.md`. See [3.6](../../domain-3/6-ci/).

## Show the levels of seriousness (severity)

"Critical means a serious problem" explains nothing. Describe the **result** for the user and show an example of code:

```text
Critical: the guest pays the wrong amount.
  total = nights * price            # the discount is missing

Minor: the code is harder to read.
  x = nights * price                # unclear name
```

## Precision and recall

The code has 10 real errors. The reviewer writes 20 comments, and 5 of them are right.

- **Precision** is the share of comments that are right: 5 of 20, or 25%. Low precision means many false alarms, called **false positives**.
- **Recall** is the share of real errors that were found: 5 of 10, or 50%. Low recall means many missed errors.

Look at both. If you ask for fewer comments, precision may grow while recall falls. The report looks better, and more errors get into the product.

## One noisy category spoils the rest

Half of the comments about documentation are wrong. After a week the developers stop reading all comments, also the correct ones about security.

1. Turn the noisy category **off for now**. Trust in the others returns.
2. Rewrite its criteria and add examples.
3. Test it on code where you know the answers. Check precision and recall.
4. Turn it on again when the numbers are good.

## Traps

- **"Add: be conservative, report only what you are sure of."** Wrong. Claude was already sure. Write criteria.
- **"Set a limit: confidence above 90%."** Wrong as the first step. Claude's own estimate is not reliable. See [4.6](../6-independent-review/).
- **"Take a larger model with the same prompt."** Wrong. It does not know your border either.
- **"Leave the noisy category on while we improve it."** Wrong. Every day costs trust.
- **"There are fewer comments now, so the prompt is better."** Not proven. Check what it misses.
