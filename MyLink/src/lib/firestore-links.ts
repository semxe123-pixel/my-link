import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  writeBatch,
  type FirestoreError,
  type QueryDocumentSnapshot,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { DEFAULT_LINKS, type LinkItem } from "@/data/links";

export const ANONYMOUS_USER_ID = "anonymous";
export const LINKS_COLLECTION_PATH = `users/${ANONYMOUS_USER_ID}/links`;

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

function mapSnapshotDocsToLinks(docs: QueryDocumentSnapshot[]): LinkItem[] {
  const entries = docs.map((docSnap) => {
    const data = docSnap.data();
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
    createdAt: serverTimestamp(),
  });
  return docRef.id;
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
    updatedAt: serverTimestamp(),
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
