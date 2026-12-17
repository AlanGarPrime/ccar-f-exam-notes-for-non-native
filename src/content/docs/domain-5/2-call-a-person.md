---
title: 5.2 When to call a person
description: Three reasons for escalation, and why an angry tone is not one of them.
phrases: [raise, route, how-respond, page]
sources:
  - title: Customer support agent (guide)
    url: https://platform.claude.com/docs/en/about-claude/use-case-guides/customer-support-chat
  - title: Claude prompting best practices (examples)
    url: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#use-examples-effectively
---

**Main idea.** An assistant hands a conversation over to a person (**escalation**) for one of three reasons: the customer **asks** for a person, the rules **do not settle** the case, or the assistant **cannot move forward**. An angry tone or a long task is not a reason.

## Three reasons

1. **The customer asks for a person.** Hand over at once. Do not say "Let me try first" and do not ask more questions.
2. **The rules do not settle the case.** They say nothing about it (**policy gap**), or the customer needs an exception to them (**policy exception**). The assistant has no right to decide. A person who has this right must do it.
3. **No progress** (**no meaningful progress**). The assistant has really tried, and nothing works. Hand over with a list of what was tried.

:::note[Where this list comes from]
The exam guide names these three reasons. Anthropic's documentation advises to measure how often the assistant calls a person correctly, but it has no such list.
:::

## No rule, a rule that says no, or an exception

These cases look alike, but the answers are different. The hotel's rule: "Cancellation is free up to 48 hours before arrival."

| Situation | Is there a rule? | What to do |
| --- | --- | --- |
| A guest cancels 5 hours before arrival because plans have changed | Yes, and it says no | Refuse politely and explain the rule |
| A guest cancels because a storm has closed the airport | No, the rule does not mention this | Call a person |
| A guest is in hospital, cancels 5 hours before arrival and asks for an exception | Yes, it says no, but the guest asks for an **exception** | Call a person |

In the last two cases both a refusal and a refund are wrong. The assistant would invent a rule, or make an exception that it has no right to make.

## An angry guest with a simple problem

"This is the third time I am asking! Where is my invoice?" The problem takes one step, and the guest did not ask for a person. So the assistant does three things in one answer:

1. **Shows understanding:** "I am sorry that you had to ask three times."
2. **Solves the problem:** sends the invoice.
3. **Offers a person, but does not insist:** "If you prefer, I can connect you with a colleague."

If the guest answers "Yes, a person please", that is reason number one. Hand over at once.

## Two signals that mislead

- **The mood of the text** (**sentiment**). It shows emotions, not difficulty. An angry guest may have a simple problem, and a polite one may ask for something that only a manager can decide.
- **Claude's own confidence** (**self-reported confidence**). Claude may be sure in a hard case and unsure in an easy one.

## Two guests with the same name

The search for "Maria Silva" returns three guests. Ask for one more detail: a booking number or an email address. Continue when exactly one record is left.

Do not take the newest record, the most active one or the first in the list. A mistake here shows one person's data to another.

## How to teach the assistant

Write clear rules in the system prompt and add examples in pairs that differ in one detail:

```text
Call a person if:
- the guest asks for a person: at once, without questions;
- our rules do not mention the case, or the guest asks for an exception to them;
- two attempts have failed: include what you tried.

An angry tone alone is not a reason. Solve the problem and offer a person.
If a search finds several guests, ask for the booking number. Never choose one yourself.

Example: "Where is my invoice?! I am tired of waiting!" → send the invoice
Example: "Where is my invoice?! Get me a manager!" → call a person
```

This is the first step. A separate classifier or an analysis of the mood comes later, if at all.

## Traps

- **"The guest asks for a person, but the problem is easy, so solve it first."** Wrong. Respect the request.
- **"The case is complicated, so call a person."** Wrong if the rules cover every step.
- **"The rules do not mention it, so the answer is no."** Wrong. Silence is not a ban.
- **"The guest has a serious reason, so make an exception this once."** Wrong. The assistant has no such right. A person decides.
- **"Escalate when the guest is angry or when the confidence is below 70%."** Wrong. Both signals mislead.
- **"Three records were found, so take the latest."** Wrong. Ask for one more detail.
