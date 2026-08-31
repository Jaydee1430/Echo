import "server-only";

import type { ZodType } from "zod";
import { isAppCheckEnforced } from "@/lib/app-check-policy";
import { getAdminAppCheck, getAdminAuth } from "@/lib/firebase-admin";

type ApiErrorStatus = 400 | 401 | 403 | 413 | 415 | 429 | 500 | 503;

export class ApiSecurityError extends Error {
  constructor(
    public readonly status: ApiErrorStatus,
    public readonly publicMessage: string,
  ) {
    super(publicMessage);
    this.name = "ApiSecurityError";
  }
}

export interface VerifiedRequestIdentity {
  uid: string;
  clientIp: string | null;
}

function getBearerToken(request: Request): string {
  const authorization = request.headers.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    throw new ApiSecurityError(401, "Authentication is required.");
  }

  const token = authorization.slice("Bearer ".length).trim();
  if (!token || token.length > 8_192) {
    throw new ApiSecurityError(401, "Authentication is required.");
  }

  return token;
}

function getTrustedClientIp(request: Request): string | null {
  if (process.env.VERCEL !== "1") return null;

  // Vercel overwrites this platform header, preventing clients from spoofing it.
  const forwarded = request.headers.get("x-vercel-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || null;
}

function requiresAppCheck(): boolean {
  return isAppCheckEnforced(process.env.FIREBASE_APPCHECK_ENFORCEMENT);
}

export async function authenticateApiRequest(request: Request): Promise<VerifiedRequestIdentity> {
  const idToken = getBearerToken(request);

  let adminAuth;
  try {
    adminAuth = getAdminAuth();
  } catch {
    console.error("Firebase Admin authentication is not configured.");
    throw new ApiSecurityError(503, "Authentication service is unavailable.");
  }

  let decodedToken;
  try {
    decodedToken = await adminAuth.verifyIdToken(idToken);
  } catch {
    throw new ApiSecurityError(401, "Authentication is required.");
  }

  const appCheckToken = request.headers.get("x-firebase-appcheck")?.trim();
  if (requiresAppCheck() && !appCheckToken) {
    throw new ApiSecurityError(401, "App verification is required.");
  }

  if (appCheckToken && appCheckToken.length > 8_192) {
    throw new ApiSecurityError(401, "App verification is required.");
  }

  if (appCheckToken) {
    let adminAppCheck;
    try {
      adminAppCheck = getAdminAppCheck();
    } catch {
      console.error("Firebase Admin App Check is not configured.");
      throw new ApiSecurityError(503, "App verification service is unavailable.");
    }

    try {
      await adminAppCheck.verifyToken(appCheckToken);
    } catch {
      throw new ApiSecurityError(401, "App verification is required.");
    }
  }

  return { uid: decodedToken.uid, clientIp: getTrustedClientIp(request) };
}

export function assertJsonRequest(request: Request, maxBytes: number): void {
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  const mediaType = contentType.split(";", 1)[0].trim();
  if (mediaType !== "application/json") {
    throw new ApiSecurityError(415, "Content-Type must be application/json.");
  }

  const contentLengthHeader = request.headers.get("content-length");
  if (!contentLengthHeader) return;

  const contentLength = Number(contentLengthHeader);
  if (!Number.isSafeInteger(contentLength) || contentLength < 0) {
    throw new ApiSecurityError(400, "Invalid Content-Length header.");
  }

  if (contentLength > maxBytes) {
    throw new ApiSecurityError(413, "Request payload is too large.");
  }
}

async function readBodyWithLimit(request: Request, maxBytes: number): Promise<string> {
  if (!request.body) {
    throw new ApiSecurityError(400, "Request body is required.");
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let receivedBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      receivedBytes += value.byteLength;
      if (receivedBytes > maxBytes) {
        await reader.cancel();
        throw new ApiSecurityError(413, "Request payload is too large.");
      }

      chunks.push(value);
    }
  } catch (error) {
    if (error instanceof ApiSecurityError) throw error;
    throw new ApiSecurityError(400, "Unable to read request body.");
  }

  const bytes = new Uint8Array(receivedBytes);
  let offset = 0;
  chunks.forEach((chunk) => {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  });

  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new ApiSecurityError(400, "Request body must be valid UTF-8 JSON.");
  }
}

export async function parseJsonRequest<T>(
  request: Request,
  maxBytes: number,
  schema: ZodType<T>,
): Promise<T> {
  assertJsonRequest(request, maxBytes);
  const bodyText = await readBodyWithLimit(request, maxBytes);

  let parsed: unknown;
  try {
    parsed = JSON.parse(bodyText);
  } catch {
    throw new ApiSecurityError(400, "Request body must be valid JSON.");
  }

  const result = schema.safeParse(parsed);
  if (!result.success) {
    throw new ApiSecurityError(400, "Request payload is invalid.");
  }

  return result.data;
}
