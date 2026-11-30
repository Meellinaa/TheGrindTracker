import { test } from "node:test";
import assert from "node:assert/strict";
import { shouldCelebrateOffer } from "./offer-celebration";

test("one offer is enough for an occasional celebration", () => {
  assert.equal(shouldCelebrateOffer(true, false, 0, 1_800_000), true);
  assert.equal(shouldCelebrateOffer(true, false, 0, 1_799_999), false);
});
test("no offer means no celebration", () => {
  assert.equal(shouldCelebrateOffer(false, false, 0, 1_800_000), false);
});
test("a new offer celebrates without repeating for quick status toggles", () => {
  assert.equal(shouldCelebrateOffer(true, true, 100_000, 110_000), true);
  assert.equal(shouldCelebrateOffer(true, true, 100_000, 109_999), false);
});