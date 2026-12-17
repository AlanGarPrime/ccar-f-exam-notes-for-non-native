---
title: 1.4 Required order and handoff
description: When a prompt is not enough, how a gate works, and what to give a person.
phrases: [gate, without-exception, already-tried, so-far, only-after, enforcement-grade]
sources:
  - title: Intercept and control agent behavior with hooks (Agent SDK)
    url: https://code.claude.com/docs/en/agent-sdk/hooks
  - title: Automate actions with hooks (Claude Code)
    url: https://code.claude.com/docs/en/hooks-guide
  - title: Best practices for Claude Code
    url: https://code.claude.com/docs/en/best-practices
---

**Main idea.** A prompt makes the right order of steps likely. Code makes it certain. If one mistake costs money, harms safety or breaks a law, code must control the order. The exam calls this **programmatic enforcement**.

| What you need | What is enough |
| --- | --- |
| Payments, refunds, transfers | Code |
| Identity checks, access to data | Code |
| Checks required by law | Code |
| Tone, format, style of the answer | A prompt |

## How a gate works

A hotel assistant has this rule in its prompt: "Verify the guest before you return a deposit." In 3 chats out of 100 it returns the deposit without the check. Stronger words may turn 3 into 1, but never into a guaranteed 0.

The answer is a **prerequisite gate**: code that blocks the second step until the first one has succeeded. It takes two hooks:

1. `PostToolUse` on `verify_guest` saves the ID of the verified guest.
2. `PreToolUse` on `return_deposit` compares the ID in the call with the saved one. If they differ, or nothing is saved, it answers `deny`.

```python
verified = {}  # session_id -> guest_id

async def remember_guest(input_data, tool_use_id, context):
    guest_id = read_guest_id(input_data["tool_response"])  # your own function
    verified[input_data["session_id"]] = guest_id
    return {}

async def deposit_gate(input_data, tool_use_id, context):
    guest_id = input_data["tool_input"].get("guest_id")
    if guest_id and guest_id == verified.get(input_data["session_id"]):
        return {}  # no objection
    return {
        "hookSpecificOutput": {
            "hookEventName": "PreToolUse",
            "permissionDecision": "deny",
            "permissionDecisionReason": "The guest is not verified. Call verify_guest first.",
        }
    }

options = ClaudeAgentOptions(
    hooks={
        "PostToolUse": [
            HookMatcher(matcher="mcp__hotel__verify_guest", hooks=[remember_guest])
        ],
        "PreToolUse": [
            HookMatcher(
                matcher="mcp__hotel__return_deposit",
                hooks=[deposit_gate],
                on_failure="block",
            )
        ],
    }
)
```

Three details matter:

- **A hook does not call tools.** It only says no. Claude reads the reason, calls `verify_guest` and tries again.
- **The gate must be closed by default.** No saved ID means `deny`. If a hook crashes, the call normally goes ahead, so add `on_failure="block"`. This option needs a recent version of the SDK.
- **Hooks do not wait for each other.** Hooks on the same event run in parallel, so one must not depend on another.

Keep the rule in the prompt too. It helps Claude to plan, and the gate catches what Claude misses.

## One message, several problems

A guest writes: "You charged me twice, the room was not cleaned, and I need an invoice."

1. **Split** the message into separate problems.
2. **Investigate in parallel.** Reading data is safe. Give each subagent the same shared facts: the guest ID, the booking, the guest's own words.
3. **Act one step at a time.** Actions that change something go in order and through the gate.
4. **Answer once**, about all three problems. Separate answers can contradict each other.

## Handoff to a person

The person who takes the case does not see the chat. The summary, a **structured handoff**, must make sense without it:

```json
{
  "guest_id": "G-2041",
  "request": "Guest was charged twice for booking B-77 and wants the money back",
  "already_done": ["guest verified", "both payments found"],
  "root_cause": "The card terminal sent the payment again after a timeout",
  "amount": "EUR 240.00",
  "recommended_action": "Return the second payment",
  "why_a_person": "The amount is above the assistant's limit of EUR 200"
}
```

"The guest is unhappy with a bill, please check" is too little. The full chat is too much: the person has to look for the cause again.

## Traps

- **"Write the rule in stronger words, add examples or take a larger model."** Wrong when you need a guarantee. Mistakes become rare but do not disappear.
- **"Check the deposit right after it was returned."** Wrong. The money has gone. The check belongs in `PreToolUse`.
- **"Claude sets `is_verified: true`, and the gate reads it."** Wrong. The model would check itself. Compare the ID from the real verification with the ID in the call.
- **"Send deposits to a separate agent."** Wrong if the problem is the order of steps. The new agent can skip the same step.
