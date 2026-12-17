---
title: 5.5 What people should check
description: Why an average hides errors, and how to find out what "confidence 0.9" means.
phrases: [calibrated, at-face-value, cope-with, fall-back, so-far]
sources:
  - title: Define success criteria and build evaluations
    url: https://platform.claude.com/docs/en/test-and-evaluate/develop-tests
  - title: Reduce hallucinations
    url: https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations
  - title: "Probability calibration (scikit-learn): the general idea"
    url: https://scikit-learn.org/stable/modules/calibration.html
---

**Main idea.** People have little time, so they should check what Claude does badly. To find this out, measure the accuracy **for each type of document and each field**. Then test what Claude's confidence really means.

## An average hides errors

A hotel reads 1,000 documents a month. The result looks excellent: 96.9% are correct.

| Document | How many | Correct |
| --- | --- | --- |
| Forms from the website | 900 | 891 (99%) |
| Scans | 80 | 68 (85%) |
| Cards written by hand | 20 | 10 (**50%**) |
| **Together** | **1,000** | **969 (96.9%)** |

Half of the handwritten cards are wrong. Nobody sees it, because there are few of them. This is the trap of **aggregate metrics**.

So people do not have to check every form from the website, but they still have to check every card. Look at the fields too: a name in a scan may be read well, and an amount badly.

## What does 0.9 mean?

Ask Claude to give a confidence for **each field** (**field-level confidence**):

```json
{
  "name": { "value": "Ana Ruiz", "confidence": 0.97 },
  "check_in": { "value": "2026-05-14", "confidence": 0.9 },
  "amount": { "value": 240, "confidence": 0.9 }
}
```

This is Claude's own opinion, not a measured probability. To use it, **calibrate** it:

1. Take documents for which people have already written the correct answers. This is a **labeled validation set**.
2. Let Claude read them.
3. For each field, compare the confidence with the truth.

You may find that a date with 0.9 is correct in 98 cases of 100, and an amount with 0.9 only in 80. So **each field needs its own limit**. Repeat the test when you change the prompt, the model or the type of documents.

## What goes to a person

- The confidence is below the limit for this field.
- The document is hard to read or contradicts itself.
- The document belongs to a type with many errors.

Put the most doubtful and the most expensive cases first. Do not work in the order of arrival.

## Also check what looks good

Nobody looks at the results with high confidence. But if a partner changes the form of its invoice, Claude can be **sure and wrong**.

So take a few random documents from **every** group regularly and check them by hand. This is **stratified random sampling**. If you take them from the whole pile, you will almost never see a handwritten card.

## The right order

1. Measure the accuracy for each type and each field.
2. Calibrate the confidence.
3. Set the limits.
4. Start the regular sampling.
5. Only now reduce the checks, and only where the accuracy is proven.

## Traps

- **"The total accuracy is 97%, so we can stop checking."** Wrong. Look at each type.
- **"Let everything above 0.95 pass."** Wrong if nobody has tested what 0.95 means.
- **"Raise the limit to 0.99, to be safe."** Wrong. The number changes, and its meaning is still unknown.
- **"Check only results with low confidence."** Wrong. You will miss errors that Claude is sure about.
- **"Check everything, always."** Wrong. People waste time on forms that are almost always correct.
