export interface OgUserSummary {
  displayName: string;
  badge: string;
  bioText: string;
  skills: string[];
  linkCount: number | null;
}

/**
 * Satori(next/og ImageResponse)에서 한글을 렌더링하기 위해 Pretendard 폰트(.woff)를 로드합니다.
 * 네트워크 오류 시 빈 배열을 반환해 기본 폰트로 안전하게 폴백합니다.
 */
export async function loadOgFonts(): Promise<
  Array<{ name: string; data: ArrayBuffer; style: "normal"; weight: 400 | 700 }>
> {
  try {
    const [regularRes, boldRes] = await Promise.all([
      fetch(
        "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/packages/pretendard/dist/web/static/woff/Pretendard-Regular.woff"
      ),
      fetch(
        "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/packages/pretendard/dist/web/static/woff/Pretendard-Bold.woff"
      ),
    ]);

    const fonts: Array<{
      name: string;
      data: ArrayBuffer;
      style: "normal";
      weight: 400 | 700;
    }> = [];

    if (regularRes.ok) {
      fonts.push({
        name: "Pretendard",
        data: await regularRes.arrayBuffer(),
        style: "normal",
        weight: 400,
      });
    }
    if (boldRes.ok) {
      fonts.push({
        name: "Pretendard",
        data: await boldRes.arrayBuffer(),
        style: "normal",
        weight: 700,
      });
    }

    return fonts;
  } catch {
    return [];
  }
}

/**
 * Firestore REST API를 통해 displayName에 해당하는 공개 프로필 요약을 조회합니다.
 */
export async function fetchOgUserSummary(
  displayName: string
): Promise<OgUserSummary> {
  const fallback: OgUserSummary = {
    displayName,
    badge: "마이링크 프로필",
    bioText: "흩어진 링크를 단 하나의 디지털 명함에 담았어요.",
    skills: ["MyLink", "Portfolio", "Links"],
    linkCount: null,
  };

  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId) {
    return fallback;
  }

  try {
    const queryUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:runQuery`;
    const res = await fetch(queryUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: "users" }],
          where: {
            fieldFilter: {
              field: { fieldPath: "displayName" },
              op: "EQUAL",
              value: { stringValue: displayName },
            },
          },
          limit: 1,
        },
      }),
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      return fallback;
    }

    const rows = (await res.json()) as Array<{
      document?: {
        name?: string;
        fields?: Record<string, { stringValue?: string; arrayValue?: { values?: Array<{ mapValue?: { fields?: { name?: { stringValue?: string } } } }> } }>;
      };
    }>;

    const doc = rows?.[0]?.document;
    if (!doc?.fields) {
      return fallback;
    }

    const fields = doc.fields;
    const resolvedName = fields.displayName?.stringValue || displayName;
    const badge = fields.badge?.stringValue || fallback.badge;
    const bioText = fields.bioText?.stringValue || fallback.bioText;

    const rawSkills =
      fields.skills?.arrayValue?.values
        ?.map((v) => v.mapValue?.fields?.name?.stringValue)
        .filter((name): name is string => Boolean(name)) ?? [];

    let linkCount: number | null = null;
    if (doc.name) {
      const uid = doc.name.split("/").pop();
      if (uid) {
        const linksRes = await fetch(
          `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/users/${uid}/links?pageSize=50`,
          { next: { revalidate: 60 } }
        );
        if (linksRes.ok) {
          const linksData = (await linksRes.json()) as {
            documents?: unknown[];
          };
          linkCount = Array.isArray(linksData.documents)
            ? linksData.documents.length
            : 0;
        }
      }
    }

    return {
      displayName: resolvedName,
      badge,
      bioText,
      skills: rawSkills.length > 0 ? rawSkills.slice(0, 4) : fallback.skills,
      linkCount,
    };
  } catch {
    return fallback;
  }
}
