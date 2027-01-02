import assert from "node:assert/strict";
import { request as httpRequest } from "node:http";
import test from "node:test";
import type { AddressInfo } from "node:net";
import { Buffer } from "node:buffer";

import { createAppServer } from "../../src/core/http/server.js";

test("HTTP server handles requests correctly", async () => {
  const server = createAppServer();

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  try {
    const address = server.address() as AddressInfo;
    const baseUrl = `http://127.0.0.1:${address.port}`;

    const healthResponse = await fetch(`${baseUrl}/health`);
    assert.equal(healthResponse.status, 200);
    assert.deepEqual(await healthResponse.json(), {
      status: "ok",
      service: "nutri-kulcha-api"
    });

    const productsResponse = await fetch(
      `${baseUrl}/api/v1/products`
    );
    assert.equal(productsResponse.status, 200);

    const productResponse = await fetch(
      `${baseUrl}/api/v1/products/123`
    );
    assert.equal(productResponse.status, 200);
    assert.deepEqual(await productResponse.json(), {
      message: "Product details endpoint",
      productId: "123"
    });

    const missingResponse = await fetch(`${baseUrl}/unknown`);
    assert.equal(missingResponse.status, 404);

    const methodResponse = await fetch(`${baseUrl}/health`, {
      method: "POST"
    });
    assert.equal(methodResponse.status, 405);
    assert.equal(methodResponse.headers.get("allow"), "GET");
    const oversizedRequest = httpRequest({
      hostname: "127.0.0.1",
      port: address.port,
      path: "/api/v1/test-body",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Transfer-Encoding": "chunked"
      }
    });
    let responseStatusCode: number | undefined;
    let responseConnection: string | undefined;
    let responseReceived = false;

    const chunk = Buffer.alloc(64 * 1024, "a");
    let chunksSent = 0;
    const maxChunks = 32;
    const responsePromise = new Promise<void>((resolve, reject) => {
      oversizedRequest.once("response", (response) => {
        responseReceived = true;
        responseStatusCode = response.statusCode;
        responseConnection = response.headers["connection"];

        response.resume();
        response.once("end", resolve);
      })
      oversizedRequest.once("error", reject);
    });
    const responseStartedPromise = new Promise<void>((resolve) => {
      oversizedRequest.once("response", () => {
        resolve();
      });
    });
    while (
      chunksSent < maxChunks && !responseReceived
    ) {
      let canContinue = oversizedRequest.write(chunk);
      chunksSent++;
      if (!canContinue) {
        const drainPromise = new Promise<void>((resolve) => {
          oversizedRequest.once("drain", resolve);
        });
        await Promise.race([
          drainPromise,
          responseStartedPromise
        ]);
      }
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 10);
      });
    };
    if (!responseReceived) {
      oversizedRequest.end();
    }
    await responsePromise;

  } finally {
    server.closeAllConnections();

    await new Promise<void>((resolve, reject) => {
      server.close((error) => {
        if (error) reject(error);
        else resolve();
      });
    });
  }
});