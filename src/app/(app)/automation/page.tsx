"use client";

import * as React from "react";
import { Plus, X, Check, RotateCcw } from "lucide-react";
import { useAutomator } from "@/context/automator-context";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { Badge } from "@/components/ui/Badge";
import { ExperienceLevel, PostScheduleConfig } from "@/types/automator";

const ALL_EXPERIENCE_LEVELS: ExperienceLevel[] = [
  "Internship",
  "Entry Level / Fresher",
  "Associate 1-3 yrs",
];

const WEEK_DAYS: ("Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun")[] = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
];

function TagChipInput({
  label,
  tags,
  placeholder,
  onAdd,
  onRemove,
  prefix = "",
}: {
  label: string;
  tags: string[];
  placeholder: string;
  onAdd: (tag: string) => void;
  onRemove: (tag: string) => void;
  prefix?: string;
}) {
  const [input, setInput] = React.useState("");

  const handleAdd = () => {
    const raw = input.trim();
    if (!raw) return;
    const formatted = prefix && !raw.startsWith(prefix) ? `${prefix}${raw}` : raw;
    if (!tags.includes(formatted)) {
      onAdd(formatted);
    }
    setInput("");
  };

  return (
    <div className="space-y-2">
      <label className="text-xs font-medium text-[#52525B] dark:text-zinc-400 block">
        {label}
      </label>
      <div className="flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200/80 dark:border-white/10 text-xs font-medium text-[#09090B] dark:text-zinc-100"
          >
            <span>{tag}</span>
            <button
              type="button"
              onClick={() => onRemove(tag)}
              aria-label={`Remove ${tag}`}
              className="text-[#71717A] dark:text-zinc-400 hover:text-[#09090B] dark:hover:text-white cursor-pointer"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAdd();
            }
          }}
          placeholder={placeholder}
          className="flex-1 h-9 px-3 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50/40 dark:bg-[#09090B]/60 text-xs text-[#09090B] dark:text-zinc-100 placeholder:text-[#71717A] focus:bg-white dark:focus:bg-[#09090B] focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/25 focus:border-[#0A66C2]"
        />
        <Button variant="secondary" size="sm" onClick={handleAdd}>
          <Plus className="h-3.5 w-3.5" />
          <span>Add</span>
        </Button>
      </div>
    </div>
  );
}

