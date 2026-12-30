import * as React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  staggerIndex?: number;
}

export function Card({
  className = "",
  staggerIndex,
  style,
  children,
  ...props
}: CardProps) {
  const staggerStyle =
    staggerIndex !== undefined
      ? ({ ...style, "--stagger": staggerIndex } as React.CSSProperties)
      : style;

  return (
    <div
      style={staggerStyle}
      className={`${
        staggerIndex !== undefined ? "stagger-in " : ""
      }bg-white dark:bg-[#111114] border border-zinc-200/75 dark:border-white/[0.09] rounded-2xl shadow-[0_1px_2px_rgba(9,9,11,0.03),0_4px_12px_rgba(9,9,11,0.02)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.4),0_8px_24px_rgba(0,0,0,0.25)] transition-colors ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`px-5 py-4 border-b border-zinc-100 dark:border-white/[0.07] flex items-center justify-between gap-3 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardContent({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`p-5 ${className}`} {...props}>
      {children}
    </div>
  );
}
