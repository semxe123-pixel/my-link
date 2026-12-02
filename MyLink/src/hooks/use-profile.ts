"use client";

import { useState, useEffect, useCallback } from "react";
import { DEFAULT_PROFILE, ProfileData, LinkItem } from "@/data/links";
import {
  subscribeLinks,
  addLinkToFirestore,
  deleteLinkFromFirestore,
  resetLinksInFirestore,
  formatFirestoreError,
} from "@/lib/firestore-links";

export function useProfile() {
  const [profile, setProfile] = useState<ProfileData>(DEFAULT_PROFILE);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  // Firestore users/anonymous/links 컬렉션 실시간 구독
  useEffect(() => {
    const unsubscribe = subscribeLinks(
      (links) => {
        setProfile((prev) => ({
          ...prev,
          links,
        }));
        setSyncError(null);
        setIsLoaded(true);
      },
      (errorMessage) => {
        setSyncError(errorMessage);
        setIsLoaded(true);
      }
    );

    return () => unsubscribe();
  }, []);

  // 링크 추가 (Firestore: users/anonymous/links)
  const addLink = useCallback(
    async (newLink: Omit<LinkItem, "id">): Promise<boolean> => {
      setIsSaving(true);
      setSyncError(null);

      try {
        await addLinkToFirestore(newLink);
        return true;
      } catch (e) {
        console.error("Failed to add link to Firestore:", e);
        setSyncError(formatFirestoreError(e));
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    []
  );

  // 링크 삭제 (Firestore: users/anonymous/links/{linkId})
  const deleteLink = useCallback(async (linkId: string): Promise<boolean> => {
    setIsSaving(true);
    setSyncError(null);

    try {
      await deleteLinkFromFirestore(linkId);
      return true;
    } catch (e) {
      console.error("Failed to delete link from Firestore:", e);
      setSyncError(formatFirestoreError(e));
      return false;
    } finally {
      setIsSaving(false);
    }
  }, []);

  // 기본값 초기화 (Firestore: users/anonymous/links)
  const resetToDefault = useCallback(async (): Promise<boolean> => {
    setIsSaving(true);
    setSyncError(null);

    try {
      await resetLinksInFirestore();
      return true;
    } catch (e) {
      console.error("Failed to reset links in Firestore:", e);
      setSyncError(formatFirestoreError(e));
      return false;
    } finally {
      setIsSaving(false);
    }
  }, []);

  // 프로필 정보 업데이트
  const updateProfile = useCallback(
    async (patch: Partial<ProfileData>): Promise<boolean> => {
      setProfile((prev) => ({
        ...prev,
        ...patch,
      }));
      return true;
    },
    []
  );

  return {
    profile,
    isLoaded,
    isSaving,
    syncError,
    addLink,
    deleteLink,
    resetToDefault,
    updateProfile,
  };
}
