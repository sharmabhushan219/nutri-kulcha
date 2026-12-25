import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { matchRoute } from "../../src/core/http/route-matcher.js";

describe("matchRoute", () => {
  it("matches a static route", () => {
    assert.deepEqual(
      matchRoute("/api/v1/products", "/api/v1/products"),
      {}
    );
  });

  it("extracts a route parameter", () => {
    assert.deepEqual(
      matchRoute(
        "/api/v1/products/:productId",
        "/api/v1/products/123"
      ),
      { productId: "123" }
    );
  });

  it("extracts multiple parameters", () => {
    assert.deepEqual(
      matchRoute(
        "/api/v1/categories/:categoryId/products/:productId",
        "/api/v1/categories/10/products/123"
      ),
      {
        categoryId: "10",
        productId: "123"
      }
    );
  });

  it("does not match different static segments", () => {
    assert.equal(
      matchRoute("/api/v1/products", "/api/v1/orders"),
      null
    );
  });

  it("does not match different segment counts", () => {
    assert.equal(
      matchRoute("/api/v1/products", "/api/v1/products/123"),
      null
    );
  });

  it("handles trailing slashes", () => {
    assert.deepEqual(
      matchRoute("/api/v1/products/", "/api/v1/products"),
      {}
    );
  });

  it("decodes URL parameters", () => {
    assert.deepEqual(
      matchRoute("/products/:name", "/products/veg%20kulcha"),
      { name: "veg kulcha" }
    );
  });
});