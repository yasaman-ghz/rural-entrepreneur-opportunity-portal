import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { BadgeCheck, Megaphone, Search, Share2, X } from "lucide-react";

import heroAsset from "@/assets/hero-coast.jpg.asset.json";
import { JobCard } from "@/components/reop/job-card";
import { SelectField } from "@/components/reop/ui";
import { Button } from "@/components/ui/button";
import {
  COMMUNITIES,
  JOB_TYPES,
  REGIONS,
  SECTORS,
  filterJobs,
  publishedJobs,
  type JobFilters,
} from "@/lib/reop-data";
import { useReopState } from "@/lib/reop-store";

const FILTER_KEYS = ["q", "region", "community", "sector", "type"] as const;
const DESCRIPTION =
  "Search approved seasonal, full-time and part-time jobs from verified rural and coastal Nova Scotia businesses.";

// The home route's share image is the harbour photo when it has a full web address.
const shareImage = heroAsset.url.startsWith("https://")
  ? [
      { property: "og:image", content: heroAsset.url },
      { name: "twitter:image", content: heroAsset.url },
    ]
  : [];

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): JobFilters => {
    const out: JobFilters = {};
    for (const key of FILTER_KEYS) {
      const value = search[key];
      if (typeof value === "string" && value) out[key] = value;
    }
    return out;
  },
  head: () => ({
    meta: [
      { title: "Rural Nova Scotia Jobs — REOP Public Job Directory" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Rural Nova Scotia Jobs — REOP Public Job Directory" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...shareImage,
    ],
  }),
  component: Index,
});

const STEPS = [
  {
    icon: Megaphone,
    title: "Post once",
    text: "A rural business writes one job posting in the Employer Portal.",
  },
  {
    icon: BadgeCheck,
    title: "Reviewed locally",
    text: "REOP moderators verify the business and approve the posting.",
  },
  {
    icon: Share2,
    title: "Reach everywhere",
    text: "It goes live here and flows to Google for Jobs, Jooble and Adzuna.",
  },
];

function Index() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const state = useReopState();
  const [query, setQuery] = useState(search.q ?? "");

  const published = publishedJobs(state);
  const results = filterJobs(published, state.businesses, { ...search, q: query });
  const hasFilters = FILTER_KEYS.some((key) => (key === "q" ? query : search[key]));
  const communities = new Set(published.map((job) => job.community)).size;

  const setFilter = (key: (typeof FILTER_KEYS)[number], value: string) => {
    void navigate({
      to: ".",
      search: (prev) => {
        const next: JobFilters = { ...prev };
        if (value) next[key] = value;
        else delete next[key];
        return next;
      },
      replace: true,
      resetScroll: false,
    });
  };

  const clearAll = () => {
    setQuery("");
    void navigate({ to: ".", search: {}, replace: true, resetScroll: false });
  };

  return (
    <div>
      <section className="relative isolate overflow-hidden bg-navy-deep text-primary-foreground">
        <img
          src={heroAsset.url}
          alt=""
          fetchPriority="high"
          width={1792}
          height={1008}
          className="absolute inset-0 -z-20 size-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-navy-deep via-navy-deep/85 to-navy-deep/25" />
        <div className="mx-auto max-w-7xl px-4 pb-28 pt-16 sm:px-6 sm:pt-20 lg:pb-32">
          <p className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-navy-deep/60 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            Rural &amp; coastal Nova Scotia
          </p>
          <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.05] sm:text-6xl">
            Post Once, Reach Everywhere
            <span className="mt-3 block text-2xl font-medium text-gold sm:text-3xl">
              Connecting Rural Nova Scotia Talent
            </span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-primary-foreground/85">
            One portal for wharves, farms, inns and workshops from Yarmouth to Cape Breton. Local
            businesses post a job once, and it reaches job seekers here and on the big job search
            sites.
          </p>
          <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
            {[
              { label: "Open jobs", value: published.length },
              { label: "Communities hiring", value: communities },
              {
                label: "Verified businesses",
                value: state.businesses.filter((b) => b.verified).length,
              },
            ].map((stat) => (
              <div key={stat.label}>
                <dd className="font-display text-3xl font-semibold text-primary-foreground">
                  {stat.value}
                </dd>
                <dt className="text-sm text-primary-foreground/70">{stat.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-label="Find a job" className="mx-auto -mt-16 max-w-7xl px-4 sm:px-6">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-lift sm:p-6">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search jobs"
              placeholder="Search by job title, business or keyword…"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setFilter("q", event.target.value.trim());
              }}
              className="h-14 w-full rounded-xl border border-input bg-background pl-12 pr-4 text-base text-foreground placeholder:text-muted-foreground focus-visible:border-gold focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/40"
            />
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <SelectField
              id="filter-region"
              label="Region"
              placeholder="All regions"
              value={search.region ?? ""}
              onChange={(value) => setFilter("region", value)}
              options={REGIONS}
            />
            <SelectField
              id="filter-community"
              label="Community"
              placeholder="All communities"
              value={search.community ?? ""}
              onChange={(value) => setFilter("community", value)}
              options={COMMUNITIES}
            />
            <SelectField
              id="filter-sector"
              label="Industry Sector"
              placeholder="All sectors"
              value={search.sector ?? ""}
              onChange={(value) => setFilter("sector", value)}
              options={SECTORS}
            />
            <SelectField
              id="filter-type"
              label="Type"
              placeholder="All types"
              value={search.type ?? ""}
              onChange={(value) => setFilter("type", value)}
              options={JOB_TYPES}
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-semibold text-primary" aria-live="polite">
            {results.length} {results.length === 1 ? "job" : "jobs"}{" "}
            {hasFilters ? "match your search" : "open now"}
          </h2>
          {hasFilters ? (
            <Button variant="ghost" size="sm" onClick={clearAll}>
              <X aria-hidden="true" />
              Clear filters
            </Button>
          ) : null}
        </div>

        {results.length > 0 ? (
          <ul className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {results.map((job) => (
              <li key={job.id}>
                <JobCard job={job} business={state.businesses.find((b) => b.id === job.businessId)} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-input bg-card px-6 py-14 text-center">
            <h3 className="text-xl font-semibold text-primary">No jobs match that search</h3>
            <p className="mx-auto mt-2 max-w-md text-muted-foreground">
              Try a different community or sector, or clear the filters to see every open job.
            </p>
            <Button variant="gold" className="mt-5" onClick={clearAll}>
              Show all jobs
            </Button>
          </div>
        )}
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <h2 className="text-2xl font-semibold text-primary">How REOP works</h2>
        <ol className="mt-6 grid gap-5 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="rounded-xl border border-border bg-card p-5 shadow-card"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <step.icon className="size-5" aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-strong">
                  Step {index + 1}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-semibold text-primary">{step.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
