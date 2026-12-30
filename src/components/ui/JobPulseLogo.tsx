import * as React from "react";

interface JobPulseLogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: "h-7 w-7",
  md: "h-8 w-8",
  lg: "h-10 w-10",
};

export function JobPulseLogo({
  size = "sm",
  showWordmark = true,
  className = "",
}: JobPulseLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 min-w-0 ${className}`}>
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${SIZE_MAP[size]} shrink-0 shadow-[0_1px_2px_rgba(10,102,194,0.28)] rounded-[9px]`}
        aria-hidden="true"
      >
        <rect width="32" height="32" rx="9" fill="#0A66C2" />
        <rect
          x="0.5"
          y="0.5"
          width="31"
          height="31"
          rx="8.5"
          stroke="white"
          strokeOpacity="0.18"
        />
        <path
          d="M6.5 16.5H10.5L13 10L16.75 22L19.5 16.5H25.5"
          stroke="white"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="25.5" cy="16.5" r="1.75" fill="#34D399" />
      </svg>
      {showWordmark && (
        <span className="font-semibold text-sm tracking-[-0.02em] text-[#09090B] dark:text-white truncate">
          JobPulse
        </span>
      )}
    </span>
  );
}
