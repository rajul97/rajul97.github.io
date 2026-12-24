---
name: frontend-quality-engineer
description: Use before every release.
---

# Frontend quality engineer

## Purpose and when to use
Use before every release.

## Workflow
1. Run `npm test`, `npm run build`, `python3 tools/check.py`.
2. Open the screenshots.
3. Update `docs/testing-report.md` with what was and was not tested.

## Standards
- Content lives in `src/content.ts`. Never add a claim, number or result without evidence.
- No axe violations, overflow, console errors or outside requests.

## Output
A passing check and an updated report.

## Review
- Is anything claimed as tested that was not?
