import type { ReactNode } from "react";
import { BadgeCheck, CircleCheck, CircleX, Clock } from "lucide-react";

import { cn } from "@/lib/utils";
import type { JobStatus } from "@/lib/reop-data";

export function LighthouseMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-10", className)}>
      <rect width="32" height="32" rx="8" className="fill-navy" />
      <path
        d="M21.5 8.6 27 6.8M21.5 11.2 27 13M10.5 8.6 5 6.8M10.5 11.2 5 13"
        className="stroke-gold"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path d="M16 3.6 20 7.6h-8z" className="fill-primary-foreground" />
      <rect x="12.6" y="7.6" width="6.8" height="4.4" rx="1" className="fill-gold" />
      <path d="M13.2 12h5.6l1.7 12.5h-9z" className="fill-primary-foreground" />
      <path d="M12.55 16.8h6.9l.42 3.1h-7.74z" className="fill-gold" />
      <path
        d="M5.5 26.6c1.75-1.4 3.5-1.4 5.25 0s3.5 1.4 5.25 0 3.5-1.4 5.25 0 3.5 1.4 5.25 0"
        fill="none"
        className="stroke-primary-foreground"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

const STATUS_STYLE: Record<JobStatus, string> = {
  Pending: "border-gold/40 bg-gold-soft text-gold-strong",
  Approved: "border-success/30 bg-success-soft text-success",
  Rejected: "border-destructive/30 bg-destructive-soft text-destructive",
};
const STATUS_ICON: Record<JobStatus, typeof Clock> = {
  Pending: Clock,
  Approved: CircleCheck,
  Rejected: CircleX,
};

export function StatusBadge({ status, className }: { status: JobStatus; className?: string }) {
  const Icon = STATUS_ICON[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold",
        STATUS_STYLE[status],
        className,
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {status}
    </span>
  );
}

export function VerifiedBadge({ verified, className }: { verified: boolean; className?: string }) {
  if (!verified) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground",
          className,
        )}
      >
        Not yet verified
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-gold/40 bg-gold-soft px-2 py-0.5 text-xs font-semibold text-gold-strong",
        className,
      )}
    >
      <BadgeCheck className="size-3.5" aria-hidden="true" />
      Verified Business
    </span>
  );
}

export function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}

export const fieldClass =
  "h-11 w-full rounded-md border border-input bg-card px-3 text-sm text-foreground shadow-xs transition-colors focus-visible:border-gold focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/40";

export function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  placeholder?: string;
}) {
  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
      >
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={fieldClass}
      >
        {placeholder ? <option value="">{placeholder}</option> : null}
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:px-6 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-strong">
            {eyebrow}
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-primary sm:text-4xl">{title}</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">{description}</p>
        </div>
        {children ? <div className="shrink-0">{children}</div> : null}
      </div>
    </div>
  );
}

/** Renders a plain-text job description: blank lines split sections, "• " lines become a list. */
export function JobDescription({ text }: { text: string }) {
  const blocks = text.split(/\n\s*\n/);
  return (
    <div className="space-y-5 leading-relaxed text-foreground/90">
      {blocks.map((block, index) => {
        const lines = block.split("\n").filter((line) => line.trim());
        const bullets = lines.filter((line) => line.startsWith("• "));
        if (bullets.length === 0) {
          return (
            <p key={index} className="whitespace-pre-line">
              {block}
            </p>
          );
        }
        const heading = lines.find((line) => !line.startsWith("• "));
        return (
          <div key={index}>
            {heading ? (
              <h3 className="mb-2 text-lg font-semibold text-primary">{heading}</h3>
            ) : null}
            <ul className="space-y-1.5">
              {bullets.map((line) => (
                <li key={line} className="flex gap-2.5">
                  <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-gold" />
                  <span>{line.slice(2)}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
