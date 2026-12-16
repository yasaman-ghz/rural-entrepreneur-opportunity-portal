import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowLeft,
  Banknote,
  Braces,
  Building2,
  CalendarDays,
  ChevronDown,
  CircleCheck,
  MapPin,
  Send,
} from "lucide-react";

import { Chip, JobDescription, VerifiedBadge, fieldClass } from "@/components/reop/ui";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  SEED_STATE,
  buildJobPostingJsonLd,
  formatDate,
  publishedJobs,
  type Business,
  type Job,
} from "@/lib/reop-data";
import { useOrigin, useReopState } from "@/lib/reop-store";

export const Route = createFileRoute("/jobs/$id")({
  head: ({ params }) => {
    const job = SEED_STATE.jobs.find((j) => j.id === params.id && j.status === "Approved");
    const business = job ? SEED_STATE.businesses.find((b) => b.id === job.businessId) : undefined;
    const title = job
      ? `${job.title} in ${job.community}, NS — REOP`
      : "Job posting — REOP Rural Nova Scotia Jobs";
    const description = job
      ? `${job.type} ${job.sector} job with ${business?.name ?? "a rural business"} in ${job.community}, Nova Scotia. ${job.compensation}.`
      : "A job posting on the Rural Entrepreneur Opportunity Portal for rural and coastal Nova Scotia.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: JobDetail,
});

function JobDetail() {
  const { id } = Route.useParams();
  const state = useReopState();
  const job = state.jobs.find((j) => j.id === id);

  if (!job || job.status !== "Approved") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
        <h1 className="text-3xl font-semibold text-primary">This job isn't published</h1>
        <p className="mt-3 text-muted-foreground">
          {job
            ? "This posting is still waiting on moderation or was not approved, so it isn't shown to job seekers."
            : "We couldn't find that job posting. It may have been removed."}
        </p>
        <Button asChild variant="gold" className="mt-6">
          <Link to="/">Browse open jobs</Link>
        </Button>
      </div>
    );
  }

  const business = state.businesses.find((b) => b.id === job.businessId);
  const others = publishedJobs(state).filter((j) => j.id !== job.id);
  const nearby = others.filter((j) => j.community === job.community);
  const elsewhere = others.filter((j) => j.community !== job.community).slice(0, 3);

  return (
    <div>
      <div className="bg-navy-deep text-primary-foreground">
        <div className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-foreground/75 hover:text-gold"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            All jobs
          </Link>
          <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="min-w-0">
              <h1 className="text-3xl font-semibold leading-tight sm:text-5xl">{job.title}</h1>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="flex items-center gap-1.5 text-lg font-medium">
                  <Building2 className="size-5 text-gold" aria-hidden="true" />
                  {business?.name ?? "Rural business"}
                </span>
                {business ? <VerifiedBadge verified={business.verified} /> : null}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Chip className="bg-primary-foreground/10 text-primary-foreground">
                  <MapPin className="size-3.5" aria-hidden="true" />
                  {job.community}, NS · {job.region}
                </Chip>
                <Chip className="bg-primary-foreground/10 text-primary-foreground">
                  {job.sector}
                </Chip>
                <Chip className="bg-gold text-gold-foreground">{job.type}</Chip>
                <Chip className="bg-primary-foreground/10 text-primary-foreground">
                  <CalendarDays className="size-3.5" aria-hidden="true" />
                  Posted {formatDate(job.postedAt)}
                </Chip>
              </div>
            </div>
            <div className="shrink-0">
              <ApplyDialog job={job} business={business} />
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 pt-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          <section className="rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8">
            <h2 className="text-2xl font-semibold text-primary">About this job</h2>
            <div className="mt-4">
              <JobDescription text={job.description} />
            </div>
          </section>

          <section className="rounded-2xl border border-gold/40 bg-gold-soft p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-primary">
              <Banknote className="size-5 text-gold-strong" aria-hidden="true" />
              Compensation
            </h2>
            <p className="mt-2 text-xl font-semibold text-foreground">{job.compensation}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {job.type} position · {job.sector}
            </p>
          </section>

          <JsonLdPanel job={job} business={business} />
        </div>

        <aside className="space-y-6">
          {business ? (
            <section className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <h2 className="text-lg font-semibold text-primary">{business.name}</h2>
              <VerifiedBadge verified={business.verified} className="mt-2" />
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{business.about}</p>
              <p className="mt-3 flex items-start gap-1.5 text-sm text-foreground">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold-strong" aria-hidden="true" />
                {business.address}
              </p>
            </section>
          ) : null}

          <section className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <h2 className="text-lg font-semibold text-primary">More Jobs in {job.community}</h2>
            {nearby.length > 0 ? (
              <ul className="mt-3 divide-y divide-border">
                {nearby.map((other) => (
                  <SidebarJob key={other.id} job={other} business={findName(state.businesses, other)} />
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                No other open jobs in {job.community} right now.
              </p>
            )}
            {nearby.length === 0 && elsewhere.length > 0 ? (
              <>
                <h3 className="mt-5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Elsewhere in rural Nova Scotia
                </h3>
                <ul className="mt-1 divide-y divide-border">
                  {elsewhere.map((other) => (
                    <SidebarJob
                      key={other.id}
                      job={other}
                      business={findName(state.businesses, other)}
                    />
                  ))}
                </ul>
              </>
            ) : null}
          </section>
        </aside>
      </div>
    </div>
  );
}

function findName(businesses: Business[], job: Job): string {
  return businesses.find((b) => b.id === job.businessId)?.name ?? "Rural business";
}

function SidebarJob({ job, business }: { job: Job; business: string }) {
  return (
    <li>
      <Link
        to="/jobs/$id"
        params={{ id: job.id }}
        className="group block py-3 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="block font-semibold text-primary group-hover:text-gold-strong">
          {job.title}
        </span>
        <span className="mt-0.5 block text-sm text-muted-foreground">
          {business} · {job.community} · {job.type}
        </span>
      </Link>
    </li>
  );
}

function JsonLdPanel({ job, business }: { job: Job; business: Business | undefined }) {
  const origin = useOrigin();
  const [open, setOpen] = useState(false);
  const json = JSON.stringify(buildJobPostingJsonLd(job, business, origin), null, 2);
  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className="rounded-2xl border border-border bg-card p-4 shadow-card"
    >
      <CollapsibleTrigger className="flex w-full items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-left focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Braces className="size-4" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-primary">
              View Google for Jobs JSON-LD Schema
            </span>
            <span className="block text-xs text-muted-foreground">
              The structured data search engines read from this page
            </span>
          </span>
        </span>
        <ChevronDown
          className={`size-5 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <pre className="mt-3 max-h-96 overflow-auto rounded-xl bg-navy-deep p-4 text-xs leading-relaxed text-primary-foreground/90">
          <code>{`<script type="application/ld+json">\n${json}\n</script>`}</code>
        </pre>
      </CollapsibleContent>
    </Collapsible>
  );
}

function ApplyDialog({ job, business }: { job: Job; business: Business | undefined }) {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setSent(false);
      setName("");
      setEmail("");
      setMessage("");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="gold" size="lg" className="h-12 px-8 text-base">
          <Send aria-hidden="true" />
          Apply Now
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        {sent ? (
          <div className="py-4 text-center">
            <CircleCheck className="mx-auto size-12 text-success" aria-hidden="true" />
            <DialogTitle className="mt-4 text-2xl text-primary">Application sent</DialogTitle>
            <DialogDescription className="mt-2">
              Thanks, {name.trim()}. {business?.name ?? "The employer"} will reply to {email.trim()}{" "}
              about the {job.title} position. This is a demo, so no message was actually sent.
            </DialogDescription>
            <Button className="mt-6" onClick={() => onOpenChange(false)}>
              Done
            </Button>
          </div>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setSent(true);
            }}
          >
            <DialogHeader>
              <DialogTitle className="text-2xl text-primary">Apply for {job.title}</DialogTitle>
              <DialogDescription>
                {business?.name ?? "Rural business"} · {job.community}, NS
              </DialogDescription>
            </DialogHeader>
            <div className="mt-5 space-y-4">
              <div>
                <Label htmlFor="apply-name">Full name</Label>
                <input
                  id="apply-name"
                  required
                  maxLength={100}
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className={`${fieldClass} mt-1.5`}
                />
              </div>
              <div>
                <Label htmlFor="apply-email">Email</Label>
                <input
                  id="apply-email"
                  type="email"
                  required
                  maxLength={255}
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className={`${fieldClass} mt-1.5`}
                />
              </div>
              <div>
                <Label htmlFor="apply-message">Why are you a good fit?</Label>
                <textarea
                  id="apply-message"
                  required
                  maxLength={1000}
                  rows={4}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  className={`${fieldClass} mt-1.5 h-auto py-2.5`}
                />
              </div>
            </div>
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="gold">
                Send application
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
