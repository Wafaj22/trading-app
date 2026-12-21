---
description: Build one step of docs/ui/PLAN.md (usage: /step 5)
argument-hint: <step number>
---

Build step **$ARGUMENTS** of `docs/ui/PLAN.md`, following `CLAUDE.md`.

1. Read the step. For each component in it, search `docs/design/` for `data-component="<Name>"` and read only those parts.
2. Reply with a short list: each component → artboard file(s) and variants found (or "not in design"), plus any conflict. **Wait for my OK.**
3. Build it.
4. Run typecheck and lint, and the tests the step lists.
5. Commit the step once, with the message the step gives (otherwise `<type>(<scope>): <step title>`), staging only the step's files. Report: files changed, checks, what to review (scenario preset), open questions, and the commit. Stop.
