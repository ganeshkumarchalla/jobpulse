import * as React from "react";

export function AuroraBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden hidden dark:block"
    >
      {/* Top-left sky-blue radial aurora */}
      <div
        className="absolute -top-36 -left-32 h-[520px] w-[520px] rounded-full blur-3xl opacity-70"
        style={{
          background:
            "radial-gradient(circle, rgba(56,189,248,0.22) 0%, rgba(45,212,191,0.08) 45%, transparent 72%)",
        }}
      />
      {/* Bottom-right indigo/sky radial aurora */}
      <div
        className="absolute -bottom-44 -right-28 h-[560px] w-[560px] rounded-full blur-3xl opacity-70"
        style={{
          background:
            "radial-gradient(circle, rgba(99,102,241,0.22) 0%, rgba(56,189,248,0.09) 48%, transparent 75%)",
        }}
      />
      {/* Subtle bottom horizon wave */}
      <svg
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 w-full h-48 opacity-35 blur-2xl"
      >
        <path
          fill="#4f46e5"
          fillOpacity="0.28"
          d="M0,256L80,240C160,224,320,192,480,192C640,192,800,224,960,229.3C1120,235,1280,213,1360,202.7L1440,192L1440,320L0,320Z"
        />
        <path
          fill="#38bdf8"
          fillOpacity="0.22"
          d="M0,288L120,272C240,256,480,224,720,224C960,224,1200,256,1320,272L1440,288L1440,320L0,320Z"
        />
      </svg>
    </div>
  );
}
