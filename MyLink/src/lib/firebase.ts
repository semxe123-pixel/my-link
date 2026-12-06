import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAnalytics, isSupported, type Analytics } from "firebase/analytics";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getAuth, type Auth } from "firebase/auth";
import { getStorage, type FirebaseStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

const hasValidConfig = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

// Next.js SSR / 빌드 타임 prerender 시 환경 변수 미주입으로 인한 auth/invalid-api-key 방지
const app: FirebaseApp | null =
  getApps().length > 0
    ? getApp()
    : hasValidConfig
      ? initializeApp(firebaseConfig)
      : null;

const db: Firestore = (app ? getFirestore(app) : null) as Firestore;
const auth: Auth = (app ? getAuth(app) : null) as Auth;
const storage: FirebaseStorage = (app ? getStorage(app) : null) as FirebaseStorage;

let analyticsPromise: Promise<Analytics | null> | null = null;

/**
 * 브라우저 환경 및 Analytics 지원 여부를 확인한 뒤 안전하게 Analytics 인스턴스를 반환합니다.
 */
export function getFirebaseAnalytics(): Promise<Analytics | null> {
  if (typeof window === "undefined" || !app) {
    return Promise.resolve(null);
  }

  if (!analyticsPromise) {
    analyticsPromise = isSupported()
      .then((supported) => (supported ? getAnalytics(app) : null))
      .catch(() => null);
  }

  return analyticsPromise;
}

export { app, db, auth, storage };
