---
title: 3.1 CLAUDE.md files
description: Where to write instructions, who gets them, and when they are loaded.
phrases: [fix-the-cause, most-likely, contradict, guarantee-enforce]
sources:
  - title: How Claude remembers your project (CLAUDE.md)
    url: https://code.claude.com/docs/en/memory
  - title: Settings files and precedence
    url: https://code.claude.com/docs/en/settings
  - title: Configure permissions
    url: https://code.claude.com/docs/en/permissions
  - title: Automate actions with hooks
    url: https://code.claude.com/docs/en/hooks-guide
  - title: Best practices for Claude Code
    url: https://code.claude.com/docs/en/best-practices
---

**Main idea.** `CLAUDE.md` contains instructions that Claude reads at the start of a session. The place of the file decides **who** gets the instructions and **when** they are loaded.

## Where to put the file

| Level | File | Who gets it | What to write there |
| --- | --- | --- | --- |
| **Project** | `./CLAUDE.md` or `./.claude/CLAUDE.md`, in git | The whole team | How to build and test, rules for the code |
| **User** | `~/.claude/CLAUDE.md` | Only you, in all projects | Your own habits |
| **Directory** | `some-folder/CLAUDE.md`, in git | Everyone who works in this folder | Rules for one part of the project |
| Local | `./CLAUDE.local.md`, not in git | Only you, in this project | Your test data, your addresses |
| Organization | A system folder, for example `/etc/claude-code/CLAUDE.md` | Everyone in the company | Company rules |

The exam uses the first three levels: user, project and directory.

## A new colleague does not get the rule

Maria works on a booking site and has the rule "store all dates in UTC". On her computer Claude follows it. Ken joins the team and copies the project, and Claude writes dates in local time.

The rule is in `~/.claude/CLAUDE.md` on Maria's computer. Git does not copy that file. Move the rule into the project's `CLAUDE.md` and commit it. New words or stronger words will not help, because Ken's Claude never sees them.

## When the files are loaded

- **At the start:** your user file, the file of the folder where you start, and the files of all folders above it.
- **Later:** the file of a subfolder. Claude Code loads it when Claude reads or changes something in that subfolder (**on demand**).

After `/compact`, the main project file is read again from the disk. A rule that you only wrote in the chat can disappear.

## When two files disagree

All files are **joined** into one text (**concatenated**). No file wins. If the project says "use tabs" and your own file says "use spaces", Claude may follow either of them. Remove the contradiction.

`settings.json` works differently. It has a strict order: organization, command line, local, project, user. The first one that sets a value wins.

## Instruction, permission or hook

Claude tries to follow `CLAUDE.md`, but nothing forces it. Permissions and hooks are different: Claude Code applies them itself, whatever the model decides (**enforced configuration**). So first decide what kind of rule you have.

| Your rule | Example | Where to put it |
| --- | --- | --- |
| **A preference** | "Write short commit messages" | `CLAUDE.md` |
| **A ban** | "Never run `git push`" | `permissions.deny` in the settings |
| **Something that must happen each time** | "Format each file after a change" | A hook |

The ban for the whole team goes into `.claude/settings.json` in git:

```json
{
  "permissions": {
    "deny": ["Bash(git push *)"]
  }
}
```

`deny` is stronger than `allow`. But the rule compares the text of the command: `git -C . push` does the same thing and does not match. If a ban has a condition, for example an amount, check it in a `PreToolUse` hook. See [1.5 Hooks](../../domain-1/5-hooks/).

## A large file

Keep the file under about 200 lines. Claude follows a long file less reliably, and it takes space in every session.

- A line like `@docs/testing.md` adds another file. This makes the text easier to manage but **does not save context**: both files are loaded together.
- If the project has several packages, each package can have its own `CLAUDE.md` with only the standards it needs. For example, `packages/api/CLAUDE.md` contains the line `@../../standards/api.md`.
- Files in `.claude/rules/` divide rules by subject. They save context only if they have `paths`. See [3.3](../3-path-rules/).
- A long procedure belongs in a skill. See [3.2](../2-skills/).

:::note[On the exam and in the product now]
On the exam, `/memory` is the command that shows which instruction files are in use. In the current version `/memory` lists the files and opens them, and `/context` shows what was loaded at the start. Neither of them loads anything.
:::

## Traps

- **"The colleague should run `/memory` to load the rules."** Wrong. The command only shows files.
- **"Put the team's rules in `CLAUDE.local.md`."** Wrong. This file is personal.
- **"The file closer to the code wins."** Wrong. The files are joined, and Claude may choose either rule.
- **"Divide `CLAUDE.md` with `@` imports to save context."** Wrong. Everything is loaded at once.
- **"Write NEVER in capital letters, then it is guaranteed."** Wrong. Use permissions or a hook.
- **"Make a hook for every rule, it is safer."** Wrong. A preference belongs in `CLAUDE.md`.
