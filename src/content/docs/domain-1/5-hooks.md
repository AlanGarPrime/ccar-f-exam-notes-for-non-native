---
title: 1.5 Hooks
description: How to stop a tool call, and how to change a result before Claude reads it.
phrases: [guarantee-enforce, regardless-of, slip-through, nothing-until, misfire]
sources:
  - title: Intercept and control agent behavior with hooks (Agent SDK)
    url: https://code.claude.com/docs/en/agent-sdk/hooks
  - title: Hooks reference (Claude Code)
    url: https://code.claude.com/docs/en/hooks
---

**Main idea.** A **hook** is your code that runs at a fixed point of the agent's work. `PreToolUse` runs before a tool and can stop the call. `PostToolUse` runs after it and can change the result that Claude reads.

The order is always the same:

1. Claude asks for a tool.
2. `PreToolUse` runs.
3. The tool runs.
4. `PostToolUse` runs.
5. Claude reads the result.

| Event | When | What it can do |
| --- | --- | --- |
| `PreToolUse` | Before the tool runs | Allow, deny, ask or defer the call. Change its arguments with `updatedInput` |
| `PostToolUse` | After a successful call | Replace the result or add a comment to it |
| `PostToolUseFailure` | After a failed call | Log the error, add a comment |

## Stop a call

A hotel assistant may return deposits up to 200 euros. Larger amounts need a manager.

```python
async def deposit_limit(input_data, tool_use_id, context):
    if input_data["tool_input"]["amount"] <= 200:
        return {}
    return {
        "hookSpecificOutput": {
            "hookEventName": "PreToolUse",
            "permissionDecision": "deny",
            "permissionDecisionReason": (
                "Deposits above 200 euros need a manager. "
                "Call escalate_to_manager with the booking ID, the amount and the reason."
            ),
        }
    }
```

Claude reads `permissionDecisionReason`. If it says only "Denied", Claude may repeat the same call. A good reason names the next step. `systemMessage` is different: the user sees it.

| `permissionDecision` | What happens |
| --- | --- |
| `allow` | The call runs without a question. Deny rules still work |
| `deny` | The call does not run. Claude reads the reason and goes on |
| `ask` | The user must confirm. Not useful when nobody is there |
| `defer` | The run ends and your app decides later |

If several hooks disagree, the strictest answer wins: `deny`, then `defer`, `ask`, `allow`.

## An agent that works without people

Sometimes a person must decide, but nobody is watching. There are two ways.

**`deny` with a reason.** The agent goes on and calls the escalation tool. This needs three things: the next step in the reason, the tool in the agent's list, and the policy in the system prompt.

**`defer`.** The run stops at this call. The result has `stop_reason: "tool_deferred"`, and the `deferred_tool_use` field contains the call. Your app gets a decision from a person and resumes the session. The hook runs again and now answers `allow` or `deny`. This works only without an interactive session, for example with `claude -p` or the Agent SDK.

## Clean up a result

Three booking systems return the same date as `1767312000`, `2026-01-02T00:00:00Z` and `02/01/2026`. The last form is risky: is it January 2 or February 1? A `PostToolUse` hook turns all of them into one format before Claude reads them. This is **data normalization**:

```python
async def one_date_format(input_data, tool_use_id, context):
    result = normalize_dates(input_data["tool_response"])  # your own function
    return {
        "hookSpecificOutput": {
            "hookEventName": "PostToolUse",
            "updatedToolOutput": result,
        }
    }
```

| Field | What Claude reads |
| --- | --- |
| `updatedToolOutput` | Only the new result |
| `additionalContext` | The old result and your comment |

## Choose the tools with a matcher

A **matcher** is compared with the name of the tool and nothing else. Check arguments, such as an amount, inside the hook.

| Matcher | What it matches |
| --- | --- |
| `Bash` | Exactly this tool |
| `Edit\|Write` | Either of the two |
| `mcp__hotel__.*` | Every tool of the MCP server `hotel` |
| `mcp__hotel` | Nothing: no tool has exactly this name |
| `.*deposit` | Every name that contains "deposit", also `deposit_history` |

How is a matcher read? Look at its characters. Simple ones (letters, digits, `_`, `-`, spaces) give one exact name, and `|` or a comma separates several names. If there is anything else, such as `.` or `*`, it is a regular expression. Add `^` and `$` if the whole name must match.

## Traps

- **"Stop the forbidden transfer in `PostToolUse`."** Wrong. The tool has already run. Use `PreToolUse`.
- **"Convert the dates in `PreToolUse`."** Wrong. There is no result yet. Use `PostToolUse`.
- **"Ask the model in the prompt to read all date formats."** Wrong when it must work every time.
- **"Hide the raw data with `additionalContext`."** Wrong. Claude still sees it. Use `updatedToolOutput`.
- **"A second agent checks each deposit, so the rule is guaranteed."** Wrong. That is a model's decision too.
