"use client";

import * as React from "react";
import {
  AlertSettings,
  AutomationMode,
  JobOpening,
  LinkedInSession,
  PostFormat,
  PostScheduleConfig,
  PublishedPostLog,
  ToastMessage,
} from "@/types/automator";
import {
  INITIAL_ALERT_SETTINGS,
  INITIAL_JOBS,
  INITIAL_PUBLISH_LOGS,
  INITIAL_SCHEDULE_CONFIG,
  INITIAL_SESSION,
} from "@/lib/mock-data";
import {
  formatCurrentDigestDate,
  generateLinkedInPost,
  selectBestJobsForCharacterLimit,
} from "@/lib/post-formatter";
import { ToastContainer } from "@/components/ui/Toast";

interface AutomatorContextValue {
  theme: "dark" | "light";
  toggleTheme: () => void;
  session: LinkedInSession;
  oauthConfigured: boolean;
  jobs: JobOpening[];
  config: PostScheduleConfig;
  logs: PublishedPostLog[];
  alertSettings: AlertSettings;
  draftText: string;
  lastSyncedLabel: string;
  isSyncing: boolean;
  isPublishing: boolean;
  setDraftText: (text: string) => void;
  setDemoSessionState: (state: "active" | "expired") => void;
  refreshSession: () => void;
  reconnectLinkedIn: () => void;
  revokeSession: () => void;
  toggleAutopilot: (enabled: boolean) => void;
  setAutomationMode: (mode: AutomationMode) => void;
  setPostFormat: (format: PostFormat) => void;
  setIncludeShareableLink: (include: boolean) => void;
  regenerateDraft: () => void;
  saveDraft: () => void;
  publishNow: () => Promise<void>;
  toggleJobSelection: (jobId: string) => void;
  autoFitBestJobs: () => void;
  runManualSync: () => Promise<void>;
  updateScheduleConfig: (next: PostScheduleConfig) => void;
  updateAlertSettings: (next: AlertSettings) => void;
  addToast: (toast: Omit<ToastMessage, "id">) => void;
}

const AutomatorContext = React.createContext<AutomatorContextValue | null>(null);

