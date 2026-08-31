"use client";

import { getToken } from "firebase/app-check";
import { appCheck, auth } from "@/lib/firebase";

async function getOptionalAppCheckToken(): Promise<string | null> {
  if (!appCheck) return null;

  try {
    return (await getToken(appCheck, false)).token;
  } catch {
    // App Check is an optional hardening layer, so a provider outage must not block signed-in users.
    console.warn("App verification is unavailable; continuing with authenticated access.");
    return null;
  }
}

export async function authenticatedJsonFetch(
  input: string,
  body: unknown,
  init: Omit<RequestInit, "body" | "headers" | "method"> = {},
): Promise<Response> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error("You must be signed in to use this feature.");
  }

  const idTokenPromise = user.getIdToken();
  const appCheckTokenPromise = getOptionalAppCheckToken();
  const [idToken, appCheckToken] = await Promise.all([idTokenPromise, appCheckTokenPromise]);

  const headers = new Headers({
    Authorization: `Bearer ${idToken}`,
    "Content-Type": "application/json",
  });

  if (appCheckToken) {
    headers.set("X-Firebase-AppCheck", appCheckToken);
  }

  return fetch(input, {
    ...init,
    method: "POST",
    headers,
    body: JSON.stringify(body),
    cache: "no-store",
    credentials: "same-origin",
  });
}
