import type {
  IncomingMessage,
  ServerResponse
} from "node:http";
import type { Router } from "./router.js";
import { HttpContext } from "./http-context.js";
import {
  RequestBodyError
} from "./body-parser.js";

export function createRequestHandler(router: Router) {
  return async function handleRequest(
    request: IncomingMessage,
    response: ServerResponse
  ): Promise<void> {
    try {
      const method = request.method ?? "GET";

      const url = new URL(
        request.url ?? "/",
        "http://localhost"
      );

      const result = router.resolve(
        method,
        url.pathname
      );

      if (result.type === "not_found") {
        const context = new HttpContext(request, response);

        context.json({
          error: "NOT_FOUND",
          message: "Route not found"
        }, 404);

        return;
      }

      if (result.type === "method_not_allowed") {
        const context = new HttpContext(request, response);

        response.setHeader(
          "Allow",
          result.allowedMethods.join(", ")
        );

        context.json({
          error: "METHOD_NOT_ALLOWED",
          message: "HTTP method not allowed"
        }, 405);
        

        return;
      }

      const context = new HttpContext(
        request,
        response,
        result.route.params
      );

      await result.route.handler(context);

      if (!response.writableEnded) {
        context.json({
          error: "INTERNAL_SERVER_ERROR",
          message: "Handler did not send a response"
        }, 500);
      }
    } catch (error) {
      console.error("Request handling failed:", error);
      if (
          error instanceof RequestBodyError &&
          !response.headersSent &&
          !response.writableEnded
      ) {
          if (error.statusCode === 413) {
            response.shouldKeepAlive = false;
          }
          response.statusCode = error.statusCode;

          response.setHeader(
              "Content-Type",
              "application/json; charset=utf-8"
          );

          response.end(JSON.stringify({
              error: error.errorCode,
              message: error.message
          }));

          return;
      }

      if (!response.headersSent && !response.writableEnded) {
        response.statusCode = 500;
        response.setHeader(
          "Content-Type",
          "application/json; charset=utf-8"
        );

        response.end(JSON.stringify({
          error: "INTERNAL_SERVER_ERROR",
          message: "An unexpected error occurred"
        }));
      } else if (!response.writableEnded) {
        response.destroy();
      }
    }
  };
}