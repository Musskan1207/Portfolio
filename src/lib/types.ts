export type ThemePresetId = "light" | "ivory" | "arctic" | "dark";
export type CardStyle = "bordered" | "elevated" | "glass";
export type FontPairing = "editorial" | "geometric" | "technical";

export interface VisibleSections {
  hero: boolean;
  projects: boolean;
  experience: boolean;
  skills: boolean;
  education: boolean;
  certifications: boolean;
  leadership: boolean;
  contact: boolean;
}

export interface ProfileData {
  id: string;
  name: string;
  headline: string;
  roleBadge: string;
  location: string;
  email: string;
  phone: string;
  summary: string;
  githubUrl: string;
  linkedinUrl: string;
  resumeUrl: string;
  avatarUrl: string;
  availabilityText: string;
  updatedAt: string;
}

export interface ThemeSettingsData {
  id: string;
  preset: ThemePresetId;
  primaryAccent: string;
  secondaryAccent: string;
  backgroundSurface: string;
  cardSurface: string;
  textPrimary: string;
  cardStyle: CardStyle;
  fontPairing: FontPairing;
  visibleSections: VisibleSections;
  updatedAt: string;
}

export interface ProjectData {
  id: string;
  slug: string;
  title: string;
  year: string;
  category: string;
  summary: string;
  highlights: string[];
  techStack: string[];
  githubUrl: string | null;
  demoUrl: string | null;
  screenshotUrl: string | null;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  source: "manual" | "github";
  githubRepoId: number | null;
  githubFullName: string | null;
  githubStars: number;
  githubForks: number;
  githubLanguage: string | null;
  githubUpdatedAt: string | null;
  isFork: boolean;
  customTitleOverride: string | null;
  customSummaryOverride: string | null;
  lastSyncedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ExperienceData {
  id: string;
  role: string;
  organization: string;
  location: string;
  period: string;
  description: string;
  highlights: string[];
  sortOrder: number;
  published: boolean;
}

export interface EducationData {
  id: string;
  degree: string;
  institution: string;
  location: string;
  period: string;
  scoreOrDetails: string;
  sortOrder: number;
  published: boolean;
}

export interface SkillCategoryData {
  id: string;
  category: string;
  items: string[];
  sortOrder: number;
  published: boolean;
}

export interface CertificationData {
  id: string;
  title: string;
  issuer: string;
  year: string;
  credentialUrl: string | null;
  badgeLabel: string;
  sortOrder: number;
  published: boolean;
}

export interface LeadershipData {
  id: string;
  role: string;
  organization: string;
  period: string;
  description: string;
  sortOrder: number;
  published: boolean;
}

export interface GithubSyncConfigData {
  id: string;
  githubUsername: string;
  autoSyncEnabled: boolean;
  syncIntervalMinutes: number;
  includeForks: boolean;
  excludedRepos: string[];
  totalPublicRepos: number;
  totalStars: number;
  followers: number;
  lastSyncAt: string | null;
  lastSyncStatus: string;
  lastSyncMessage: string;
}

export interface GithubSyncLogData {
  id: string;
  status: "success" | "error";
  addedCount: number;
  updatedCount: number;
  unchangedCount: number;
  message: string;
  details: string[];
  createdAt: string;
}

export type InboxStatus = "unread" | "read" | "archived";

export interface InboxMessageData {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: InboxStatus;
  starred: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PortfolioSnapshot {
  profile: ProfileData;
  theme: ThemeSettingsData;
  projects: ProjectData[];
  experiences: ExperienceData[];
  education: EducationData[];
  skills: SkillCategoryData[];
  certifications: CertificationData[];
  leadership: LeadershipData[];
  githubConfig: GithubSyncConfigData;
  storageDriver: "postgres" | "sqlite-local";
}
