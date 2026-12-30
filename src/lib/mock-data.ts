import {
  AlertSettings,
  JobOpening,
  LinkedInSession,
  PostScheduleConfig,
  PublishedPostLog,
} from "@/types/automator";

export const INITIAL_SESSION: LinkedInSession = {
  userId: "",
  username: "today",
  name: "Connect LinkedIn",
  headline: "Connect your LinkedIn account to automate daily job postings",
  avatarUrl: "",
  personUrn: "",
  status: "expired",
  daysRemaining: 0,
  totalDays: 60,
  connectedAt: "",
  expiresAt: "",
  scopes: ["openid", "profile", "w_member_social"],
  isRealOAuth: false,
};

export const INITIAL_JOBS: JobOpening[] = [];

export const INITIAL_SCHEDULE_CONFIG: PostScheduleConfig = {
  autopilotEnabled: true,
  mode: "full-autopilot",
  postTime: "08:00",
  timezone: "IST — Asia/Kolkata",
  activeDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  maxRolesPerPost: 6,
  prioritizeConfirmedDates: true,
  skipIfUnderTwoRoles: true,
  targetRoles: [
    "Software Engineer",
    "Frontend Developer",
    "Backend Developer",
    "SDE Intern",
  ],
  experienceLevels: ["Internship", "Entry Level / Fresher"],
  locations: ["India", "Remote", "Bengaluru", "Hyderabad"],
  sources: [
    {
      id: "LinkedIn",
      name: "LinkedIn Jobs",
      description: "Verified tech openings, early-applicant roles, and hiring manager posts.",
      enabled: true,
      lastScanStatus: "Live scan",
      jobsFoundToday: 0,
    },
    {
      id: "Internshala",
      name: "Internshala",
      description: "Paid internships with stipend clarity and fresher-friendly remote roles.",
      enabled: true,
      lastScanStatus: "Live scan",
      jobsFoundToday: 0,
    },
    {
      id: "Naukri",
      name: "Naukri",
      description: "India tech openings, walk-in drives, and fresher listings.",
      enabled: true,
      lastScanStatus: "Live scan",
      jobsFoundToday: 0,
    },
    {
      id: "Direct ATS",
      name: "Company ATS (Greenhouse / Lever / Ashby)",
      description: "Direct career-page openings from Indian & global startups.",
      enabled: true,
      lastScanStatus: "Live scan",
      jobsFoundToday: 0,
    },
  ],
  openingHook:
    "Today's Top Tech & Internship Openings ({date}):",
  closingCta:
    "Save this post and apply directly via the official links below.",
  hashtags: ["#hiring", "#techjobs", "#indiajobs", "#internships"],
  includeShareableLink: true,
  postFormat: "crisp-digest",
};

export const INITIAL_PUBLISH_LOGS: PublishedPostLog[] = [];

export const INITIAL_ALERT_SETTINGS: AlertSettings = {
  emailEnabled: false,
  emailAddress: "",
  telegramEnabled: false,
  telegramChatId: "",
  alertDaysBeforeExpiry: 5,
  alertOnFailure: true,
};
