"use client";

import { useState, useEffect, useCallback } from "react";
import { DEFAULT_PROFILE, ProfileData, LinkItem } from "@/data/links";
import {
  subscribeLinks,
  fetchLinksFromFirestore,
  addLinkToFirestore,
  updateLinkInFirestore,
  deleteLinkFromFirestore,
  resetLinksInFirestore,
  formatFirestoreError,
} from "@/lib/firestore-links";

const INITIAL_PROFILE_STATE: ProfileData = {
  ...DEFAULT_PROFILE,
  links: [],
};

export function useProfile() {
  const [profile, setProfile] = useState<ProfileData>(INITIAL_PROFILE_STATE);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [updatingLinkId, setUpdatingLinkId] = useState<string | null>(null);
  const [deletingLinkId, setDeletingLinkId] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  // 페이지 로드 시 Firestore(users/anonymous/links, createdAt 최신순) 실시간 구독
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

  // 수동 새로고침 (createdAt 최신순 재조회)
  const refreshLinks = useCallback(async (): Promise<boolean> => {
    setIsRefreshing(true);
    try {
      const links = await fetchLinksFromFirestore();
      setProfile((prev) => ({
        ...prev,
        links,
      }));
      setSyncError(null);
      return true;
    } catch (e) {
      console.error("Failed to fetch links from Firestore:", e);
      setSyncError(formatFirestoreError(e));
      return false;
    } finally {
      setIsLoaded(true);
      setIsRefreshing(false);
    }
  }, []);

  // 링크 추가 (Firestore: users/anonymous/links)
  // 저장 완료 시 onSnapshot 실시간 리스너가 createdAt 최신순으로 목록을 즉시 갱신합니다.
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

  // 링크 수정 (Firestore: users/anonymous/links/{linkId})
  const updateLink = useCallback(
    async (linkId: string, updatedLink: Omit<LinkItem, "id">): Promise<boolean> => {
      setIsSaving(true);
      setUpdatingLinkId(linkId);
      setSyncError(null);

      try {
        await updateLinkInFirestore(linkId, updatedLink);
        return true;
      } catch (e) {
        console.error("Failed to update link in Firestore:", e);
        setSyncError(formatFirestoreError(e));
        return false;
      } finally {
        setUpdatingLinkId(null);
        setIsSaving(false);
      }
    },
    []
  );

  // 링크 삭제 (Firestore: users/anonymous/links/{linkId})
  const deleteLink = useCallback(async (linkId: string): Promise<boolean> => {
    setIsSaving(true);
    setDeletingLinkId(linkId);
    setSyncError(null);

    try {
      await deleteLinkFromFirestore(linkId);
      return true;
    } catch (e) {
      console.error("Failed to delete link from Firestore:", e);
      setSyncError(formatFirestoreError(e));
      return false;
    } finally {
      setDeletingLinkId(null);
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
    isRefreshing,
    updatingLinkId,
    deletingLinkId,
    syncError,
    refreshLinks,
    addLink,
    updateLink,
    deleteLink,
    resetToDefault,
    updateProfile,
  };
}
