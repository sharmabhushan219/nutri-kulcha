import { randomUUID } from "node:crypto";
import {
  readJsonBody
} from "./body-parser.js";
import type {
  IncomingMessage,
  ServerResponse
} from "node:http";

import type { RouteParams } from "./route-matcher.js";

export class HttpContext {
  readonly requestId: string;
  readonly method: string;
  readonly path: string;
  readonly query: URLSearchParams;
  readonly params: RouteParams;
  readonly headers: IncomingMessage["headers"];

  private readonly response: ServerResponse;
  private readonly request: IncomingMessage;
  private jsonBodyPromise?: Promise<unknown>;

  async jsonBody<T = unknown>(): Promise<T> {
    this.jsonBodyPromise ??= readJsonBody(this.request);

    return await this.jsonBodyPromise as T;
  };
 

  constructor(
    request: IncomingMessage,
    response: ServerResponse,
    params: RouteParams = {}
  ) {
    const url = new URL(
      request.url ?? "/",
      "http://localhost"
    );

    this.requestId = randomUUID();
    this.method = request.method ?? "GET";
    this.path = url.pathname;
    this.query = url.searchParams;
    this.params = params;
    this.headers = request.headers;
    this.request = request;

    this.response = response;
  }

  json(data: unknown, statusCode = 200): void {
    this.ensureResponseNotSent();

    this.response.statusCode = statusCode;

    this.response.setHeader(
      "Content-Type",
      "application/json; charset=utf-8"
    );

    this.response.end(JSON.stringify(data) ?? "null");
  }

  text(data: string, statusCode = 200): void {
    this.ensureResponseNotSent();

    this.response.statusCode = statusCode;

    this.response.setHeader(
      "Content-Type",
      "text/plain; charset=utf-8"
    );

    this.response.end(data);
  }

  noContent(): void {
    this.ensureResponseNotSent();

    this.response.statusCode = 204;
    this.response.end();
  }

  private ensureResponseNotSent(): void {
    if (this.response.headersSent || this.response.writableEnded) {
      throw new Error(
        "An HTTP response has already been sent"
      );
    }
  }
}