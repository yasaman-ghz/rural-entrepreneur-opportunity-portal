import { Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, Banknote, MapPin } from "lucide-react";

import { formatDate, type Business, type Job } from "@/lib/reop-data";
import { Chip } from "./ui";

export function JobCard({ job, business }: { job: Job; business: Business | undefined }) {
  return (
    <Link
      to="/jobs/$id"
      params={{ id: job.id }}
      className="group flex h-full flex-col rounded-xl border border-border bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-lift focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-xl font-semibold leading-snug text-primary group-hover:text-navy-deep">
            {job.title}
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
            <span className="truncate">{business?.name ?? "Rural business"}</span>
            {business?.verified ? (
              <BadgeCheck className="size-4 shrink-0 text-gold" aria-label="Verified business" />
            ) : null}
          </p>
        </div>
        <Chip className="shrink-0 bg-primary text-primary-foreground">{job.type}</Chip>
      </div>
      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
        {job.description.split("\n")[0] ?? ""}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Chip>
          <MapPin className="size-3.5" aria-hidden="true" />
          {job.community} · {job.region}
        </Chip>
        <Chip>{job.sector}</Chip>
      </div>
      <div className="mt-5 flex-1" />
      <div className="flex items-end justify-between gap-3 border-t border-border pt-4 text-sm">
        <p className="flex min-w-0 items-center gap-1.5 font-semibold text-foreground">
          <Banknote className="size-4 shrink-0 text-gold-strong" aria-hidden="true" />
          <span className="truncate">{job.compensation}</span>
        </p>
        <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
          Posted {formatDate(job.postedAt)}
          <ArrowRight
            className="size-4 text-gold-strong transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  );
}
