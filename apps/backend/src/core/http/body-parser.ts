import type { IncomingMessage } from "node:http";

export class RequestBodyError extends Error {
  constructor(
    message: string,
    readonly statusCode: 400 | 413 | 415,
    readonly errorCode: string
  ) {
    super(message);
    this.name = "RequestBodyError";
  }
}

const DEFAULT_MAX_BODY_SIZE = 1024 * 1024; // 1 MB

export async function readJsonBody(
  request: IncomingMessage,
  maxBytes = DEFAULT_MAX_BODY_SIZE
): Promise<unknown> {
  const contentType = request.headers["content-type"];

  if (
    !contentType ||
    !/^application\/(?:json|[a-z0-9!#$&^_.+-]+\+json)(?:\s*;|$)/i.test(
      contentType
    )
  ) {
    request.resume();

    throw new RequestBodyError(
      "Content-Type must be application/json",
      415,
      "UNSUPPORTED_MEDIA_TYPE"
    );
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  let tooLarge = false;

  for await (const chunk of  request.iterator({ destroyOnReturn: false })) {
    const buffer = Buffer.isBuffer(chunk)
      ? chunk
      : Buffer.from(chunk);

    totalBytes += buffer.length;

    if (totalBytes > maxBytes) {
      tooLarge = true;
      break;
    }

    chunks.push(buffer);
  }

  if (tooLarge) {
    throw new RequestBodyError(
      "Request body is too large",
      413,
      "PAYLOAD_TOO_LARGE"
    );
  }

  if (totalBytes === 0) {
    throw new RequestBodyError(
      "Request body cannot be empty",
      400,
      "EMPTY_BODY"
    );
  }

  try {
    const rawBody = Buffer.concat(chunks).toString("utf8");
    return JSON.parse(rawBody) as unknown;
  } catch {
    throw new RequestBodyError(
      "Request body contains invalid JSON",
      400,
      "INVALID_JSON"
    );
  }
}