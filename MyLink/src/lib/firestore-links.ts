import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type FirestoreError,
  type QueryDocumentSnapshot,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { DEFAULT_LINKS, type LinkItem, type Skill } from "@/data/links";

export const ANONYMOUS_USER_ID = "anonymous";
export const getLinksCollectionPath = (userId: string) => `users/${userId}/links`;
export const LINKS_COLLECTION_PATH = getLinksCollectionPath(ANONYMOUS_USER_ID);

/**
 * 이메일 주소 앞부분(@ 이전)을 추출해 디스플레이네임을 만듭니다.
 */
export function getDisplayNameFromEmail(
  email?: string | null,
  fallback?: string | null
): string {
  const trimmedEmail = email?.trim();
  if (trimmedEmail && trimmedEmail.includes("@")) {
    const localPart = trimmedEmail.split("@")[0]?.trim();
    if (localPart) return localPart;
  }
  return fallback?.trim() || "사용자";
}

const getUserDocRef = (userId: string) => doc(db, "users", userId);

const getLinksCollectionRef = (userId: string = ANONYMOUS_USER_ID) =>
  collection(db, "users", userId, "links");

const getLinkDocRef = (linkId: string, userId: string = ANONYMOUS_USER_ID) =>
  doc(db, "users", userId, "links", linkId);

const getLinksLatestQuery = (userId: string = ANONYMOUS_USER_ID) =>
  query(getLinksCollectionRef(userId), orderBy("createdAt", "desc"));

const VALID_ICONS: ReadonlySet<LinkItem["icon"]> = new Set([
  "github",
  "blog",
  "portfolio",
  "linkedin",
  "email",
  "link",
]);

function normalizeIcon(icon: unknown): LinkItem["icon"] {
  if (typeof icon === "string" && VALID_ICONS.has(icon as LinkItem["icon"])) {
    return icon as LinkItem["icon"];
  }
  return "link";
}

function getCreatedAtMillis(value: unknown, hasPendingWrites: boolean): number {
  if (value instanceof Timestamp) {
    return value.toMillis();
  }
  if (
    typeof value === "object" &&
    value !== null &&
    "toMillis" in value &&
    typeof (value as { toMillis: unknown }).toMillis === "function"
  ) {
    return (value as { toMillis: () => number }).toMillis();
  }
  if (typeof value === "number") {
    return value;
  }
  // 방금 추가되어 serverTimestamp 확정 전(pending write)인 문서는 최상단에 배치
  return hasPendingWrites ? Date.now() + 100_000 : 0;
}

function getTimestampIsoString(value: unknown): string | undefined {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof (value as { toDate: unknown }).toDate === "function"
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof value === "string" && value.trim()) {
    return value;
  }
  return undefined;
}

function mapSnapshotDocsToLinks(docs: QueryDocumentSnapshot[]): LinkItem[] {
  const entries = docs.map((docSnap) => {
    const data = docSnap.data();
    const updatedAtIso = getTimestampIsoString(
      data.updated_at ?? data.updatedAt
    );
    return {
      createdAtMs: getCreatedAtMillis(
        data.createdAt,
        docSnap.metadata.hasPendingWrites
      ),
      item: {
        id: docSnap.id,
        title: typeof data.title === "string" ? data.title : "",
        subtitle: typeof data.subtitle === "string" ? data.subtitle : "",
        url: typeof data.url === "string" ? data.url : "",
        icon: normalizeIcon(data.icon),
        isCopyAction: Boolean(data.isCopyAction),
        clicks: typeof data.clicks === "number" ? data.clicks : 0,
        ...(updatedAtIso ? { updated_at: updatedAtIso } : {}),
      } satisfies LinkItem,
    };
  });

  // Firestore orderBy("createdAt", "desc") 결과를 유지하되 pending write 순서를 안정화
  entries.sort((a, b) => b.createdAtMs - a.createdAtMs);
  return entries.map((entry) => entry.item);
}

/**
 * Firestore 에러 코드를 사용자 친화적인 해요체 메시지로 변환합니다.
 */
export function formatFirestoreError(error: unknown): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as FirestoreError).code)
      : "";

  switch (code) {
    case "permission-denied":
      return "Firestore 접근 권한이 없어요. Firebase 콘솔의 Firestore 보안 규칙을 확인해 주세요.";
    case "unavailable":
      return "네트워크 연결이 원활하지 않아 Firestore에 연결할 수 없어요.";
    case "not-found":
      return "Firestore 데이터베이스를 찾을 수 없어요. Firebase 콘솔에서 Firestore를 생성했는지 확인해 주세요.";
    default:
      return "Firebase Firestore와 통신하는 중 오류가 발생했어요.";
  }
}

