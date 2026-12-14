import assert from "node:assert/strict";
import { test } from "node:test";
import { analyticsAllowedWithoutChoice as allowed } from "./consent";

test("Europe, its territories and unknown places must be asked first", () => {
  for (const zone of [
    "Europe/Berlin", "Europe/London", "Europe/Zurich", "Atlantic/Canary", "Asia/Nicosia",
    "Indian/Reunion", "America/Martinique", "Africa/Ceuta", "UTC", "Etc/GMT", "GB", "", undefined,
  ]) {
    assert.equal(allowed(zone, false), false, String(zone));
  }
});

test("other places are counted unless the browser sends an opt-out signal", () => {
  for (const zone of ["Asia/Karachi", "America/New_York", "Africa/Lagos", "Australia/Sydney"]) {
    assert.equal(allowed(zone, false), true, zone);
    assert.equal(allowed(zone, true), false, zone);
  }
});
