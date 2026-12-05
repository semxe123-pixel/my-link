"use client";

import { useState, useEffect, useCallback } from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type AuthError,
  type User,
} from "firebase/auth";
import { auth } from "@/lib/firebase";

function formatAuthError(error: unknown): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as AuthError).code)
      : "";

  switch (code) {
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Google 로그인 창이 닫혔어요. 다시 시도해 주세요.";
    case "auth/popup-blocked":
      return "브라우저에서 로그인 팝업이 차단되었어요. 팝업 차단을 해제해 주세요.";
    case "auth/unauthorized-domain":
      return "현재 도메인이 Firebase Authentication에 등록되지 않았어요. Firebase 콘솔의 승인된 도메인을 확인해 주세요.";
    case "auth/operation-not-allowed":
      return "Firebase 콘솔에서 Google 로그인 제공업체가 활성화되어 있지 않아요.";
    case "auth/network-request-failed":
      return "네트워크 연결을 확인한 뒤 다시 시도해 주세요.";
    default:
      return "Google 로그인 처리 중 오류가 발생했어요.";
  }
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser);
        setIsAuthLoading(false);
      },
      (error) => {
        console.error("Firebase Auth state error:", error);
        setAuthError(formatAuthError(error));
        setIsAuthLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    setIsAuthenticating(true);
    setAuthError(null);

    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const credential = await signInWithPopup(auth, provider);
      return credential.user;
    } catch (error) {
      console.error("Google sign-in error:", error);
      setAuthError(formatAuthError(error));
      return null;
    } finally {
      setIsAuthenticating(false);
    }
  }, []);

  const signOutUser = useCallback(async (): Promise<boolean> => {
    setIsAuthenticating(true);
    setAuthError(null);

    try {
      await signOut(auth);
      return true;
    } catch (error) {
      console.error("Sign-out error:", error);
      setAuthError(formatAuthError(error));
      return false;
    } finally {
      setIsAuthenticating(false);
    }
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  return {
    user,
    isAuthLoading,
    isAuthenticating,
    authError,
    signInWithGoogle,
    signOutUser,
    clearAuthError,
  };
}
