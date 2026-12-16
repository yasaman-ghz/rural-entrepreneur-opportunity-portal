import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Banknote, Briefcase, Clock, Copy, Download, MapPin, Rss } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/reop/ui";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  FEED_PATH,
  buildXmlFeed,
  formatDate,
  publishedJobs,
  type Business,
  type Job,
} from "@/lib/reop-data";
import { useOrigin, useReopState } from "@/lib/reop-store";

const DESCRIPTION =
  "See how approved REOP jobs flow into an open XML job feed for Jooble and Adzuna and into Google for Jobs results.";

export const Route = createFileRoute("/syndication")({
  head: () => ({
    meta: [
      { title: "Syndication Feed Preview — REOP" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Syndication Feed Preview — REOP" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SyndicationPreview,
});

const TOKEN = /(<!\[CDATA\[[\s\S]*?\]\]>|<[^>]+>)/;

function XmlLine({ line }: { line: string }) {
  const parts = line.split(TOKEN).filter((part) => part !== "");
  return (
    <span className="block">
      {parts.map((part, index) => {
        if (part.startsWith("<![CDATA[")) {
          return (
            <span key={index}>
              <span className="text-primary-foreground/40">{"<![CDATA["}</span>
              <span className="text-primary-foreground">{part.slice(9, -3)}</span>
              <span className="text-primary-foreground/40">{"]]>"}</span>
            </span>
          );
        }
        if (part.startsWith("<")) {
          return (
            <span key={index} className="text-gold">
              {part}
            </span>
          );
        }
        return (
          <span key={index} className="text-primary-foreground">
            {part}
          </span>
        );
      })}
    </span>
  );
}

function SyndicationPreview() {
  const state = useReopState();
  const origin = useOrigin();
  const jobs = publishedJobs(state);
  const xml = buildXmlFeed(state, origin);
  const newest = jobs[0];
  const updated = newest ? (newest.reviewedAt ?? newest.postedAt) : "";
  const businessOf = (job: Job) => state.businesses.find((b) => b.id === job.businessId);

  const copyXml = async () => {
    try {
      await navigator.clipboard.writeText(xml);
      toast.success("XML feed copied");
    } catch {
      toast.error("Copying isn't available in this browser");
    }
  };

  const downloadXml = () => {
    const url = URL.createObjectURL(new Blob([xml], { type: "application/xml" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "jobs.xml";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Syndication Feed"
        title="Post Once, Reach Everywhere"
        description="Every job an admin approves is added to the open XML job feed and to Google for Jobs structured data automatically — no extra work for the employer."
      />

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)] md:items-stretch">
          <FlowCard
            step="1"
            title="Approved on REOP"
            text={`${jobs.length} ${jobs.length === 1 ? "job is" : "jobs are"} live in the Public Job Directory.`}
          />
          <FlowArrow />
          <FlowCard
            step="2"
            title="Open XML Job Feed"
            text={`Published at ${FEED_PATH}${updated ? `, last updated ${formatDate(updated)} at ${updated.slice(11, 16)} UTC` : ""}.`}
          />
          <FlowArrow />
          <FlowCard
            step="3"
            title="Partner job sites"
            text="Jooble and Adzuna read the feed; Google for Jobs reads each job page."
          />
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <section className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-2xl font-semibold text-primary">
                <Rss className="size-5 text-gold-strong" aria-hidden="true" />
                Open XML Job Feed
              </h2>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={copyXml}>
                  <Copy aria-hidden="true" />
                  Copy
                </Button>
                <Button variant="outline" size="sm" onClick={downloadXml}>
                  <Download aria-hidden="true" />
                  Download
                </Button>
              </div>
            </div>
            <div className="mt-4 overflow-hidden rounded-2xl border border-navy bg-navy-deep shadow-lift">
              <div className="flex items-center justify-between gap-3 border-b border-primary-foreground/10 px-4 py-2.5">
                <code className="min-w-0 truncate text-xs text-primary-foreground/80">
                  GET {origin}
                  {FEED_PATH}
                </code>
                <span
                  className="shrink-0 rounded-full bg-gold px-2 py-0.5 text-xs font-bold text-gold-foreground"
                  data-testid="feed-count"
                >
                  {jobs.length} jobs
                </span>
              </div>
              <pre
                className="max-h-[44rem] overflow-auto p-4 text-xs leading-relaxed"
                aria-label="XML job feed"
                data-testid="xml-feed"
              >
                <code>
                  {xml.split("\n").map((line, index) => (
                    <XmlLine key={index} line={line} />
                  ))}
                </code>
              </pre>
            </div>
          </section>

          <section className="min-w-0">
            <h2 className="text-2xl font-semibold text-primary">How job seekers see it</h2>
            <Tabs defaultValue="google" className="mt-4">
              <TabsList>
                <TabsTrigger value="google">Google for Jobs</TabsTrigger>
                <TabsTrigger value="aggregators">Jooble / Adzuna</TabsTrigger>
              </TabsList>
              <TabsContent value="google" className="mt-4">
                <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
                  <div className="flex items-center gap-2 rounded-full border border-input px-4 py-2.5 text-sm text-muted-foreground">
                    <span className="font-display text-base font-semibold text-primary">G</span>
                    jobs in rural Nova Scotia
                  </div>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Jobs · {jobs.length} results
                  </p>
                  <ul className="mt-2 divide-y divide-border">
                    {jobs.map((job, index) => (
                      <GoogleCard
                        key={job.id}
                        job={job}
                        business={businessOf(job)}
                        newest={index === 0}
                      />
                    ))}
                  </ul>
                </div>
              </TabsContent>
              <TabsContent value="aggregators" className="mt-4">
                <ul className="space-y-3">
                  {jobs.map((job) => (
                    <li
                      key={job.id}
                      className="rounded-xl border border-border bg-card p-4 shadow-card"
                    >
                      <p className="text-lg font-semibold text-primary">{job.title}</p>
                      <p className="text-sm font-medium text-success">{job.compensation}</p>
                      <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                        {job.description.split("\n")[0] ?? ""}
                      </p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {businessOf(job)?.name ?? "Rural business"} · {job.community}, NS ·{" "}
                        {job.type} · via REOP feed
                      </p>
                    </li>
                  ))}
                </ul>
              </TabsContent>
            </Tabs>
            <p className="mt-4 text-sm text-muted-foreground">
              These previews are illustrations of how partner sites typically display feed jobs, not
              live results from those sites.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

function FlowCard({ step, title, text }: { step: string; title: string; text: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-card">
      <span className="flex size-8 items-center justify-center rounded-full bg-gold font-display text-sm font-bold text-gold-foreground">
        {step}
      </span>
      <h2 className="mt-3 text-lg font-semibold text-primary">{title}</h2>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
    </div>
  );
}

function FlowArrow() {
  return (
    <div className="hidden items-center text-gold-strong md:flex" aria-hidden="true">
      <ArrowRight className="size-6" />
    </div>
  );
}

function GoogleCard({
  job,
  business,
  newest,
}: {
  job: Job;
  business: Business | undefined;
  newest: boolean;
}) {
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 py-4">
      <span className="flex size-10 items-center justify-center rounded-lg bg-secondary font-display text-lg font-semibold text-primary">
        {(business?.name ?? "R").charAt(0)}
      </span>
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2 font-semibold text-primary">
          {job.title}
          {newest ? (
            <span className="rounded-full bg-gold-soft px-2 py-0.5 text-[11px] font-semibold text-gold-strong">
              Newest
            </span>
          ) : null}
        </p>
        <p className="text-sm text-foreground">{business?.name ?? "Rural business"}</p>
        <p className="flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="size-3.5" aria-hidden="true" />
          {job.community}, NS · via REOP
        </p>
        <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-1">
            <Clock className="size-3.5" aria-hidden="true" />
            {formatDate(job.postedAt)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-1">
            <Briefcase className="size-3.5" aria-hidden="true" />
            {job.type}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-1">
            <Banknote className="size-3.5" aria-hidden="true" />
            {job.compensation}
          </span>
        </div>
      </div>
    </li>
  );
}
