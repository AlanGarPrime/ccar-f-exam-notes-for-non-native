---
title: 4.2 Examples in the prompt
description: When to use few-shot examples, how many, and which ones to choose.
phrases: [reliably, already-tried, most-effectively, shape]
sources:
  - title: Claude prompting best practices (examples)
    url: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#use-examples-effectively
  - title: Effective context engineering for AI agents
    url: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
  - title: Reduce hallucinations
    url: https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations
---

**Main idea.** Instructions **describe** the result, and examples **show** it. If the instructions are detailed and the result still changes from time to time, add a few examples. This is called **few-shot prompting**.

## When examples help

- The **format** changes: a table today, a list tomorrow.
- The **decision** changes in difficult cases, where two answers are possible.
- Claude leaves a field empty although the information is in the text, only in an unusual form.

## Good examples

A hotel sorts messages from guests between teams. Many messages mention two things at once:

```xml
<examples>
  <example>
    Message: "The shower is cold, and I want a discount."
    Team: maintenance
    Why: The discount depends on the fault. The fault comes first.
  </example>
  <example>
    Message: "I paid for the minibar, but it was empty."
    Team: billing
    Why: The guest asks about money. The minibar only explains why.
  </example>
</examples>
```

These two messages look alike, but the answers are different. Such a **contrast pair** shows Claude where the border is.

- **Show the difficult cases.** Claude solves the easy ones without help.
- **Explain why.** From "message → team" Claude learns one answer. From the reason it learns a rule and uses it for new messages.
- **Make them different.** If all examples are short and in English, Claude may work worse with long messages or other languages.
- **Put them in tags** `<examples>` and `<example>`, so that Claude does not take them for instructions.

:::note[How many]
Exam Guide v1.2 says **2 to 4**. The current documentation says 3 to 5. In both cases a few good ones are better than a long list.
:::

## Examples for reading documents

One contract has a table with the line "Price: 90 EUR". Another says "the guest pays ninety euros a night". If Claude finds only the first one, show both forms.

Add an example where the information is **missing** and the correct answer is `null`. Then Claude sees that it may leave a field empty and does not have to invent a value.

## Which tool for which problem

| Problem | Solution |
| --- | --- |
| The format changes | Examples |
| JSON is broken | A schema, see [4.3](../3-json-schema/) |
| Claude invents a missing value | A field that may be `null`, see [4.3](../3-json-schema/) |
| Claude chooses the wrong tool | Better tool descriptions first, see [2.1](../../domain-2/1-tool-descriptions/) |
| The numbers do not add up | A check in code and a retry, see [4.4](../4-check-and-retry/) |

## Traps

- **"The format changes, so write longer instructions."** Wrong. They were already detailed. Show examples.
- **"Give 25 examples, one for each case."** Wrong. This costs tokens, and Claude looks for a similar case and does not learn the rule.
- **"Give pairs without reasons, it is shorter."** Wrong for difficult decisions. The reason is the useful part.
- **"Choose the simplest examples, so that they are clear."** Wrong. Claude already knows them.
- **"Claude misses a price in the text, so take a larger context window."** Wrong. The text fits. Show an example of a price in a sentence.