export interface StoredUserProfile {
  displayName?: string;
  email?: string;
  photoURL?: string;
  badge?: string;
  bioText?: string;
  skills?: Skill[];
}

/**
 * users/{user.uid} 문서가 없거나 displayName이 비어 있을 때만 이메일 앞부분으로 초기화합니다.
 * 이미 사용자가 수정한 displayName이 있으면 덮어쓰지 않고 보존합니다.
 */
export async function syncUserProfileToFirestore(params: {
  uid: string;
  email?: string | null;
  photoURL?: string | null;
}): Promise<string> {
  const userRef = getUserDocRef(params.uid);
  const existingSnap = await getDoc(userRef);
  const existingData = existingSnap.exists() ? existingSnap.data() : null;

  const existingDisplayName =
    typeof existingData?.displayName === "string"
      ? existingData.displayName.trim()
      : "";
  const displayName =
    existingDisplayName || getDisplayNameFromEmail(params.email);

  const payload: Record<string, unknown> = {
    email: params.email ?? "",
    photoURL: params.photoURL ?? "",
    updated_at: serverTimestamp(),
  };

  if (!existingDisplayName) {
    payload.displayName = displayName;
  }

  await setDoc(userRef, payload, { merge: true });
  return displayName;
}

/**
 * users/{user.uid} 문서를 실시간으로 구독해 커스텀 프로필 정보를 불러옵니다.
 */
export function subscribeUserProfile(
  userId: string,
  onData: (profile: StoredUserProfile | null) => void,
  onError?: (message: string, rawError: unknown) => void
): Unsubscribe {
  return onSnapshot(
    getUserDocRef(userId),
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(null);
        return;
      }
      const data = snapshot.data();
      onData({
        displayName:
          typeof data.displayName === "string" ? data.displayName : undefined,
        email: typeof data.email === "string" ? data.email : undefined,
        photoURL: typeof data.photoURL === "string" ? data.photoURL : undefined,
        badge: typeof data.badge === "string" ? data.badge : undefined,
        bioText: typeof data.bioText === "string" ? data.bioText : undefined,
        skills: Array.isArray(data.skills)
          ? (data.skills as Skill[])
          : undefined,
      });
    },
    (error) => {
      console.error("Firestore user profile subscription error:", error);
      onError?.(formatFirestoreError(error), error);
    }
  );
}

/**
 * users 컬렉션에서 displayName 중복 여부를 확인합니다.
 */
export async function checkDisplayNameAvailable(
  displayName: string,
  currentUserId: string
): Promise<{ available: boolean; message: string }> {
  const trimmed = displayName.trim();
  if (!trimmed) {
    return { available: false, message: "디스플레이네임을 입력해 주세요." };
  }

  const usersRef = collection(db, "users");
  const q = query(usersRef, where("displayName", "==", trimmed));
  const snapshot = await getDocs(q);

  const isTakenByOther = snapshot.docs.some(
    (docSnap) => docSnap.id !== currentUserId
  );

  if (isTakenByOther) {
    return {
      available: false,
      message: "이미 다른 사용자가 사용 중인 디스플레이네임이에요.",
    };
  }

  return {
    available: true,
    message: "사용 가능한 디스플레이네임이에요.",
  };
}

/**
 * users/{user.uid} 문서에 수정된 프로필 정보를 저장합니다.
 */
export async function saveUserProfileToFirestore(
  userId: string,
  profile: {
    displayName: string;
    badge: string;
    bioText: string;
    skills: Skill[];
  }
): Promise<void> {
  const trimmedDisplayName = profile.displayName.trim();
  const availability = await checkDisplayNameAvailable(
    trimmedDisplayName,
    userId
  );

  if (!availability.available) {
    throw new Error(availability.message);
  }

  await setDoc(
    getUserDocRef(userId),
    {
      displayName: trimmedDisplayName,
      badge: profile.badge.trim(),
      bioText: profile.bioText.trim(),
      skills: profile.skills.map((skill) => ({
        name: skill.name.trim(),
        brand: Boolean(skill.brand),
      })),
      updated_at: serverTimestamp(),
    },
    { merge: true }
  );
}

/**
 * displayName으로 users 컬렉션에서 유저를 검색합니다.
 */
