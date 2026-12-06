"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import type { User } from "firebase/auth";
import { DEFAULT_PROFILE, ProfileData, LinkItem, Skill } from "@/data/links";
import {
  subscribeLinks,
  subscribeUserProfile,
  fetchLinksFromFirestore,
  addLinkToFirestore,
  updateLinkInFirestore,
  deleteLinkFromFirestore,
  resetLinksInFirestore,
  syncUserProfileToFirestore,
  saveUserProfileToFirestore,
  checkDisplayNameAvailable,
  getDisplayNameFromEmail,
  formatFirestoreError,
  type StoredUserProfile,
} from "@/lib/firestore-links";

export function useProfile(user: User | null) {
  const userId = user?.uid ?? null;
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [storedProfile, setStoredProfile] = useState<StoredUserProfile | null>(
    null
  );
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [updatingLinkId, setUpdatingLinkId] = useState<string | null>(null);
  const [deletingLinkId, setDeletingLinkId] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  // 로그인한 유저(user.uid)의 프로필 및 링크 컬렉션 실시간 구독
  useEffect(() => {
    if (!userId) {
      setLinks([]);
      setStoredProfile(null);
      setSyncError(null);
      setIsLoaded(true);
      return;
    }

    setIsLoaded(false);
    syncUserProfileToFirestore({
      uid: userId,
      email: user?.email,
      photoURL: user?.photoURL,
    }).catch(() => {});

    const unsubscribeUserProfile = subscribeUserProfile(
      userId,
      (nextStoredProfile) => {
        setStoredProfile(nextStoredProfile);
      }
    );

    const unsubscribeLinks = subscribeLinks(
      (nextLinks) => {
        setLinks(nextLinks);
        setSyncError(null);
        setIsLoaded(true);
      },
      (errorMessage) => {
        setSyncError(errorMessage);
        setIsLoaded(true);
      },
      userId
    );

    return () => {
      unsubscribeUserProfile();
      unsubscribeLinks();
    };
  }, [userId, user?.email, user?.photoURL]);

  const currentDisplayName = useMemo(() => {
    if (!user) return "";
    const storedName = storedProfile?.displayName?.trim();
    if (storedName) return storedName;
    return getDisplayNameFromEmail(user.email, user.displayName);
  }, [user, storedProfile?.displayName]);

  // 로그인한 유저 정보를 반영한 프로필 객체 구성
  const profile: ProfileData = useMemo(() => {
    const email = user?.email?.trim();
    const avatarText = currentDisplayName
      ? currentDisplayName.charAt(0).toUpperCase()
      : DEFAULT_PROFILE.avatarText;

    return {
      ...DEFAULT_PROFILE,
      avatarText,
      avatarUrl: user?.photoURL ?? undefined,
      badge: storedProfile?.badge?.trim() || email || DEFAULT_PROFILE.badge,
      greetingTitle: currentDisplayName
        ? `안녕하세요,\n${currentDisplayName}님이에요`
        : DEFAULT_PROFILE.greetingTitle,
      bioText: storedProfile?.bioText?.trim() || DEFAULT_PROFILE.bioText,
      contactEmail: email || DEFAULT_PROFILE.contactEmail,
      skills:
        storedProfile?.skills && storedProfile.skills.length > 0
          ? storedProfile.skills
          : DEFAULT_PROFILE.skills,
      links,
    };
  }, [user, currentDisplayName, storedProfile, links]);

  // 디스플레이네임 중복 확인
  const checkDisplayName = useCallback(
    async (
      displayName: string
    ): Promise<{ available: boolean; message: string }> => {
      if (!userId) {
        return { available: false, message: "로그인 후 확인할 수 있어요." };
      }
      try {
        return await checkDisplayNameAvailable(displayName, userId);
      } catch (e) {
        console.error("Failed to check displayName:", e);
        return {
          available: false,
          message: formatFirestoreError(e),
        };
      }
    },
    [userId]
  );

  // 프로필 정보 저장 (Firestore: users/{user.uid})
  const saveProfile = useCallback(
    async (input: {
      displayName: string;
      badge: string;
      bioText: string;
      skills: Skill[];
    }): Promise<{ ok: boolean; error?: string }> => {
      if (!userId) {
        return { ok: false, error: "로그인 후 프로필을 수정할 수 있어요." };
      }

      setIsSavingProfile(true);
      setSyncError(null);

      try {
        await saveUserProfileToFirestore(userId, input);
        return { ok: true };
      } catch (e) {
        console.error("Failed to save profile to Firestore:", e);
        const message =
          e instanceof Error && !("code" in e)
            ? e.message
            : formatFirestoreError(e);
        return { ok: false, error: message };
      } finally {
        setIsSavingProfile(false);
      }
    },
    [userId]
  );

  // 수동 새로고침 (createdAt 최신순 재조회)
  const refreshLinks = useCallback(async (): Promise<boolean> => {
    if (!userId) return false;

    setIsRefreshing(true);
    try {
      const nextLinks = await fetchLinksFromFirestore(userId);
      setLinks(nextLinks);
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
  }, [userId]);

  // 링크 추가 (Firestore: users/{user.uid}/links)
  const addLink = useCallback(
    async (newLink: Omit<LinkItem, "id">): Promise<boolean> => {
      if (!userId) {
        setSyncError("로그인 후 링크를 추가할 수 있어요.");
        return false;
      }

      setIsSaving(true);
      setSyncError(null);

      try {
        await addLinkToFirestore(newLink, userId);
        return true;
      } catch (e) {
        console.error("Failed to add link to Firestore:", e);
        setSyncError(formatFirestoreError(e));
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [userId]
  );

  // 링크 수정 (Firestore: users/{user.uid}/links/{linkId})
  const updateLink = useCallback(
    async (linkId: string, updatedLink: Omit<LinkItem, "id">): Promise<boolean> => {
      if (!userId) {
        setSyncError("로그인 후 링크를 수정할 수 있어요.");
        return false;
      }

      setIsSaving(true);
      setUpdatingLinkId(linkId);
      setSyncError(null);

      try {
        await updateLinkInFirestore(linkId, updatedLink, userId);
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
    [userId]
  );

  // 링크 삭제 (Firestore: users/{user.uid}/links/{linkId})
  const deleteLink = useCallback(
    async (linkId: string): Promise<boolean> => {
      if (!userId) {
        setSyncError("로그인 후 링크를 삭제할 수 있어요.");
        return false;
      }

      setIsSaving(true);
      setDeletingLinkId(linkId);
      setSyncError(null);

      try {
        await deleteLinkFromFirestore(linkId, userId);
        return true;
      } catch (e) {
        console.error("Failed to delete link from Firestore:", e);
        setSyncError(formatFirestoreError(e));
        return false;
      } finally {
        setDeletingLinkId(null);
        setIsSaving(false);
      }
    },
    [userId]
  );

  // 기본값 초기화 (Firestore: users/{user.uid}/links)
  const resetToDefault = useCallback(async (): Promise<boolean> => {
    if (!userId) {
      setSyncError("로그인 후 초기화할 수 있어요.");
      return false;
    }

    setIsSaving(true);
    setSyncError(null);

    try {
      await resetLinksInFirestore(userId);
      return true;
    } catch (e) {
      console.error("Failed to reset links in Firestore:", e);
      setSyncError(formatFirestoreError(e));
      return false;
    } finally {
      setIsSaving(false);
    }
  }, [userId]);

  return {
    profile,
    displayName: currentDisplayName,
    isLoaded,
    isSaving,
    isSavingProfile,
    isRefreshing,
    updatingLinkId,
    deletingLinkId,
    syncError,
    refreshLinks,
    checkDisplayName,
    saveProfile,
    addLink,
    updateLink,
    deleteLink,
    resetToDefault,
  };
}
