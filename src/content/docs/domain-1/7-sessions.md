---
title: "1.7 Sessions: resume, fork, start again"
description: When the saved history helps and when it is out of date.
phrases: [hold, contradict, land, spend-context, pull-into]
sources:
  - title: Work with sessions (Agent SDK)
    url: https://code.claude.com/docs/en/agent-sdk/sessions
  - title: Manage sessions (Claude Code)
    url: https://code.claude.com/docs/en/sessions
---

**Main idea.** A **session** is the saved history of a conversation with all tool calls and results. When you resume it, the agent has the same picture in front of it as last time. That helps while the old results are true, and harms when the files have changed.

| Situation | Claude Code | Agent SDK, Python |
| --- | --- | --- |
| Continue the latest session in this folder | `claude --continue` | `continue_conversation=True` |
| Continue a particular session | `claude --resume <name or ID>` | `resume=session_id` |
| Try another way from the same point | The same with `--fork-session` | The same with `fork_session=True` |
| A few known files have changed | Resume and name these files | Resume and name these files |
| Most of the old analysis is out of date | New session with a summary | New session with a summary |

To give a session a name, start it with `claude -n price-import` or type `/rename price-import` later.

## What a fork copies

`fork_session` makes a new session with a copy of the history and its own ID. The original does not change. Use it to compare two approaches after a long common analysis.

Only the **conversation** is copied. The **files** stay common. If the fork edits a file, the original session sees the change too.

## Stale context

Yesterday the agent read `prices.py` and found a rounding mistake. Today you rewrote the function. You resume the session, and the agent suggests fixing a line that no longer exists.

This is **stale context**: the old file text is still in the history, and the agent trusts it. Signs of it are advice about deleted code and answers that contradict each other.

- **Little has changed.** Resume and write: "I rewrote `prices.py`. Read it again before you continue."
- **The most important files have changed.** Start a new session with a summary. The old text is then gone from the context.

A good summary contains decisions, findings that are still true, the list of changed files and the next step. The agent then reads only the changed files again, not the whole project. This is **targeted re-analysis**.

## Another computer

Sessions are saved on the disk of the computer where they ran. A build server cannot resume a session from your laptop. Save the results and pass them to a new session, or move the history with a session store.

## After a limit

If a run stopped with `error_max_turns`, nothing is lost. Resume the same session with a higher limit.

## Traps

- **"Fork the session to get rid of old results."** Wrong. The copy contains the same old results.
- **"Use `--continue` to return to last week's session."** Wrong if you have opened others since. It takes the latest one. Use `--resume` with a name.
- **"Three files have changed, so analyse all 50 again."** Wrong. Read the three files again.
- **"Resume, the agent will notice the changes."** Wrong. It does not know about them until you tell it or it reads the files.
- **"Start a new session with a short summary every time."** Wrong while the history is still true and you need the details. Resume it.