export default function AutomationRulesPage() {
  const { config, updateScheduleConfig } = useAutomator();
  const [draft, setDraft] = React.useState<PostScheduleConfig>(config);

  React.useEffect(() => {
    setDraft(config);
  }, [config]);

  const isDirty = React.useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(config),
    [draft, config]
  );

  const toggleExperience = (level: ExperienceLevel) => {
    setDraft((prev) => {
      const exists = prev.experienceLevels.includes(level);
      const next = exists
        ? prev.experienceLevels.filter((l) => l !== level)
        : [...prev.experienceLevels, level];
      return { ...prev, experienceLevels: next };
    });
  };

  const toggleDay = (day: (typeof WEEK_DAYS)[number]) => {
    setDraft((prev) => {
      const exists = prev.activeDays.includes(day);
      const next = exists
        ? prev.activeDays.filter((d) => d !== day)
        : [...prev.activeDays, day];
      return { ...prev, activeDays: next };
    });
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="stagger-in" style={{ "--stagger": 0 } as React.CSSProperties}>
        <h2 className="text-lg font-semibold text-[#09090B] dark:text-white tracking-tight">
          Automation Rules &amp; Schedule
        </h2>
        <p className="text-xs text-[#71717A] dark:text-zinc-400 mt-0.5">
          Configure which openings JobPulse aggregates and how your daily LinkedIn digest is formatted.
        </p>
      </div>

      {/* 1. Target Niche & Roles Card */}
      <Card staggerIndex={1}>
        <CardHeader>
          <div>
            <h3 className="text-sm font-semibold text-[#09090B] dark:text-white">
              Target Niche &amp; Roles
            </h3>
            <p className="text-xs text-[#71717A] dark:text-zinc-400 mt-0.5">
              Only jobs matching these roles, levels, and locations are queued.
            </p>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <TagChipInput
            label="Target Job Titles & Keywords"
            tags={draft.targetRoles}
            placeholder="Add a role (e.g., React Developer, ML Intern)..."
            onAdd={(tag) =>
              setDraft((prev) => ({
                ...prev,
                targetRoles: [...prev.targetRoles, tag],
              }))
            }
            onRemove={(tag) =>
              setDraft((prev) => ({
                ...prev,
                targetRoles: prev.targetRoles.filter((t) => t !== tag),
              }))
            }
          />

          <div className="space-y-2">
            <label className="text-xs font-medium text-[#52525B] dark:text-zinc-400 block">
              Experience Levels
            </label>
            <div className="flex flex-wrap gap-2">
              {ALL_EXPERIENCE_LEVELS.map((level) => {
                const active = draft.experienceLevels.includes(level);
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => toggleExperience(level)}
                    className={`apple-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? "bg-[#0A66C2]/10 dark:bg-[#0A66C2]/20 text-[#0A66C2] dark:text-[#60A5FA] border-[#0A66C2]/30 dark:border-[#0A66C2]/40"
                        : "bg-white dark:bg-[#18181B] text-[#52525B] dark:text-zinc-300 border-zinc-200 dark:border-white/10 hover:bg-zinc-50 dark:hover:bg-white/[0.08]"
                    }`}
                  >
                    {active && <Check className="h-3 w-3" />}
                    <span>{level}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <TagChipInput
            label="Preferred Locations"
            tags={draft.locations}
            placeholder="Add a location (e.g., Pune, Mumbai)..."
            onAdd={(tag) =>
              setDraft((prev) => ({
                ...prev,
                locations: [...prev.locations, tag],
              }))
            }
            onRemove={(tag) =>
              setDraft((prev) => ({
                ...prev,
                locations: prev.locations.filter((l) => l !== tag),
              }))
            }
          />
        </CardContent>
      </Card>

      {/* 2. Connected Job Sources Card */}
      <Card staggerIndex={2}>
        <CardHeader>
          <div>
            <h3 className="text-sm font-semibold text-[#09090B] dark:text-white">
              Connected Job Sources
            </h3>
            <p className="text-xs text-[#71717A] dark:text-zinc-400 mt-0.5">
              Choose which job boards and ATS feeds JobPulse scans every morning at 6:30 AM IST.
            </p>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {draft.sources.map((src) => (
              <div
                key={src.id}
                className={`rounded-xl border p-4 transition-colors flex flex-col justify-between gap-3 ${
                  src.enabled
                    ? "bg-white dark:bg-white/[0.03] border-zinc-200/90 dark:border-white/10"
                    : "bg-zinc-50/70 dark:bg-white/[0.01] border-zinc-200/60 dark:border-white/[0.05] opacity-70"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-semibold text-[#09090B] dark:text-white">
                      {src.name}
                    </h4>
                    <p className="text-xs text-[#52525B] dark:text-zinc-400 mt-1 leading-relaxed">
                      {src.description}
                    </p>
                  </div>
                  <Switch
                    size="sm"
                    checked={src.enabled}
                    ariaLabel={`Toggle ${src.name}`}
                    onCheckedChange={(enabled) =>
                      setDraft((prev) => ({
                        ...prev,
                        sources: prev.sources.map((s) =>
                          s.id === src.id ? { ...s, enabled } : s
                        ),
                      }))
                    }
                  />
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-white/[0.07] text-[11px]">
                  <span className="text-[#71717A] dark:text-zinc-400">
                    {src.lastScanStatus}
                  </span>
                  <Badge variant={src.enabled ? "emerald" : "neutral"}>
                    {src.enabled
                      ? `${src.jobsFoundToday} found today`
                      : "Paused"}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 3. Daily Schedule & Cadence Card */}
      <Card staggerIndex={3}>
        <CardHeader>
          <div>
            <h3 className="text-sm font-semibold text-[#09090B] dark:text-white">
              Daily Schedule &amp; Cadence
            </h3>
            <p className="text-xs text-[#71717A] dark:text-zinc-400 mt-0.5">
              Control posting time, active days, and volume limits.
            </p>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="post-time-select"
                className="text-xs font-medium text-[#52525B] dark:text-zinc-400 block"
              >
                Daily Posting Time
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="post-time-select"
                  type="time"
                  value={draft.postTime}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, postTime: e.target.value }))
                  }
                  className="h-9 px-3 rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#09090B]/60 text-sm text-[#09090B] dark:text-zinc-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/25 focus:border-[#0A66C2]"
                />
                <Badge variant="neutral">{draft.timezone}</Badge>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="max-roles-slider"
                  className="font-medium text-[#52525B] dark:text-zinc-400"
                >
                  Max Roles per Post
                </label>
                <span className="font-semibold text-[#09090B] dark:text-white tabular-nums">
                  {draft.maxRolesPerPost} roles
                </span>
              </div>
              <input
                id="max-roles-slider"
                type="range"
                min={3}
                max={10}
                value={draft.maxRolesPerPost}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    maxRolesPerPost: Number(e.target.value),
                  }))
                }
                className="w-full accent-[#0A66C2] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-[#71717A] dark:text-zinc-400 tabular-nums">
                <span>3</span>
                <span>6 (Recommended)</span>
                <span>10</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-[#52525B] dark:text-zinc-400 block">
              Active Posting Days
            </label>
            <div className="flex flex-wrap gap-2">
              {WEEK_DAYS.map((day) => {
                const active = draft.activeDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`apple-press h-9 w-11 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? "bg-[#0A66C2] text-white border-[#0A66C2]"
                        : "bg-white dark:bg-[#18181B] text-[#52525B] dark:text-zinc-300 border-zinc-200 dark:border-white/10 hover:bg-zinc-50 dark:hover:bg-white/[0.08]"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-zinc-100 dark:border-white/[0.07]">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#09090B] dark:text-white">
                  Prioritize roles with confirmed interview / test dates
                </p>
                <p className="text-[11px] text-[#71717A] dark:text-zinc-400">
                  Places OA, walk-in, and interview-dated openings at the top of your digest.
                </p>
              </div>
              <Switch
                size="sm"
                checked={draft.prioritizeConfirmedDates}
                ariaLabel="Prioritize confirmed interview dates"
                onCheckedChange={(val) =>
                  setDraft((prev) => ({
                    ...prev,
                    prioritizeConfirmedDates: val,
                  }))
                }
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#09090B] dark:text-white">
                  Skip posting if fewer than 2 new roles are found
                </p>
                <p className="text-[11px] text-[#71717A] dark:text-zinc-400">
                  Prevents thin or low-signal posts on quiet hiring weekends.
                </p>
              </div>
              <Switch
                size="sm"
                checked={draft.skipIfUnderTwoRoles}
                ariaLabel="Skip posting if fewer than 2 roles found"
                onCheckedChange={(val) =>
                  setDraft((prev) => ({ ...prev, skipIfUnderTwoRoles: val }))
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 4. Post Copy & Hashtag Template Card */}
      <Card staggerIndex={4}>
        <CardHeader>
          <div>
            <h3 className="text-sm font-semibold text-[#09090B] dark:text-white">
              Post Copy &amp; Hashtag Template
            </h3>
            <p className="text-xs text-[#71717A] dark:text-zinc-400 mt-0.5">
              Customize your recurring opening hook, closing CTA, and hashtags.
            </p>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="opening-hook"
              className="text-xs font-medium text-[#52525B] dark:text-zinc-400 block"
            >
              Opening Hook (supports <code className="font-mono">{"{date}"}</code>)
            </label>
            <input
              id="opening-hook"
              type="text"
              value={draft.openingHook}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, openingHook: e.target.value }))
              }
              className="w-full h-9 px-3.5 rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#09090B]/60 text-xs sm:text-sm text-[#09090B] dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/25 focus:border-[#0A66C2]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="closing-cta"
              className="text-xs font-medium text-[#52525B] dark:text-zinc-400 block"
            >
              Closing Call-to-Action
            </label>
            <input
              id="closing-cta"
              type="text"
              value={draft.closingCta}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, closingCta: e.target.value }))
              }
              className="w-full h-9 px-3.5 rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#09090B]/60 text-xs sm:text-sm text-[#09090B] dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/25 focus:border-[#0A66C2]"
            />
          </div>

          <TagChipInput
            label="Hashtags"
            tags={draft.hashtags}
            prefix="#"
            placeholder="Add hashtag (e.g., offcampus)..."
            onAdd={(tag) =>
              setDraft((prev) => ({
                ...prev,
                hashtags: [...prev.hashtags, tag],
              }))
            }
            onRemove={(tag) =>
              setDraft((prev) => ({
                ...prev,
                hashtags: prev.hashtags.filter((h) => h !== tag),
              }))
            }
          />
        </CardContent>
      </Card>

      {isDirty && (
        <div className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl">
          <div className="bg-[#09090B]/95 dark:bg-[#18181B]/95 backdrop-blur-xl text-white rounded-2xl px-4 py-3 shadow-xl flex items-center justify-between gap-4 border border-zinc-800 dark:border-white/15">
            <p className="text-xs sm:text-sm font-medium">
              You have unsaved automation rule changes
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setDraft(config)}
                className="text-zinc-300 hover:text-white hover:bg-zinc-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Discard</span>
              </Button>
              <Button
                variant="linkedin"
                size="sm"
                onClick={() => updateScheduleConfig(draft)}
              >
                <Check className="h-3.5 w-3.5" />
                <span>Save Changes</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
