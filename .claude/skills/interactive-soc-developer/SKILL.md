---
name: interactive-soc-developer
description: Use for the operations room, replay, query explorer or terminal.
---

# Interactive soc developer

## Purpose and when to use
Use for the operations room, replay, query explorer or terminal.

## Workflow
1. Put data in `src/data/synthetic.ts`.
2. Use example.com users and documentation IP ranges.
3. Compute displayed results from the data.

## Standards
- Content lives in `src/content.ts`. Never add a claim, number or result without evidence.
- Say clearly that the data is invented.
- Terminal input is looked up, never executed.

## Output
A working demonstration with correct logic.

## Review
- Do counts match the events?
- Is the verdict one an analyst would defend?
