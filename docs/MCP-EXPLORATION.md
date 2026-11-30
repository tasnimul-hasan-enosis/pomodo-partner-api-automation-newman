# Exploring the app with Playwright MCP

MCP gives the AI accessibility-tree snapshots of the live page, so it can find stable role/label-based
locators and verify behaviour instead of guessing. Use it **only for exploration and spec generation**;
the committed tests run on plain Playwright (no AI at run time).

## Setup (once, on your machine)
1. `npm install && npx playwright install chromium`
2. Open the repo in Claude Code (or VS Code / Cursor). `.mcp.json` registers the `playwright` MCP server.
3. Optional - Playwright's planner/generator/healer agents: `npx playwright init-agents --loop=claude`
   (choices: claude, codex, copilot, opencode, vscode).

## When the UI is deployed (flip `FEAT-UI` after this step)
Prompt 1 - discover and fix locators:
> Using the Playwright MCP, log in to https://qa.pomodocloud.com/ as the tech user (credentials in my .env),
> open Tech User Config > API tab. Walk through 01-PAI-TAB-01..011 in `test-cases/02-admin-ui.md`.
> For each element used in `src/components/PartnerPanel.ts`, `ApiTab.ts` and `src/pages/*.ts`, report the real
> role/label/test-id and update the locators (every `TODO(MCP)`). Also give me TECH_CONFIG_PATH and COMPANY_DETAILS_PATH.

Prompt 2 - find gaps between app and test cases:
> Compare what you see in the API tab and Company Details > API Info with `test-cases/*.md`.
> List behaviours/controls not covered by a test case and propose new cases in `test-cases/Test-Cases.md` (same format, next free serial) plus an entry in `test-case-meta.json`.

Prompt 3 - heal after UI changes:
> Run `npx playwright test tests/ui` and fix failing locators only. Do not change assertions;
> if behaviour (not a locator) changed, list it as a possible bug instead.

## Rules for AI-generated changes
- New behaviour => add the case to `/test-cases` first, then the spec using `tc('TC-...')`.
- Never weaken an assertion to make a test pass; raise it as a bug report instead.
- Review every AI change in a pull request.
