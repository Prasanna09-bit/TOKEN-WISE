import test from "node:test";
import assert from "node:assert/strict";
import { calculateAverage } from "./sample_code.mjs";

test("calculateAverage handles non-empty lists", () => {
  assert.equal(calculateAverage([2, 4, 6]), 4);
});

test("calculateAverage handles empty list without NaN", () => {
  assert.equal(calculateAverage([]), 0);
});
