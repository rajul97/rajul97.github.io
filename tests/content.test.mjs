import { test } from "node:test";
import assert from "node:assert";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const walk = d => readdirSync(d).flatMap(f => statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]);
const source = walk("src").map(f => readFileSync(f, "utf8")).join("\n");

test("no phone, visa or student details in source", () => {
  assert.doesNotMatch(source, /\+44|\b07\d{3}\s?\d{6}\b|\bvisa\b|passport|student (id|number)|right to work/i);
});
test("no claims the audit could not support", () => {
  assert.doesNotMatch(source, /7\.70|Identity Awareness|site-to-site|Penetration Tester|Threat Hunter|CEH|available (immediately|from)/i);
});
