# Pomodo Partner API — Automation Suite

> New here? Read [`docs/WORKFLOW.md`](docs/WORKFLOW.md) first: structure, ID rules, and what to do in each situation.

Automation for the **City Hive Integration – Inventory API** (`GET /api/v1/partners/inventory`) and its two admin screens.

| Layer | Tool | Lives in | Covers |
|---|---|---|---|
| UI + E2E | Playwright (TypeScript, Chromium) | `tests/`, `src/` | Tech User Config > API tab, Company Details > API Info, UI action → API effect |
| API | Postman + Newman | `postman/` | Contract, mapping, auth, errors, isolation |
| Performance | k6 | `k6/` | 5,000-product latency, rate limit (60/min), 50-store load |
| Test cases | Markdown (agreed format) | `test-cases/Test-Cases.md` | Single source of truth, 62 cases, plus `test-case-meta.json` and a generated traceability matrix |

## How the pieces fit

```
requirements + queries ──► Test-Cases.md (+ meta, blockers) ──► npm run sync ◄── results (Playwright / Newman / k6)
                               │  (IDs, steps, blockers)                         │
        ┌──────────────────────┼───────────────────────┐                         ▼
   tests/**/*.spec.ts   postman/cases/*.ts          k6/*.js           traceability-matrix.md
   tc('01-PAI-TAB-01')      → generated collection      // @tc 57-PAI-PRF-01
        │                      │                        │
        └─────────── failures ─┴────────────────────────┘
                          ▼
         reports/bug-reports/<tool>/<TC>-<slug>/bug-report.md  (+ screenshot, video, trace for UI)
```

* **Test cases drive the code.** Details of the format are in `test-cases/README.md`. Specs use `tc('03-PAI-TAB-03')`, which takes the title from the Markdown and fails at collection time if the ID doesn't exist.
* **Blockers drive what runs.** `test-cases/blockers.json` lists open features (`FEAT-API`, `FEAT-UI`), unanswered queries (`Q-09, Q-11, Q-12, Q-14, Q-15, Q-16`) and the undecided test-data strategy (`TD-01`). A case runs only when all of its blockers are `resolved`; otherwise it is skipped with the reason. **Today every case is blocked (features not built), so a full run skips everything.**

## Quick start
```bash
npm install
npx playwright install chromium
cp .env.example .env            # fill in once credentials/keys are available
brew install k6                 # or see https://grafana.com/docs/k6/latest/set-up/install-k6/

npm run typecheck
npm run test:ui                 # Playwright
npm run test:api                # builds collection, runs Newman on cases that are unblocked
npm run test:perf               # k6 scripts that are unblocked
npm run test:all                # everything + bug reports + sync
npm run sync                    # refresh test-case status + traceability matrix
npm run report                  # open Playwright HTML report
```

## When something changes
| Event | What you do |
|---|---|
| API deployed to QA | set `FEAT-API` → `resolved`, add keys to `.env`, `npm run test:api` |
| Admin UI deployed | set `FEAT-UI` → `resolved`, run the MCP prompts in `docs/MCP-EXPLORATION.md` to fix locators, `npm run test:ui` |
| Query answered (e.g. Q-12) | set it `resolved`, complete the `TODO(Qxx)` assertions in the spec/case, `npm run sync` |
| Test-data approach decided | implement `TestDataProvider` in `src/testdata`, resolve `TD-01`, fill the `*_PRODUCT_ID` vars |
| New requirement | append a `### NN-PAI-SUB-NN - Title` block to `Test-Cases.md` (next free serial) and an entry to `test-case-meta.json`, then a spec using `tc('<id>')`; `npm run sync` lists it under "Ready but not automated" |
| Requirements change | edit the Markdown case; code and bug reports pick up the new text automatically |

`npm run sync` prints **newly unblocked**, **ready but not automated** and **failed** cases and regenerates `test-cases/traceability-matrix.md` (Status / Automation / Last result / Last run). `Test-Cases.md` is never modified by the tooling. In CI the matrix update is proposed as a PR so a human reviews it.

## Bug reports
Every failure produces `reports/bug-reports/<playwright|newman|k6>/<TC>-<slug>/bug-report.md` plus `reports/bug-reports/INDEX.md`:
* **UI/E2E:** screenshot (embedded), video, Playwright trace, executed steps, error, environment.
* **API (Newman):** request/response evidence (API keys redacted).
* **k6:** failed thresholds and measured values.
Each report ends with a **Jira-ready fields** block. Reports are local only, to be verified and posted to Jira manually.

## Assumptions in force (change here first if they turn out wrong)
* **A-01** One retailer-level key covers all locations (Q-07). `40-PAI-SEC-02` checks isolation between retailers.
* **A-02** Contract = mapping table + sample JSON, `cost` always present (a number), no `location_id`.
* **A-03** No filtering: all products always returned, including inactive and zero/negative stock (Q-05/06). OOS-1 and OOS-2 (listed at the end of `Test-Cases.md`) are out of scope.
* **A-04** Percentage tax is a fraction (`0.06`); flat-tax unit is unknown → Q-16 (new query to raise).
* **A-05** API host defaults to the QA site; set `API_BASE_URL` if the API lives elsewhere.

## Known limits / things to verify
* **Tests run serially (`workers: 1`)**: all UI/E2E tests manipulate the same City Hive panel of one location, so parallel runs would collide. Parallelism needs one dedicated location/account per worker.
* Check for caching (Q-09): until answered, repeated pulls in `inventory-5000.js` may measure cache hits, not real query time.
* UI locators are **provisional** (`TODO(MCP)`) because the UI doesn't exist yet. Selectors are isolated in `src/components` and `src/pages`.
* The Postman scripts were validated against a local mock API (assertions run and failures are reported correctly); the Playwright specs were validated structurally (typecheck, skip logic, bug-report generation with attachments) but **not against the real UI**.
* k6 scripts were not executed here (no k6 binary / target). `58-PAI-PRF-02` relies on a `Content-Length` header; if the server streams chunked, it fails on purpose so you verify wire size manually.
* The rate-limit window (fixed vs sliding) is unspecified, so `59-PAI-PRF-03` may need a re-run if it straddles a window boundary.
* CPU/bandwidth on Azure (Q-14) must be read from Azure Monitor; k6 only generates the load.
