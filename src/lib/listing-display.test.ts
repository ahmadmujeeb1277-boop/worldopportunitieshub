// Run with: npx tsx --test src/lib/listing-display.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { addDays, startOfToday } from "date-fns";
import { formatDeadline, isClosed } from "./format";
import { renderMarkdown, stripSiteDisclaimer } from "./markdown";
import { openOpportunityTypes } from "./taxonomy";

test("a table typed without a header row still renders as a table", () => {
  const html = renderMarkdown("Intro\n\n| **Organization** | UNIDO |\n| **Level** | Senior |");
  assert.equal(html.match(/<table>/g)?.length, 1);
  assert.equal(html.match(/<tr>/g)?.length, 3);
  assert.ok(!html.includes("|"));
});

test("a table that already has a header row is left alone", () => {
  const html = renderMarkdown("| Field | Value |\n|---|---|\n| Level | Senior |");
  assert.ok(html.includes("<th>Field</th>") && !html.includes("Information"));
});

test("only the site's own disclaimer line is removed", () => {
  const tail = "World Opportunities Hub is an independent information platform. We are not affiliated with X.";
  const body = `Keep\n**Disclaimer:** ${tail}\n*Disclaimer: ${tail}*\n${tail}\nCheck fees before paying.`;
  assert.equal(stripSiteDisclaimer(body), "Keep\nCheck fees before paying.");
});

test("a listing stays open through its deadline day", () => {
  assert.equal(isClosed(null), false);
  assert.equal(isClosed(startOfToday()), false);
  assert.equal(formatDeadline(startOfToday()), "Closes today");
  assert.equal(isClosed(addDays(startOfToday(), -1)), true);
});

test("categories with no open listings are hidden", () => {
  assert.deepEqual(openOpportunityTypes({ job: 2, grant: 0 }).map((t) => t.value), ["job"]);
});
