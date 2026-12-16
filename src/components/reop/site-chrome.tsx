import { Link, useRouterState } from "@tanstack/react-router";
import { Briefcase, RotateCcw, Rss, Search, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { reopActions, useReopState } from "@/lib/reop-store";
import { cn } from "@/lib/utils";
import { LighthouseMark } from "./ui";

const ROLES = [
  { to: "/", label: "Public Job Seeker", icon: Search },
  { to: "/employer", label: "Employer Portal", icon: Briefcase },
  { to: "/admin", label: "Admin Moderation", icon: ShieldCheck },
  { to: "/syndication", label: "Syndication Feed", icon: Rss },
] as const;

function activeRole(pathname: string): (typeof ROLES)[number]["to"] {
  if (pathname.startsWith("/employer")) return "/employer";
  if (pathname.startsWith("/admin")) return "/admin";
  if (pathname.startsWith("/syndication")) return "/syndication";
  return "/";
}

export function SiteHeader() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const pending = useReopState().jobs.filter((job) => job.status === "Pending").length;
  const active = activeRole(pathname);

  return (
    <header className="sticky top-0 z-40 bg-navy-deep text-primary-foreground shadow-lift">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <Link to="/" className="flex min-w-0 items-center gap-3">
          <LighthouseMark className="size-10 shrink-0 rounded-lg ring-1 ring-primary-foreground/20" />
          <span className="min-w-0">
            <span className="block font-display text-xl font-semibold leading-none tracking-wide">
              REOP
            </span>
            <span className="mt-1 block truncate text-xs text-primary-foreground/70">
              Rural Entrepreneur Opportunity Portal · Nova Scotia
            </span>
          </span>
        </Link>
        <nav aria-label="Demo role switcher" className="flex min-w-0 items-center gap-3">
          <span className="hidden text-[11px] font-semibold uppercase tracking-[0.18em] text-primary-foreground/55 xl:inline">
            View as
          </span>
          <div className="flex min-w-0 gap-1 overflow-x-auto rounded-full bg-primary-foreground/10 p-1">
            {ROLES.map((role) => {
              const isActive = role.to === active;
              const Icon = role.icon;
              return (
                <Link
                  key={role.to}
                  to={role.to}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-gold",
                    isActive
                      ? "bg-gold text-gold-foreground shadow"
                      : "text-primary-foreground/80 hover:bg-primary-foreground/10 hover:text-primary-foreground",
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {role.label}
                  {role.to === "/admin" && pending > 0 ? (
                    <span
                      className={cn(
                        "rounded-full px-1.5 text-xs font-bold",
                        isActive ? "bg-navy-deep text-primary-foreground" : "bg-gold text-gold-foreground",
                      )}
                      aria-label={`${pending} pending`}
                    >
                      {pending}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-navy-deep text-primary-foreground">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <LighthouseMark className="size-9 shrink-0 rounded-lg ring-1 ring-primary-foreground/20" />
          <div className="min-w-0">
            <p className="font-display text-lg font-semibold">
              Rural Entrepreneur Opportunity Portal
            </p>
            <p className="mt-1 max-w-xl text-sm text-primary-foreground/70">
              Interactive prototype. All businesses and jobs are sample data kept in this browser
              only — nothing is sent anywhere.
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          className="shrink-0 border-gold/60 bg-transparent text-primary-foreground hover:bg-gold hover:text-gold-foreground"
          onClick={() => {
            reopActions.reset();
            toast.success("Demo data reset", {
              description: "Back to 5 approved jobs and 2 pending submissions.",
            });
          }}
        >
          <RotateCcw aria-hidden="true" />
          Reset Demo Data
        </Button>
      </div>
    </footer>
  );
}
