import { matchRoute, type RouteParams } from "./route-matcher.js";
import type { HttpContext } from "./http-context.js";

export type HttpMethod =
  | "GET"
  | "POST"
  | "PATCH"
  | "PUT"
  | "DELETE";

export type RouteHandler = (
  context: HttpContext
) => void | Promise<void>;

interface Route {
  method: HttpMethod;
  path: string;
  handler: RouteHandler;
}

export interface RouteMatch {
  handler: RouteHandler;
  params: RouteParams;
}

export type RouterResult =
  | {
      type: "matched";
      route: RouteMatch;
    }
  | {
      type: "not_found";
    }
  | {
      type: "method_not_allowed";
      allowedMethods: HttpMethod[];
    };

export class Router {
  private readonly routes: Route[] = [];

  register(
    method: HttpMethod,
    path: string,
    handler: RouteHandler
  ): void {
    const normalizedPath = normalizePath(path);

    const duplicate = this.routes.some(
      (route) =>
        route.method === method &&
        route.path === normalizedPath
    );

    if (duplicate) {
      throw new Error(
        `Route already registered: ${method} ${normalizedPath}`
      );
    }

    this.routes.push({
      method,
      path: normalizedPath,
      handler
    });
  }

  resolve(
    method: string,
    requestPath: string
  ): RouterResult {
    const normalizedMethod = method.toUpperCase();
    const normalizedRequestPath = normalizePath(requestPath);

    const pathMatches = this.routes.filter((route) =>
      matchRoute(route.path, normalizedRequestPath) !== null
    );

    if (pathMatches.length === 0) {
      return { type: "not_found" };
    }

    const matchedRoute = pathMatches.find(
      (route) => route.method === normalizedMethod
    );

    if (!matchedRoute) {
      const allowedMethods = [
        ...new Set(pathMatches.map((route) => route.method))
      ];

      return {
        type: "method_not_allowed",
        allowedMethods
      };
    }

    const params = matchRoute(
      matchedRoute.path,
      normalizedRequestPath
    );

    if (params === null) {
      return { type: "not_found" };
    }

    return {
      type: "matched",
      route: {
        handler: matchedRoute.handler,
        params
      }
    };
  }
}

function normalizePath(path: string): string {
  const normalized = path.replace(/\/+$/, "") || "/";

  if (!normalized.startsWith("/") || normalized.includes("?")) {
    throw new Error(`Invalid route path: ${path}`);
  }

  return normalized;
}