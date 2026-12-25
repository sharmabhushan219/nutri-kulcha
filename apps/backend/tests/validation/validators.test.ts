import assert from "node:assert/strict";
import test from "node:test";

import {
  validatePositiveInteger,
  validateRequiredString
} from "../../src/core/validation/validators.js";

test("validateRequiredString", async (t) => {
  await t.test("accepts a valid string", () => {
    assert.deepEqual(
      validateRequiredString("Test Customer", "name"),
      []
    );
  });

  await t.test("rejects an empty string", () => {
    assert.equal(
      validateRequiredString("", "name").length,
      1
    );
  });

  await t.test("rejects whitespace-only strings", () => {
    assert.equal(
      validateRequiredString("   ", "name").length,
      1
    );
  });

  await t.test("rejects non-string values", () => {
    assert.deepEqual(
      validateRequiredString(123, "name"),
      [{ field: "name", message: "Must be a string" }]
    );
  });

  await t.test("enforces maximum length", () => {
    assert.equal(
      validateRequiredString("abcdef", "name", 1, 5).length,
      1
    );
  });
});

test("validatePositiveInteger", async (t) => {
  await t.test("accepts a positive integer", () => {
    assert.deepEqual(
      validatePositiveInteger(2, "quantity"),
      []
    );
  });

  await t.test("rejects zero", () => {
    assert.equal(
      validatePositiveInteger(0, "quantity").length,
      1
    );
  });

  await t.test("rejects negative numbers", () => {
    assert.equal(
      validatePositiveInteger(-2, "quantity").length,
      1
    );
  });

  await t.test("rejects decimal numbers", () => {
    assert.equal(
      validatePositiveInteger(2.5, "quantity").length,
      1
    );
  });

  await t.test("rejects strings containing numbers", () => {
    assert.equal(
      validatePositiveInteger("2", "quantity").length,
      1
    );
  });
});