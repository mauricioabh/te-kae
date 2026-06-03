import {
  normalizeChallenge,
  normalizeChallengeList,
} from "./normalizeChallenge";
import type { Challenge } from "./types";

const GRAPHQL_URL =
  process.env.TAIKAI_GRAPHQL_URL ?? "https://api.taikai.network/api/graphql";

const ACTIVE_CHALLENGES_QUERY = `
  query ActiveChallenges($page: Int!, $perPage: Int!) {
    challenges(page: $page, perPage: $perPage, where: { isClosed: { equals: false } }) {
      id
      name
      slug
      shortDescription
      isClosed
      participantsCount
      projectsCount
      prize
      prizeCurrency {
        name
      }
      coverImageFile {
        url
      }
      cardImageFile {
        url
      }
      logoImageFile {
        url
      }
      organization {
        name
        slug
        coverImageFile {
          url
        }
        city
        country
      }
      tags {
        title
      }
      currentStep {
        name
        startDate
      }
      steps {
        name
        startDate
      }
    }
  }
`;

interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{ message: string }>;
}

async function graphqlRequest<T>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  const res = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    next: { revalidate: 300 },
  });

  if (!res.ok) {
    throw new Error(`TAIKAI GraphQL HTTP ${res.status}`);
  }

  const json = (await res.json()) as GraphQLResponse<T>;
  if (json.errors?.length) {
    throw new Error(json.errors.map((e) => e.message).join("; "));
  }
  if (!json.data) {
    throw new Error("TAIKAI GraphQL returned no data");
  }

  return json.data;
}

export async function fetchActiveHackathons(): Promise<Challenge[]> {
  const perPage = 100;
  const all: Challenge[] = [];
  let page = 0;

  for (;;) {
    const data = await graphqlRequest<{ challenges: unknown[] }>(
      ACTIVE_CHALLENGES_QUERY,
      { page, perPage },
    );
    const batch = normalizeChallengeList(data.challenges).filter((c) => !c.isClosed);
    all.push(...batch);

    if (!data.challenges?.length || data.challenges.length < perPage) break;
    page += 1;
    if (page > 20) break;
  }

  const seen = new Set<string>();
  return all.filter((c) => {
    if (seen.has(c.id)) return false;
    seen.add(c.id);
    return true;
  });
}
