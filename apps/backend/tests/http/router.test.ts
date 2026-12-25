import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { Router } from "../../src/core/http/router.js";

describe("Router", () => {
  it("resolves a matching GET route", () => {
    const router = new Router();
    const handler = () => {};

    router.register("GET", "/products", handler);

    const result = router.resolve("GET", "/products");

    assert.equal(result.type, "matched");

    if (result.type === "matched") {
      assert.equal(result.route.handler, handler);
      assert.deepEqual(result.route.params, {});
    }
  });

  it("extracts route parameters", () => {
    const router = new Router();

    router.register(
      "GET",
      "/products/:productId",
      () => {}
    );

    const result = router.resolve("GET", "/products/123");

    assert.equal(result.type, "matched");

    if (result.type === "matched") {
      assert.deepEqual(result.route.params, {
        productId: "123"
      });
    }
  });

  it("returns not_found for an unknown path", () => {
    const router = new Router();

    const result = router.resolve("GET", "/unknown");

    assert.deepEqual(result, {
      type: "not_found"
    });
  });

  it("returns method_not_allowed for an unsupported method", () => {
    const router = new Router();

    router.register("GET", "/products", () => {});

    const result = router.resolve("POST", "/products");

    assert.deepEqual(result, {
      type: "method_not_allowed",
      allowedMethods: ["GET"]
    });
  });

  it("rejects duplicate routes", () => {
    const router = new Router();

    router.register("GET", "/products", () => {});

    assert.throws(() => {
      router.register("GET", "/products", () => {});
    });
  });

  it("does not confuse different HTTP methods", () => {
    const router = new Router();

    router.register("GET", "/products", () => {});
    router.register("POST", "/products", () => {});

    assert.equal(
      router.resolve("GET", "/products").type,
      "matched"
    );

    assert.equal(
      router.resolve("POST", "/products").type,
      "matched"
    );
  });
});