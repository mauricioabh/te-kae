export interface ImageFile {
  url: string;
}

export interface Organization {
  name: string;
  slug: string;
  coverImageFile?: ImageFile | null;
  city?: string | null;
  country?: string | null;
}

export interface Tag {
  title: string;
}

export interface ChallengeStep {
  name: string;
  startDate: string;
}

export interface ChallengeTab {
  title: string;
  content: string;
}

export interface Challenge {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  isClosed: boolean;
  coverImageFile?: ImageFile | null;
  cardImageFile?: ImageFile | null;
  logoImageFile?: ImageFile | null;
  organization: Organization;
  participantsCount: number;
  projectsCount: number;
  prize: number;
  prizeCurrency: { name: string };
  tags: Tag[];
  currentStep?: { name: string } | null;
  steps?: ChallengeStep[];
  tabs?: ChallengeTab[];
}

export type HackathonSource = "taikai" | "hackclub" | "mlh" | "lablab";
export type HackathonFormat = "online" | "in_person" | "hybrid" | "unknown";

export interface ChallengeListItem extends Challenge {
  taikaiUrl?: string;
  externalUrl?: string;
  source?: HackathonSource;
  format?: HackathonFormat;
  startsAt?: string | null;
  endsAt?: string | null;
  dateLabel?: string | null;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
