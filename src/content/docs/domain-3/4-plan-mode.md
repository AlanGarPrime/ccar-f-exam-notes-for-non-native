---
title: 3.4 Plan mode or direct work
description: When to agree on a plan first, and when to start at once.
phrases: [do-first, ahead-of, nothing-until, shape, tangle]
sources:
  - title: Choose a permission mode (Claude Code)
    url: https://code.claude.com/docs/en/permission-modes
  - title: Create custom subagents (built-in subagents)
    url: https://code.claude.com/docs/en/sub-agents#built-in-subagents
---

**Main idea.** In **plan mode** Claude studies the project and proposes a plan. It starts to edit files after you approve the plan. Choose this mode when there are **several possible ways** to do the task, not simply when the task is hard.

## Which mode to choose

| Task | Mode | Why |
| --- | --- | --- |
| Let guests pay in several currencies | Plan | Prices, invoices and reports change, and there are several ways to do it |
| Replace the date library in 40 files | Plan, then direct | First agree on one pattern, then repeat it |
| Choose between a message queue and a simple timer | Plan | Little code, but an important decision |
| Fix an error in one function, and the error message shows the line | Direct | The place and the cause are known |
| Change a text on a button | Direct | There is nothing to decide |

Signs of a task for plan mode: several good solutions, many files that must stay consistent, a decision that is expensive to change later.

What happens without a plan? Claude changes the first 15 files in one way and then finds a better one. Now you have two styles and must do the work again. In plan mode a wrong idea costs you one message.

## How to use it

1. Start it: `claude --permission-mode plan`, or press `Shift+Tab`, or write `/plan` before your message. The words "make a plan" in a prompt do not switch the mode.
2. Claude reads the code and writes a plan.
3. You read it. Ask for changes or approve it.
4. When you approve, you also choose how to continue: Claude edits by itself, or you confirm each edit. Claude leaves plan mode and begins.

Plan mode blocks file edits, but a shell command can still change something. Read such commands before you allow them.

## Explore: keep a long search out of your session

Before a large change Claude must find every place that uses the old library. This can be hundreds of lines that you will never need again.

The built-in subagent **Explore** does such a search in its own context. It has no tools for editing files. You get a short summary, and your session stays clean for the real work.

## Traps

- **"Start directly and switch to plan mode if it becomes difficult."** Wrong if the task already says that it is large. Plan first.
- **"The task touches only 20 lines, so a plan is never needed."** Wrong if there is an important choice to make.
- **"Always use plan mode, it is safer."** Wrong. For a clear fix in one place it only takes time.
- **"Use the mode that accepts all edits, and check the design later."** Wrong. You will see the design when the work is already done.
- **"Do the long search in the main session."** Wrong. Give it to Explore.