export async function findUserByDisplayName(
  displayName: string
): Promise<{ uid: string; profile: StoredUserProfile } | null> {
  const trimmed = displayName.trim();
  if (!trimmed) return null;

  const usersRef = collection(db, "users");
  const q = query(usersRef, where("displayName", "==", trimmed), limit(1));
  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    return null;
  }

  const docSnap = snapshot.docs[0];
  const data = docSnap.data();

  return {
    uid: docSnap.id,
    profile: {
      displayName:
        typeof data.displayName === "string" ? data.displayName : trimmed,
      email: typeof data.email === "string" ? data.email : undefined,
      photoURL: typeof data.photoURL === "string" ? data.photoURL : undefined,
      badge: typeof data.badge === "string" ? data.badge : undefined,
      bioText: typeof data.bioText === "string" ? data.bioText : undefined,
      skills: Array.isArray(data.skills)
        ? (data.skills as Skill[])
        : undefined,
    },
  };
}

/**
 * users/anonymous/links 컬렉션에서 링크 목록을 createdAt 최신순으로 1회 조회합니다.
 */
export async function fetchLinksFromFirestore(
  userId: string = ANONYMOUS_USER_ID
): Promise<LinkItem[]> {
  const snapshot = await getDocs(getLinksLatestQuery(userId));
  return mapSnapshotDocsToLinks(snapshot.docs);
}

/**
 * users/anonymous/links 컬렉션을 createdAt 최신순으로 실시간 구독합니다.
 */
export function subscribeLinks(
  onData: (links: LinkItem[]) => void,
  onError: (message: string, rawError: unknown) => void,
  userId: string = ANONYMOUS_USER_ID
): Unsubscribe {
  return onSnapshot(
    getLinksLatestQuery(userId),
    (snapshot) => {
      onData(mapSnapshotDocsToLinks(snapshot.docs));
    },
    (error) => {
      console.error("Firestore links subscription error:", error);
      onError(formatFirestoreError(error), error);
    }
  );
}

/**
 * users/anonymous/links 컬렉션에 새 링크 문서를 추가합니다.
 */
export async function addLinkToFirestore(
  link: Omit<LinkItem, "id">,
  userId: string = ANONYMOUS_USER_ID
): Promise<string> {
  const linksRef = getLinksCollectionRef(userId);
  const docRef = await addDoc(linksRef, {
    title: link.title,
    subtitle: link.subtitle,
    url: link.url,
    icon: link.icon,
    isCopyAction: Boolean(link.isCopyAction),
    clicks: 0,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

/**
 * users/{userId}/links/{linkId} 문서의 클릭수를 1 증가시킵니다.
 */
export async function incrementLinkClickInFirestore(
  linkId: string,
  userId: string = ANONYMOUS_USER_ID
): Promise<void> {
  await updateDoc(getLinkDocRef(linkId, userId), {
    clicks: increment(1),
  });
}

/**
 * users/anonymous/links/{linkId} 문서를 수정합니다.
 */
export async function updateLinkInFirestore(
  linkId: string,
  link: Omit<LinkItem, "id">,
  userId: string = ANONYMOUS_USER_ID
): Promise<void> {
  await updateDoc(getLinkDocRef(linkId, userId), {
    title: link.title,
    subtitle: link.subtitle,
    url: link.url,
    icon: link.icon,
    isCopyAction: Boolean(link.isCopyAction),
    updated_at: serverTimestamp(),
  });
}

/**
 * users/anonymous/links/{linkId} 문서를 삭제합니다.
 */
export async function deleteLinkFromFirestore(
  linkId: string,
  userId: string = ANONYMOUS_USER_ID
): Promise<void> {
  await deleteDoc(getLinkDocRef(linkId, userId));
}

/**
 * users/anonymous/links 컬렉션을 DEFAULT_LINKS 기본값으로 초기화합니다.
 */
export async function resetLinksInFirestore(
  userId: string = ANONYMOUS_USER_ID
): Promise<void> {
  const linksRef = getLinksCollectionRef(userId);
  const existingSnapshot = await getDocs(linksRef);
  const batch = writeBatch(db);

  existingSnapshot.forEach((docSnap) => {
    batch.delete(docSnap.ref);
  });

  const baseTime = Date.now();
  DEFAULT_LINKS.forEach((link, index) => {
    const newDocRef = doc(linksRef, link.id);
    batch.set(newDocRef, {
      title: link.title,
      subtitle: link.subtitle,
      url: link.url,
      icon: link.icon,
      isCopyAction: Boolean(link.isCopyAction),
      // DEFAULT_LINKS 순서가 createdAt 내림차순으로 유지되도록 밀리초 간격 부여
      createdAt: Timestamp.fromMillis(baseTime - index * 1000),
    });
  });

  await batch.commit();
}
