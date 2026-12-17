---
title: 5.3 Errors in a team of agents
description: What a subagent must tell the coordinator when something fails.
phrases: [surface, drop, hop, plausible]
sources:
  - title: How we built our multi-agent research system
    url: https://www.anthropic.com/engineering/multi-agent-research-system
  - title: Create custom subagents (API errors)
    url: https://code.claude.com/docs/en/sub-agents#api-errors-in-subagents
  - title: Subagents in the SDK
    url: https://code.claude.com/docs/en/agent-sdk/subagents
---

**Main idea.** The coordinator sees only the **final message** of a subagent. If the subagent does not report a failure, nobody will know about it. A good report says what failed, what was tried, what was found and what else is possible.

Kinds of errors and the field `isRetryable` are explained in [2.2](../../domain-2/2-tool-errors/). Here we look at what happens **between** agents.

## A report that helps (structured error context)

A subagent looks for ferry timetables on four sites. One of them does not answer:

```json wrap
{
  "status": "partial_failure",
  "failure_type": "transient",
  "attempted": "Timetable on ferry-north.example, summer 2026, 3 attempts in 2 minutes",
  "partial_results": ["Ferry South: 6 trips a day", "Ferry West: 4 trips a day", "Ferry East: 2 trips a day"],
  "alternatives": ["Try again in an hour", "Use the port's timetable, which lists all companies"]
}
```

| Part | Why the coordinator needs it |
| --- | --- |
| Type of failure | To know whether another attempt can help |
| What was attempted | To avoid sending the same task again |
| Partial results | To use what was found |
| Alternatives | To choose the next step |

"Search unavailable" is not enough. The coordinator cannot decide anything. The opposite is bad too: a full log of every step fills the coordinator's context.

## Two opposite mistakes

| Mistake | What happens |
| --- | --- |
| **Silence** (**silent suppression**): the subagent returns an empty list and `"status": "success"` | The report says "There are no ferries in the north". It looks complete and is wrong |
| **Stopping everything** (**workflow termination**): one failure stops the whole work | Three good results are thrown away |

Silence is worse. Later steps cannot find the mistake, because an empty list looks the same in both cases.

## Who repairs what

| Error | Who deals with it |
| --- | --- |
| The server is busy, too many requests | The subagent: waits and tries again, a few times |
| The answer is empty, but the search worked | Nobody. It is a result |
| Wrong password, no access | The coordinator, at once. Waiting does not help |
| A few attempts have failed | The coordinator gets the report |

The subagent has the request and the partial results, so a simple repeat is cheaper there.

## Tell the reader too

A failure that the coordinator knows about must also reach the final report. Otherwise the reader thinks that there was nothing to find:

> Ferries in the north: **incomplete**. The site of Ferry North did not answer on 14 May. The numbers come from the port's timetable and do not include night trips.

This is a **coverage annotation**. Plan a place for it in the form of the report from the beginning. If every section must contain results, the agent fills the gap with something weak.

## Traps

- **"Return an empty list, so that the work can continue."** Wrong. This is silent suppression.
- **"One subagent failed, so start everything again."** Wrong. Keep the good results.
- **"Write the details to a log and send the coordinator a short message."** Wrong. The coordinator does not read the log.
- **"Wrong password: wait and try five more times."** Wrong. The password will not change.
- **"Publish the report without the missing part and say nothing."** Wrong. Mark the gap.
