Done. Here's what's in the list and what I set up.

## What's on the "Skills" checklist (6 items)

| Item | Assessment |
|---|---|
| **Diagram desogn skill** | Genuine gap — your rules and video skills already reference a `diagram-design` skill, but none exists in `~/.agents/skills`. Worth building (it would cover SVG/diagram generation for motion graphics and docs). |
| **Everything claude code** | This is `affaan-m/everything-claude-code` — a viral repo of agents, skills, hooks and MCP configs. Worth a one-time mining session to port anything useful into your `.agents/skills` library. |
| 4 × Facebook share links | Can't resolve them — Facebook blocks anonymous fetches and Playwright isn't connected this session. Presumably reels you saved for skill ideas; they need a manual look. |

## Saturday review automation

- **`planner_skills_review.py`** in the workspace root: reads the checklist via Graph, annotates each item (link needing review / already covered by an installed skill / done), saves the numbering to a state file, and sends the list to your Telegram.
- **Scheduled task `Devin-Planner-Skills-Review`** — every Saturday 9:30 (staggered from the 9:00 store review).
- **Registered in the ops dashboard** as `skills-review` — visible at localhost:8377.
- I sent a test run just now — check Telegram, the review message should be there.

**Approval flow:** reply in Telegram with e.g. "remove 1,3" or "done 2" — whichever Devin session picks it up runs `python planner_skills_review.py --remove 1,3` (numbers map to the last-sent ordering via the state file; title substrings also work). Verified end-to-end: add/remove/check PATCHes all work with the existing Azure app creds — the checklist item type is `microsoft.graph.plannerChecklistItem`, which took a couple of tries to get right.

Two suggestions if you want them: I can build the `diagram-design` skill now to close that gap, and/or pull down the everything-claude-code repo and shortlist what's worth porting.