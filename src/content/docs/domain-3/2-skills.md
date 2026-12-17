---
title: 3.2 Skills and slash commands
description: How to save a prompt under a name, share it, and keep its output out of your session.
phrases: [misfire, pull-into, spend-context, earn-its-place]
sources:
  - title: Extend Claude with skills
    url: https://code.claude.com/docs/en/skills
  - title: Best practices for Claude Code
    url: https://code.claude.com/docs/en/best-practices
---

**Main idea.** A **skill** is a saved prompt with a name. You start it with `/name`, or Claude starts it when it fits the task. The full text is loaded only when it is needed (**on demand**), while `CLAUDE.md` is loaded in every session.

You need a skill when you paste the same long prompt again and again.

## Where to put a skill

| Place | File | Who gets it |
| --- | --- | --- |
| Project | `.claude/skills/check-page/SKILL.md`, in git | The whole team |
| Personal | `~/.claude/skills/check-page/SKILL.md` | Only you, in all projects |
| Older format | `.claude/commands/check-page.md` | The team, or only you if it is in `~/.claude/commands/` |

In all three cases the command is `/check-page`. The folder format is better for new skills, because you can put examples and scripts next to `SKILL.md`.

## An example

```markdown
---
name: check-page
description: Compares a page in two languages and lists missing or different parts
argument-hint: "[page]"
context: fork
allowed-tools: Read Grep Glob
---
Compare the English and the German version of $ARGUMENTS.

1. List the headings that exist in only one version.
2. List the numbers and dates that are different.

Return a short table. Do not change any files.
```

You type `/check-page prices`, and `$ARGUMENTS` becomes `prices`.

| Field | What it does |
| --- | --- |
| `description` | Claude reads it to decide when to start the skill |
| `argument-hint` | A hint that you see while you type the command |
| `allowed-tools` | Tools that Claude may use without asking you |
| `disallowed-tools` | Tools that are blocked while the skill works |
| `context: fork` | The skill works in a separate subagent |
| `disable-model-invocation: true` | Only you can start the skill. Use it for actions such as a release |

## Keep the output away

A skill reads 60 files and writes long notes about them. Without `context: fork` all of this stays in your conversation. With it, the work happens in a **subagent**, and you get only the result.

The subagent does not see your conversation. So the skill itself must contain a complete task.

:::note[On the exam and in the product now]
Two fields work differently from what Exam Guide v1.0 says. On the exam, answer with the guide.

- `allowed-tools`: the guide says that it **limits** the skill to these tools. Now it only removes the questions, and other tools still work. To block a tool, use `disallowed-tools`.
- `argument-hint`: the guide says that it **asks for** the argument if you forget it. Now it is only a hint.
:::

## Skill or CLAUDE.md

| | `CLAUDE.md` | Skill |
| --- | --- | --- |
| When it is loaded | In every session | When it is needed |
| What to write | Short facts: "run tests with `npm test`" | A procedure: "how we release a new version" |

## Two skills with one name

If a personal skill and a project skill have the same name, the **personal** one works. So give your own version another name, for example `check-page-strict`.

## Traps

- **"Put the team's command in `~/.claude/commands/`."** Wrong. That is your personal folder. Use `.claude/` in the project and commit it.
- **"Put the release procedure in `CLAUDE.md`."** Wrong. It takes space in every session. Make a skill.
- **"Put the rule about file names in a skill."** Wrong. The rule must always be there. Use `CLAUDE.md`.
- **"The skill writes too much into the session, so ask it to be short."** Wrong. Use `context: fork`.
- **"The project's skill replaces my personal one."** Wrong. It is the other way round.
