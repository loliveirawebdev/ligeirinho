---
name: close
description: Closes a ligeirinho feature - green gate, e2e for the journeys and screens touched (run locally, on demand), review of the whole diff against the rules, feature note and updated area doc. Use once every build chunk is committed.
---

# Close

The stop hook won't let the turn end while the feature is in `close` without a green gate and a green e2e run on the
current commit and without the note.

## Steps

1. **Review the whole diff** of the feature (`git diff <base>...HEAD`) against the rules, with the build checklist
   plus:
   - repetition **by meaning** with the rest of the repo (what jscpd doesn't catch): look for similar functions,
     components and rules outside the diff;
   - every item in the plan's test list exists;
   - every new route has its authorization tests; every new critical journey has e2e;
   - every new or changed screen passes the review in `rules/design.md` in its final state, not just at preview;
   - no rule was left out of the area doc.
   Fix what you find (with a test, if it's behavior) and commit.
2. **Area doc** (`docs/areas/<area>.md`): if the feature changed a rule, **edit it in place**, with the why. Delete
   whatever became false. No "from X on, this changed".
3. **Feature note** (`docs/features/NNN-name.md`), about one page: Request · Clarify · Decisions (and why) ·
   Contract · Areas (links). No rules. If it reversed a decision from an older feature, mark it there as
   "superseded by [NNN-name](NNN-name.md)".
4. **Agent instructions file** (`AGENTS.md` and friends): only if something project-specific came up (a new
   command, a new integration). No feature summary.
5. Commit docs **in the same commit** as the rule change when possible; otherwise, in a `docs(area): …` commit
   right after.
6. **E2E**: no gate runs the e2e (they are slow and need the whole stack), so run them here, locally: the journeys
   of the areas touched and the responsive checks of the screens touched, with `scripts/gate.sh e2e` (machine lock
   and stamp; it runs `commands.e2e_changed`, or `commands.e2e` without it). When the feature touches no journey and
   no screen, `make e2e-changed` selects nothing, passes and still stamps. Red → fix, commit, run it again.
7. **Gate**: run `scripts/gate.sh` (machine lock and stamp). Red → fix, commit, run it again. A commit after
   either run means running both again: the stamps are per commit.
8. With the gate and the e2e green, run `scripts/state.sh --clear`.
9. Tell the user in a few lines what was done and ask whether you can push. **Never push unless they ask.**
