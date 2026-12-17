---
title: 3.3 Rules for some files only
description: How a rule in .claude/rules/ is loaded only for matching files.
phrases: [regardless-of, spend-context, alongside]
sources:
  - title: How Claude remembers your project (path-specific rules)
    url: https://code.claude.com/docs/en/memory#path-specific-rules
  - title: Best practices for Claude Code
    url: https://code.claude.com/docs/en/best-practices
---

**Main idea.** A file in `.claude/rules/` can have a field `paths`. Then the rule is loaded only when Claude works with a matching file (**path-specific rule**). This is the right place for rules about one **type of file** that is spread over many folders.

## An example

A project has email templates in ten different folders. The file `.claude/rules/emails.md`:

```markdown
---
paths:
  - "src/**/*.email.html"
---
# Email templates

- Use tables for the layout. Many mail programs do not support newer methods.
- Every template needs a text version next to it.
```

While Claude works on the search page, this rule is not in the context. When Claude opens `src/booking/confirm.email.html`, the rule is loaded.

`paths` is the only field that works here. If you write `globs` or `files`, there is no error, but the rule is loaded in **every** session. The same happens if there is no `paths` at all.

## How to write a path pattern (glob pattern)

| Pattern | What it matches |
| --- | --- |
| `src/emails/*.html` | Files directly in `src/emails/`, not in its subfolders |
| `src/emails/**/*.html` | Files in `src/emails/` at **any depth** |
| `**/*.test.ts` | Test files anywhere, also in folders that you add later |
| `src/**/*.{ts,tsx}` | Both types of files |

One star stays inside one folder. Two stars go through any number of folders. The path begins at the root of the project.

## What to choose

| Rule | Place |
| --- | --- |
| For all the code | The main `CLAUDE.md` |
| For one folder that has its own owners | `CLAUDE.md` in this folder |
| For one type of file in many folders | `.claude/rules/` with `paths` |
| A procedure that you start yourself | A skill |

:::note[On the exam and in the product now]
Exam Guide v1.2 says that such a rule is loaded only when Claude **edits** a matching file. In the current version it is also loaded when Claude reads one.
:::

## Traps

- **"Put a copy of `CLAUDE.md` in every folder with tests."** Wrong. You have many copies, and new folders have none. Use one rule with `**/*.test.ts`.
- **"Put the rules for emails in the main `CLAUDE.md`."** Wrong. They take space while you work on something else.
- **"Make a skill with the rules for tests."** Wrong. Somebody has to start it, and a rule is loaded by itself.
- **"Divide the rules into ten files to save context."** Wrong without `paths`. All ten are loaded at the start.
- **"`src/api/*.ts` covers the whole API."** Wrong if there are subfolders. Use `src/api/**/*.ts`.
