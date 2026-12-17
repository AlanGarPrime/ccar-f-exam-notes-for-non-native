---
title: 2.5 Built-in tools of Claude Code
description: Grep or Glob, what to do when Edit fails, and how to study a large project.
phrases: [fall-back, the-only-tool, spend-context, pull-into]
sources:
  - title: Tools reference (Claude Code)
    url: https://code.claude.com/docs/en/tools-reference
  - title: Common workflows (Claude Code)
    url: https://code.claude.com/docs/en/common-workflows
  - title: Effective context engineering for AI agents
    url: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
---

**Main idea.** **Grep** looks inside files. **Glob** looks at the names of files. **Edit** changes a small part, and **Read + Write** is the fallback. Study a large project step by step and do not read all of it.

| Tool | What it does |
| --- | --- |
| Read | Shows the content of a file |
| Grep | Finds text **inside** files |
| Glob | Finds files **by name or path** |
| Edit | Replaces an exact piece of text in a file |
| Write | Creates a file or **replaces the whole file** |
| Bash | Runs any command |

## Grep or Glob

| Question | Tool | Pattern |
| --- | --- | --- |
| Who calls `sendInvoice`? | Grep | `sendInvoice\(` |
| Where does the text "Card declined" come from? | Grep | `Card declined` |
| Where are all the tests? | Glob | `**/*.test.ts` |
| Which settings files are there? | Glob | `**/config.*` |

Glob does not open files, so it cannot find a call of a function. And if you search by name, you do not need Grep.

## Edit and what to do when it fails

Edit takes two pieces of text: `old_string` and `new_string`. There are no line numbers. Two conditions must be true:

- `old_string` is **exactly** the same as in the file, with all spaces;
- `old_string` appears in the file **only once**.

The line `tax = 0.2` appears in three functions, and you need to change one of them. Edit stops with an error. What now?

| Situation | What to do |
| --- | --- |
| The spaces are different | Read the file again and copy the exact text |
| Several matches, change one | Add the lines around it to `old_string` |
| Several matches, change all | Set `replace_all: true` |
| It is impossible to find a unique piece | Read the whole file and Write it again with the change |

Write replaces everything. If you give it one line, the file will have one line.

:::note[On the exam]
Exam Guide v1.2 names one fallback when the text is not unique: **Read + Write**. In real work, first make `old_string` longer, because that is cheaper. In both cases start with Edit.
:::

## Study a large project step by step

A user sees the message "Card declined", and you want to know why.

1. Read `CLAUDE.md`. It describes the project.
2. **Grep** the text "Card declined". You find the file where it begins.
3. **Read** this file. Look at what it imports and calls.
4. Read the next file in the chain. Use Grep if it is not clear where a function is.
5. Stop when you have the answer.

You open 4 files and not 400. Everything that you read stays in the context and costs attention. The exam guide calls this building your understanding **incrementally**.

## When a function has a second name

Some files only pass functions on, sometimes under a new name:

```ts
export { sendInvoice as notifyGuest } from './billing';
```

If you Grep only `sendInvoice`, you miss every file that uses `notifyGuest`. First find the definition. Then read the files that export it and write down all names. Then Grep each name.

:::note[In the product now]
On macOS, Linux and WSL, Claude Code does not have Grep and Glob by default. Claude uses the commands `grep` and `find` through Bash. In exam questions both tools exist on every system.
:::

## Traps

- **"Use Glob to find all calls of a function."** Wrong. Glob sees only names of files.
- **"Use Grep to find all `.test.ts` files."** Wrong. You are searching by name, so use Glob.
- **"Read all files first, then start."** Wrong. The context fills with text that you do not need.
- **"Always use Read + Write, it never fails."** Wrong. You pay for the whole file each time. Start with Edit.
- **"Edit found three matches, so set `replace_all`."** Wrong if only one of them must change.
