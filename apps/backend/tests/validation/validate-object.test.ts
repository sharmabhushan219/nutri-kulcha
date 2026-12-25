import assert from "node:assert/strict";
import test from "node:test";

import { validateObject } from "../../src/core/validation/validate-object.js";
import {
  validatePositiveInteger,
  validateRequiredString
} from "../../src/core/validation/validators.js";

interface CreateOrderInput {
  customerName: string;
  quantity: number;
}

function validateCreateOrder(
  input: Record<string, unknown>
) {
  return [
    ...validateRequiredString(
      input.customerName,
      "customerName",
      2,
      100
    ),
    ...validatePositiveInteger(
      input.quantity,
      "quantity"
    )
  ];
}

function transformCreateOrder(
  input: Record<string, unknown>
): CreateOrderInput {
  return {
    customerName: (input.customerName as string).trim(),
    quantity: input.quantity as number
  };
}

test("validateObject", async (t) => {
  await t.test("accepts a valid object", () => {
    const result = validateObject(
      {
        customerName: "Test Customer",
        quantity: 2
      },
      ["customerName", "quantity"],
      validateCreateOrder,
      transformCreateOrder
    );

    assert.deepEqual(result, {
      success: true,
      data: {
        customerName: "Test Customer",
        quantity: 2
      }
    });
  });

  await t.test("returns validation issues for invalid fields", () => {
    const result = validateObject(
      {
        customerName: "",
        quantity: -2
      },
      ["customerName", "quantity"],
      validateCreateOrder,
      transformCreateOrder
    );

    assert.equal(result.success, false);

    if (!result.success) {
      assert.equal(result.issues.length, 2);
    }
  });

  await t.test("rejects null", () => {
    const result = validateObject(
      null,
      ["customerName", "quantity"],
      validateCreateOrder,
      transformCreateOrder
    );

    assert.equal(result.success, false);
  });

  await t.test("rejects arrays", () => {
    const result = validateObject(
      [],
      ["customerName", "quantity"],
      validateCreateOrder,
      transformCreateOrder
    );

    assert.equal(result.success, false);
  });

  await t.test("rejects primitive values", () => {
    const result = validateObject(
      "invalid",
      ["customerName", "quantity"],
      validateCreateOrder,
      transformCreateOrder
    );

    assert.equal(result.success, false);
  });
  await t.test("rejects unexpected properties", () => {
  const result = validateObject(
    {
      customerName: "Test Customer",
      quantity: 2,
      isAdmin: true
    },
    ["customerName", "quantity"],
    validateCreateOrder,
    transformCreateOrder
  );

  assert.equal(result.success, false);

  if (!result.success) {
    assert.deepEqual(result.issues, [
      {
        field: "isAdmin",
        message: "Unexpected field"
      }
    ]);
  }
});
});