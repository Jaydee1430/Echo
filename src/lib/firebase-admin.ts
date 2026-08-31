import "server-only";

import {
  applicationDefault,
  cert,
  getApp,
  getApps,
  initializeApp,
  type App,
  type ServiceAccount,
} from "firebase-admin/app";
import { getAppCheck } from "firebase-admin/app-check";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

interface ServiceAccountJson {
  project_id: string;
  client_email: string;
  private_key: string;
}

function parseServiceAccount(rawCredentials: string): ServiceAccount {
  const parsed = JSON.parse(rawCredentials) as Partial<ServiceAccountJson>;

  if (!parsed.project_id || !parsed.client_email || !parsed.private_key) {
    throw new Error("FIREBASE_ADMIN_CREDENTIALS is missing required service account fields.");
  }

  return {
    projectId: parsed.project_id,
    clientEmail: parsed.client_email,
    privateKey: parsed.private_key.replace(/\\n/g, "\n"),
  };
}

function initializeFirebaseAdmin(): App {
  const rawCredentials = process.env.FIREBASE_ADMIN_CREDENTIALS;
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

  if (rawCredentials) {
    return initializeApp({
      credential: cert(parseServiceAccount(rawCredentials)),
      projectId,
    });
  }

  // ADC keeps local emulators and Google-hosted runtimes usable without copying secrets.
  // Vercel production must provide FIREBASE_ADMIN_CREDENTIALS.
  if (process.env.VERCEL === "1") {
    throw new Error("FIREBASE_ADMIN_CREDENTIALS is required on Vercel.");
  }

  return initializeApp({ credential: applicationDefault(), projectId });
}

export function getFirebaseAdminApp(): App {
  return getApps().length > 0 ? getApp() : initializeFirebaseAdmin();
}

export function getAdminAuth() {
  return getAuth(getFirebaseAdminApp());
}

export function getAdminAppCheck() {
  return getAppCheck(getFirebaseAdminApp());
}

export function getAdminFirestore() {
  return getFirestore(getFirebaseAdminApp());
}
