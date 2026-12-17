---
title: 2.4 MCP servers in Claude Code
description: Where to write the settings, how to keep secrets out of them, and what resources are for.
phrases: [lowest-cost, rather-than, alongside]
sources:
  - title: Connect Claude Code to tools via MCP
    url: https://code.claude.com/docs/en/mcp
  - title: Understanding MCP servers
    url: https://modelcontextprotocol.io/docs/learn/server-concepts
  - title: "MCP specification: resources"
    url: https://modelcontextprotocol.io/specification/latest/server/resources
---

**Main idea.** The place where you write the settings decides who gets the server. Secrets never go into a shared file: write the name of a variable instead.

## Where the settings are

| Scope | File | Who gets the server | Use it for |
| --- | --- | --- | --- |
| `project` | `.mcp.json` in the root of the project, in git | Everyone who works on the project | Tools of the team |
| `user` | `~/.claude.json` | Only you, in all your projects | Personal tools and experiments |
| `local`, the default | `~/.claude.json`, under this project | Only you, only here | A trial in one project |

Choose with a flag: `claude mcp add --scope project …`.

If one name is used in several scopes, the order is `local`, `project`, `user`. The first entry wins as a whole, and fields are not mixed.

:::note[On the exam]
Exam Guide v1.2 speaks about two levels: project and user. `local` is in the current documentation.
:::

## Secrets

```json {7,14}
{
  "mcpServers": {
    "bookings": {
      "type": "http",
      "url": "https://mcp.hotel.example/mcp",
      "headers": {
        "Authorization": "Bearer ${BOOKINGS_TOKEN}"
      }
    },
    "reports": {
      "command": "npx",
      "args": [
        "-y", "@hotel/reports-mcp",
        "${REPORTS_DIR:-./reports}"
      ]
    }
  }
}
```

- `${BOOKINGS_TOKEN}` takes the value from the environment of the person who runs Claude Code (**environment variable expansion**). The file is safe to share, and each developer uses their own token.
- `${REPORTS_DIR:-./reports}` has a default value after `:-`.
- If a variable is missing and has no default, Claude Code still loads the settings. It shows a warning and sends the text `${BOOKINGS_TOKEN}` as it is.
- A server with a `url` needs a `type`. Without it Claude Code skips the server.

In an interactive session Claude Code asks for your approval before it uses a server from `.mcp.json`. With `claude -p` and in the Agent SDK it does not ask.

## All servers at once

Tools of all connected servers are available **at the same time**. You do not switch between servers, and one request can use three of them. The name of a tool shows where it comes from: `mcp__bookings__find_room`.

## First look for a ready server

GitHub, Jira, Slack, Sentry and many other services already have servers. Connecting one takes a single command. Write your own server only for a system that nobody else has, such as the booking system of your hotel.

Before you connect someone else's server, check that you trust it.

## Tools, resources, prompts

| What a server offers | Who decides when to use it | Example |
| --- | --- | --- |
| **Tools** | The model | Create a ticket |
| **Resources** | The application | The schema of a database, a list of documents |
| **Prompts** | The user | A ready command "plan a trip" |

A **resource** is data to read. It works like a catalogue (**content catalog**): the agent sees at once what data exists. Without it the agent has to ask "which tables are there?", then "what is in this table?", and so on.

In Claude Code you add a resource to your message with `@`, for example `@bookings:schema://rooms`.

## Claude uses Grep, not your tool

A server has a tool `search_docs` with the description "Searches docs." Claude uses the built-in Grep instead, because it knows exactly what Grep does.

Write what your tool can do that Grep cannot: "Searches the hotel's internal rules by meaning, not by exact words. Returns the rule, its number and the date of the last change. Use it for questions about guests, payments and safety."

:::note[In the product now]
Claude Code loads only the names of MCP tools at the start and reads a description when it needs the tool. A very long description is cut. Put the most important words first.
:::

## Traps

- **"The repository is private, so the token can be in `.mcp.json`."** Wrong. It stays in the git history and in every copy.
- **"Put `.mcp.json` into `.gitignore`."** Wrong. The secret is safe, but the team has no common settings. Use a variable.
- **"Add the team's server to `~/.claude.json`."** Wrong. It works only for you. Use `.mcp.json`.
- **"Write our own server for Jira."** Wrong as the first step. Check the existing ones.
- **"Tell Claude in the prompt to prefer our tool, or turn Grep off."** Wrong. Improve the description.