export function AutomatorProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = React.useState<"dark" | "light">("dark");
  const [session, setSession] = React.useState<LinkedInSession>(INITIAL_SESSION);
  const [oauthConfigured, setOauthConfigured] = React.useState(false);
  const [jobs, setJobs] = React.useState<JobOpening[]>(INITIAL_JOBS);
  const [config, setConfig] = React.useState<PostScheduleConfig>(
    INITIAL_SCHEDULE_CONFIG
  );
  const [logs, setLogs] = React.useState<PublishedPostLog[]>(INITIAL_PUBLISH_LOGS);
  const [alertSettings, setAlertSettings] = React.useState<AlertSettings>(
    INITIAL_ALERT_SETTINGS
  );
  const [draftText, setDraftTextState] = React.useState<string>("");
  const manualDraftEditedRef = React.useRef(false);
  const configRef = React.useRef(config);
  const usernameRef = React.useRef(session.username);

  React.useEffect(() => {
    setDraftTextState((prev) =>
      prev ||
      generateLinkedInPost(
        INITIAL_JOBS,
        INITIAL_SCHEDULE_CONFIG,
        INITIAL_SESSION.username
      )
    );
  }, []);

  React.useEffect(() => {
    configRef.current = config;
  }, [config]);

  React.useEffect(() => {
    usernameRef.current = session.username;
  }, [session.username]);

  const setDraftText = React.useCallback((text: string) => {
    manualDraftEditedRef.current = true;
    setDraftTextState(text);
  }, []);

  const [lastSyncedLabel, setLastSyncedLabel] = React.useState(
    "Fetching live openings..."
  );
  const [isSyncing, setIsSyncing] = React.useState(true);
  const [isPublishing, setIsPublishing] = React.useState(false);
  const [toasts, setToasts] = React.useState<ToastMessage[]>([]);

  React.useEffect(() => {
    const saved = window.localStorage.getItem("jobpulse_theme");
    const initial = saved === "light" ? "light" : "dark";
    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
  }, []);

  const toggleTheme = React.useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      window.localStorage.setItem("jobpulse_theme", next);
      document.documentElement.classList.toggle("dark", next === "dark");
      return next;
    });
  }, []);

  React.useEffect(() => {
    let active = true;

    const syncLiveJobs = () => {
      fetch("/api/jobs/search")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!active || !data || !Array.isArray(data.jobs)) {
            return;
          }
          const incoming = data.jobs as JobOpening[];
          setJobs((prev) => {
            const hadPrevSelections = prev.some((j) => j.selectedForPost);
            const selectedMap = new Map(
              prev.map((j) => [j.id, j.selectedForPost])
            );
            const merged = incoming.map((j) => ({
              ...j,
              selectedForPost: hadPrevSelections && selectedMap.has(j.id)
                ? Boolean(selectedMap.get(j.id))
                : j.selectedForPost,
            }));
            if (!manualDraftEditedRef.current) {
              setDraftTextState(
                generateLinkedInPost(merged, configRef.current, usernameRef.current)
              );
            }
            return merged;
          });
          setConfig((prev) => ({
            ...prev,
            sources: prev.sources.map((src) => {
              const count = incoming.filter((j) => j.platform === src.id).length;
              return { ...src, jobsFoundToday: count };
            }),
          }));
          setLastSyncedLabel(
            `Auto-synced live (${data.totalCount} active jobs from ${data.source})`
          );
        })
        .catch(() => null)
        .finally(() => {
          if (active) setIsSyncing(false);
        });
    };

    setIsSyncing(true);
    syncLiveJobs();

    // Auto-refresh every 5 minutes and on tab focus to drop closed jobs
    const interval = setInterval(syncLiveJobs, 5 * 60 * 1000);
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        syncLiveJobs();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      active = false;
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
    // Run on mount and keep live-synced
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    let active = true;
    fetch("/api/auth/linkedin/session")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setOauthConfigured(Boolean(data.oauthConfigured));
        if (data.authenticated && data.session) {
          setSession((prev) => ({
            ...prev,
            ...data.session,
            isRealOAuth: true,
          }));
          if (typeof data.autopilotEnabled === "boolean" || data.postTime) {
            setConfig((prev) => ({
              ...prev,
              autopilotEnabled:
                typeof data.autopilotEnabled === "boolean"
                  ? data.autopilotEnabled
                  : prev.autopilotEnabled,
              postTime: data.postTime || prev.postTime,
            }));
          }
          if (Array.isArray(data.logs) && data.logs.length > 0) {
            setLogs(data.logs);
          }
        }
      })
      .catch(() => {
        // Keep demo session if API unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  const dismissToast = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = React.useCallback(
    (toast: Omit<ToastMessage, "id">) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast]
  );

  const setDemoSessionState = React.useCallback(
    (state: "active" | "expired") => {
      if (state === "active") {
        setSession((prev) => ({
          ...prev,
          status: "active",
          daysRemaining: 54,
        }));
        addToast({
          title: "Demo Mode: Session Active",
          description: "LinkedIn OAuth session is healthy (54 days remaining).",
          variant: "info",
        });
      } else {
        setSession((prev) => ({
          ...prev,
          status: "expired",
          daysRemaining: 0,
        }));
        addToast({
          title: "Demo Mode: Token Expired",
          description: "Daily auto-posting is paused until LinkedIn is reconnected.",
          variant: "error",
        });
      }
    },
    [addToast]
  );

  const refreshSession = React.useCallback(() => {
    setSession((prev) => ({
      ...prev,
      status: "active",
      daysRemaining: 60,
    }));
    addToast({
      title: "LinkedIn session refreshed",
      description: "Your persistent 60-day OAuth session window has been renewed.",
      variant: "success",
    });
  }, [addToast]);

  const reconnectLinkedIn = React.useCallback(() => {
    if (oauthConfigured) {
      window.location.href = "/api/auth/linkedin";
      return;
    }
    setSession((prev) => ({
      ...prev,
      status: "active",
      daysRemaining: 60,
    }));
    addToast({
      title: "LinkedIn reconnected (Demo Mode)",
      description:
        "Add LINKEDIN_CLIENT_ID & LINKEDIN_CLIENT_SECRET in Vercel to sign in with your real LinkedIn account.",
      variant: "info",
    });
  }, [oauthConfigured, addToast]);

  const revokeSession = React.useCallback(async () => {
    await fetch("/api/auth/linkedin/disconnect", { method: "POST" }).catch(
      () => null
    );
    setSession((prev) => ({
      ...prev,
      status: "expired",
      daysRemaining: 0,
      isRealOAuth: false,
    }));
    setConfig((prev) => ({ ...prev, autopilotEnabled: false }));
    addToast({
      title: "LinkedIn session disconnected",
      description: "OAuth token revoked and autopilot has been paused.",
      variant: "info",
    });
  }, [addToast]);

  const toggleAutopilot = React.useCallback(
    (enabled: boolean) => {
      setConfig((prev) => ({ ...prev, autopilotEnabled: enabled }));
      fetch("/api/auth/linkedin/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          autopilotEnabled: enabled,
          postTime: config.postTime,
        }),
      }).catch(() => null);
      addToast({
        title: enabled ? "Daily Auto-Poster enabled" : "Daily Auto-Poster paused",
        description: enabled
          ? `Next digest scheduled for Tomorrow at ${config.postTime} IST.`
          : "Scheduled daily publishing is paused until you turn it back on.",
        variant: "info",
      });
    },
    [addToast, config.postTime]
  );

  const setAutomationMode = React.useCallback(
    (mode: AutomationMode) => {
      setConfig((prev) => ({ ...prev, mode }));
      addToast({
        title:
          mode === "full-autopilot"
            ? "Switched to Full Autopilot"
            : "Switched to Review First",
        description:
          mode === "full-autopilot"
            ? "Posts will publish automatically at your scheduled time."
            : "Drafts will queue at 7:00 AM IST for your approval.",
        variant: "info",
      });
    },
    [addToast]
  );

  const setPostFormat = React.useCallback(
    (format: PostFormat) => {
      manualDraftEditedRef.current = false;
      setConfig((prev) => {
        const nextConfig = { ...prev, postFormat: format };
        setDraftTextState(generateLinkedInPost(jobs, nextConfig, session.username));
        return nextConfig;
      });
    },
    [jobs, session.username]
  );

  const setIncludeShareableLink = React.useCallback(
    (include: boolean) => {
      manualDraftEditedRef.current = false;
      setConfig((prev) => {
        const nextConfig = { ...prev, includeShareableLink: include };
        setDraftTextState(generateLinkedInPost(jobs, nextConfig, session.username));
        return nextConfig;
      });
    },
    [jobs, session.username]
  );

  const regenerateDraft = React.useCallback(() => {
    manualDraftEditedRef.current = false;
    setDraftTextState(generateLinkedInPost(jobs, config, session.username));
    addToast({
      title: "Draft regenerated",
      description: "Compiled from your latest selected jobs and template settings.",
      variant: "info",
    });
  }, [jobs, config, session.username, addToast]);

  const saveDraft = React.useCallback(() => {
    addToast({
      title: "Draft saved",
      description: "Your edited post copy is queued for the next scheduled run.",
      variant: "success",
    });
  }, [addToast]);

  const toggleJobSelection = React.useCallback(
    (jobId: string) => {
      manualDraftEditedRef.current = false;
      setJobs((prevJobs) => {
        const nextJobs = prevJobs.map((job) =>
          job.id === jobId
            ? { ...job, selectedForPost: !job.selectedForPost }
            : job
        );
        setDraftTextState(generateLinkedInPost(nextJobs, config, session.username));
        return nextJobs;
      });
    },
    [config, session.username]
  );

  const autoFitBestJobs = React.useCallback(() => {
    manualDraftEditedRef.current = false;
    const best = selectBestJobsForCharacterLimit(jobs, config, session.username);
    const bestIds = new Set(best.map((j) => j.id));
    const nextJobs = jobs.map((j) => ({
      ...j,
      selectedForPost: bestIds.has(j.id),
    }));
    setJobs(nextJobs);
    const nextDraft = generateLinkedInPost(nextJobs, config, session.username);
    setDraftTextState(nextDraft);
    addToast({
      title: "Auto-fitted best jobs for LinkedIn impressions",
      description: `Selected ${best.length} top-scoring roles (${nextDraft.length.toLocaleString()} chars).`,
      variant: "success",
    });
  }, [jobs, config, session.username, addToast]);

  const runManualSync = React.useCallback(async () => {
    setIsSyncing(true);
    try {
      const q = encodeURIComponent(config.targetRoles[0] || "");
      const res = await fetch(`/api/jobs/search?q=${q}`);
      if (res.ok) {
        const data = (await res.json()) as {
          jobs?: JobOpening[];
          totalCount?: number;
          source?: string;
        };
        if (Array.isArray(data.jobs) && data.jobs.length > 0) {
          const incoming = data.jobs;
          setJobs((prev) => {
            const selectedMap = new Map(
              prev.map((j) => [j.id, j.selectedForPost])
            );
            const merged = incoming.map((j) => ({
              ...j,
              selectedForPost: selectedMap.has(j.id)
                ? Boolean(selectedMap.get(j.id))
                : j.selectedForPost,
            }));
            if (!manualDraftEditedRef.current) {
              setDraftTextState(generateLinkedInPost(merged, config, session.username));
            }
            return merged;
          });
          setConfig((prev) => ({
            ...prev,
            sources: prev.sources.map((src) => ({
              ...src,
              jobsFoundToday: incoming.filter((j) => j.platform === src.id).length,
            })),
          }));
          setLastSyncedLabel(
            `Synced live (${data.totalCount} real jobs from ${data.source})`
          );
          addToast({
            title: "Live Internet Jobs Synced",
            description: `Fetched ${data.totalCount} real openings from ${data.source}.`,
            variant: "success",
          });
        }
      } else {
        throw new Error("Sync failed");
      }
    } catch {
      addToast({
        title: "Sync unavailable",
        description: "Could not reach live job boards right now.",
        variant: "error",
      });
    } finally {
      setIsSyncing(false);
    }
  }, [config, session.username, addToast]);

  const publishNow = React.useCallback(async () => {
    if (session.status === "expired") {
      addToast({
        title: "Cannot publish — Session expired",
        description: "Reconnect your LinkedIn account to resume posting.",
        variant: "error",
      });
      return;
    }
    setIsPublishing(true);
    try {
      const res = await fetch("/api/linkedin/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          commentary: draftText,
          jobsCount: jobs.filter((j) => j.selectedForPost).length,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        linkedInUrl?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        addToast({
          title: "Publish failed",
          description: data.error || "Unable to publish to LinkedIn.",
          variant: "error",
        });
        return;
      }

      const selectedJobs = jobs.filter((j) => j.selectedForPost);
      const platforms = Array.from(new Set(selectedJobs.map((j) => j.platform)));
      const interviewCount = selectedJobs.filter((j) =>
        Boolean(j.interviewLabel)
      ).length;

      const newLog: PublishedPostLog = {
        id: `log_${Date.now()}`,
        publishedAt: new Date().toISOString(),
        displayDateTime: `${formatCurrentDigestDate()} • Just now`,
        status: "Published",
        platforms: platforms.length > 0 ? platforms : ["LinkedIn"],
        jobsCount: selectedJobs.length,
        interviewDatesCount: interviewCount,
        commentary: draftText,
        postFormat: config.postFormat,
        linkedInUrl: data.linkedInUrl,
        includedJobIds: selectedJobs.map((j) => j.id),
      };

      setLogs((prev) => [newLog, ...prev]);
      addToast({
        title: "Published to LinkedIn!",
        description: `Shared ${selectedJobs.length} roles & ${interviewCount} interview dates (${draftText.length.toLocaleString()} chars).`,
        variant: "success",
      });
    } catch {
      addToast({
        title: "Network error",
        description: "Could not reach LinkedIn publish endpoint.",
        variant: "error",
      });
    } finally {
      setIsPublishing(false);
    }
  }, [session.status, session.personUrn, jobs, draftText, config.postFormat, addToast]);

  const updateScheduleConfig = React.useCallback(
    (next: PostScheduleConfig) => {
      manualDraftEditedRef.current = false;
      setConfig(next);
      setDraftTextState(generateLinkedInPost(jobs, next, session.username));
      fetch("/api/auth/linkedin/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          autopilotEnabled: next.autopilotEnabled,
          postTime: next.postTime,
        }),
      }).catch(() => null);
      addToast({
        title: "Automation rules saved",
        description: "Your target roles, sources, schedule, and post template are updated.",
        variant: "success",
      });
    },
    [jobs, session.username, addToast]
  );

  const updateAlertSettings = React.useCallback(
    (next: AlertSettings) => {
      setAlertSettings(next);
      addToast({
        title: "Alert preferences updated",
        description: "Session expiry and failure notifications saved.",
        variant: "success",
      });
    },
    [addToast]
  );

  const value = React.useMemo<AutomatorContextValue>(
    () => ({
      theme,
      toggleTheme,
      session,
      oauthConfigured,
      jobs,
      config,
      logs,
      alertSettings,
      draftText,
      lastSyncedLabel,
      isSyncing,
      isPublishing,
      setDraftText,
      setDemoSessionState,
      refreshSession,
      reconnectLinkedIn,
      revokeSession,
      toggleAutopilot,
      setAutomationMode,
      setPostFormat,
      setIncludeShareableLink,
      regenerateDraft,
      saveDraft,
      publishNow,
      toggleJobSelection,
      autoFitBestJobs,
      runManualSync,
      updateScheduleConfig,
      updateAlertSettings,
      addToast,
    }),
    [
      theme,
      toggleTheme,
      session,
      oauthConfigured,
      jobs,
      config,
      logs,
      alertSettings,
      draftText,
      lastSyncedLabel,
      isSyncing,
      isPublishing,
      setDemoSessionState,
      refreshSession,
      reconnectLinkedIn,
      revokeSession,
      toggleAutopilot,
      setAutomationMode,
      setPostFormat,
      setIncludeShareableLink,
      regenerateDraft,
      saveDraft,
      publishNow,
      toggleJobSelection,
      autoFitBestJobs,
      runManualSync,
      updateScheduleConfig,
      updateAlertSettings,
      addToast,
    ]
  );

  return (
    <AutomatorContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </AutomatorContext.Provider>
  );
}

export function useAutomator(): AutomatorContextValue {
  const ctx = React.useContext(AutomatorContext);
  if (!ctx) {
    throw new Error("useAutomator must be used within AutomatorProvider");
  }
  return ctx;
}
