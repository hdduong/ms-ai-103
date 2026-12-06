import assert from "node:assert/strict";
import test from "node:test";

import { regularSetCount } from "../src/setSummary.ts";

test("the welcome test count does not assume a case-study set", () => {
  assert.equal(regularSetCount([{ id: "test-1" }, { id: "test-2" }]), 2);
  assert.equal(
    regularSetCount([
      { id: "test-1" },
      { id: "test-2" },
      { id: "test-3" },
      { id: "test-4" },
      { id: "test-5" },
      { id: "test-6" },
      { id: "test-7" },
      { id: "case-studies" },
    ]),
    7,
  );
  assert.equal(regularSetCount([]), 0);
});
