export type PlatformSource = "LinkedIn" | "Internshala" | "Naukri" | "Direct ATS";

export type WorkMode = "Remote" | "Hybrid" | "On-site";

export type ExperienceLevel =
  | "Internship"
  | "Entry Level / Fresher"
  | "Associate 1-3 yrs";

export type PostFormat = "crisp-digest" | "creator-hook" | "dates-first";

export type AutomationMode = "full-autopilot" | "review-first";

export type SessionStatus = "active" | "expiring-soon" | "expired";

export type PublishStatus =
  | "Published"
  | "Pending Approval"
  | "Skipped"
  | "Failed — 401 Token Expired";

export interface LinkedInSession {
  userId: string;
  username: string;
  name: string;
  headline: string;
  avatarUrl: string;
  personUrn: string;
  status: SessionStatus;
  daysRemaining: number;
  totalDays: number;
  connectedAt: string;
  expiresAt: string;
  scopes: ("openid" | "profile" | "w_member_social")[];
  isRealOAuth?: boolean;
}

export interface JobOpening {
  id: string;
  title: string;
  company: string;
  companyLogoText: string;
  platform: PlatformSource;
  location: string;
  workMode: WorkMode;
  compensation: string;
  experienceLevel: ExperienceLevel;
  skills: string[];
  applyBy: string; // ISO date YYYY-MM-DD
  applyByLabel: string;
  closingWithin48h: boolean;
  interviewDate?: string; // ISO date YYYY-MM-DD
  interviewLabel?: string; // e.g. "OA: Jan 05" or "Walk-in: Jan 06"
  applyUrl: string;
  selectedForPost: boolean;
  fetchedAt: string;
}

export interface SourcePlatformConfig {
  id: PlatformSource;
  name: string;
  description: string;
  enabled: boolean;
  lastScanStatus: string;
  jobsFoundToday: number;
}

export interface PostScheduleConfig {
  autopilotEnabled: boolean;
  mode: AutomationMode;
  postTime: string; // "08:00"
  timezone: string; // "IST — Asia/Kolkata"
  activeDays: ("Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun")[];
  maxRolesPerPost: number;
  prioritizeConfirmedDates: boolean;
  skipIfUnderTwoRoles: boolean;
  targetRoles: string[];
  experienceLevels: ExperienceLevel[];
  locations: string[];
  sources: SourcePlatformConfig[];
  openingHook: string;
  closingCta: string;
  hashtags: string[];
  includeShareableLink: boolean;
  postFormat: PostFormat;
}

export interface PublishedPostLog {
  id: string;
  publishedAt: string;
  displayDateTime: string;
  status: PublishStatus;
  platforms: PlatformSource[];
  jobsCount: number;
  interviewDatesCount: number;
  commentary: string;
  postFormat: PostFormat;
  linkedInUrl?: string;
  includedJobIds: string[];
  errorDetail?: string;
}

export interface AlertSettings {
  emailEnabled: boolean;
  emailAddress: string;
  telegramEnabled: boolean;
  telegramChatId: string;
  alertDaysBeforeExpiry: number;
  alertOnFailure: boolean;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: "success" | "error" | "info";
}
