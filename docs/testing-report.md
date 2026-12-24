# Testing report, 24 December 2026

Headless Chromium on Linux with software graphics, using `tools/check.py`.

## Passed
Production build and content tests. Desktop 1280, tablet 820 and phone 375 pixels wide, and reduced motion: no sideways scrolling, console errors, broken images, dead page links or requests to other sites. axe scan with no violations. Hero and room scenes load; room objects open from the list and by clicking in the scene. Incident filter, status, related links and verdict. Query threshold gives 2, 1 and 0 rows at 1, 5 and 10. Code highlighting. Terminal shows typed HTML as text. Certification cards turn. Sound starts off; ambience produces a signal; Stop all and Escape work. CV downloads.

## Not tested
Real phones and tablets; Safari, Firefox and Edge; a screen reader; how speech sounds (the test browser has no voices); frame rate on real graphics hardware; Core Web Vitals in the field. No formal WCAG conformance claim is made.
