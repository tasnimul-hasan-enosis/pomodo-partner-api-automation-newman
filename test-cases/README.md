# Test cases

| File | Purpose | Edited by |
|---|---|---|
| `Test-Cases.md` | **The test cases**, in the agreed format. Single source of truth. | People |
| `test-case-meta.json` | Machine metadata per case: `layer` (UI / API / E2E / PERF), `priority`, `requirement`, `blockedBy`. | People |
| `blockers.json` | Open features, queries and test-data decisions. A case runs only when all its blockers are `resolved`. | People |
| `traceability-matrix.md` | Status, automation and last result per case. | `npm run sync` (never by hand) |

## Format of `Test-Cases.md`
* `## Group NN - Name`, followed by a paragraph with `Source:` and `Group precondition:`.
* `### NN-AREA-SUB-NN - Title`: NN is the **global serial** (never reuse or renumber an ID that is already used by a spec), AREA is `PAI`, SUB the feature code (TAB, KEY, INF, RSP, FLD, TAX, PRC, INV, AUT, ACC, SEC, ERR, LIF, FRS, PRF), last NN the counter inside that feature.
* A `Field | Value` table with exactly `Role`, `Environment`, `Precondition`, then a `# | Steps | Expected result` table (one expected result per step).
* Sections without a `###` heading (Prerequisite Test Data, Out of scope) are not cases and do not affect serials.
* UI labels in **bold**, values and code in `backticks`. Tables are padded; line endings are CRLF.

## Adding a case
1. Append the `###` block to the right group using the **next free serial** (a new case never shifts existing IDs).
2. Add its entry to `test-case-meta.json`.
3. Add the spec (`tc('<id>')`), Postman case or k6 script. `npm run sync` lists it under "Ready but not automated".
The framework fails fast on duplicate IDs, cases without metadata, metadata without a case, and specs that use an unknown ID.
