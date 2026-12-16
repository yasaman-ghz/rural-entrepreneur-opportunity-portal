import { createFileRoute, Link } from "@tanstack/react-router";
import { Fragment, useState, type FormEvent } from "react";
import { ExternalLink, Mail, MapPin, Phone, PlusCircle } from "lucide-react";
import { toast } from "sonner";

import {
  PageHeader,
  SelectField,
  StatusBadge,
  VerifiedBadge,
  fieldClass,
} from "@/components/reop/ui";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  COMMUNITIES,
  COMMUNITY_REGION,
  EMPLOYER_BUSINESS_ID,
  JOB_TYPES,
  REGIONS,
  SECTORS,
  formatDate,
  type Community,
  type JobStatus,
  type JobType,
  type Region,
  type Sector,
} from "@/lib/reop-data";
import { reopActions, useReopState } from "@/lib/reop-store";

const DESCRIPTION =
  "Post a job once from the REOP Employer Portal and track its review status from Pending to Approved.";

export const Route = createFileRoute("/employer")({
  head: () => ({
    meta: [
      { title: "Employer Portal — REOP" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Employer Portal — REOP" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: EmployerPortal,
});

const STATUS_ORDER: JobStatus[] = ["Pending", "Approved", "Rejected"];

interface FormState {
  title: string;
  community: Community;
  region: Region;
  sector: Sector;
  type: JobType;
  compensation: string;
  description: string;
}

function pick<T extends string>(options: readonly T[], value: string, fallback: T): T {
  return options.find((option) => option === value) ?? fallback;
}

function EmployerPortal() {
  const state = useReopState();
  const business = state.businesses.find((b) => b.id === EMPLOYER_BUSINESS_ID);
  const jobs = state.jobs.filter((job) => job.businessId === EMPLOYER_BUSINESS_ID);

  const blank: FormState = {
    title: "",
    community: business?.community ?? "Lunenburg",
    region: business?.region ?? "South Shore",
    sector: business?.sector ?? "Tourism & Recreation",
    type: "Seasonal",
    compensation: "",
    description: "",
  };
  const [form, setForm] = useState<FormState>(blank);
  const [error, setError] = useState("");

  if (!business) return null;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const title = form.title.trim();
    const compensation = form.compensation.trim();
    const description = form.description.trim();
    if (!title || !compensation || !description) {
      setError("Please fill in the job title, compensation and description.");
      return;
    }
    setError("");
    reopActions.submitJob({ ...form, title, compensation, description, businessId: business.id });
    setForm(blank);
    toast.success("Job submitted for review", {
      description: `"${title}" is now Pending in your dashboard and in the Admin queue.`,
    });
  };

  return (
    <div>
      <PageHeader
        eyebrow="Employer Portal"
        title={`Welcome back, ${business.name}`}
        description="Post a job once. After REOP review it appears in the public directory and on partner job sites."
      >
        <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-sm font-medium text-secondary-foreground">
          Signed in as demo employer
        </span>
      </PageHeader>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 pt-8 sm:px-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <section
          aria-label="Company profile"
          className="self-start overflow-hidden rounded-2xl border border-border bg-card shadow-card"
        >
          <div className="bg-primary px-6 py-5 text-primary-foreground">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
              Company profile
            </p>
            <h2 className="mt-1 text-2xl font-semibold">{business.name}</h2>
            <p className="mt-1 text-sm text-primary-foreground/75">
              {business.community}, NS · Est. {business.founded}
            </p>
          </div>
          <div className="space-y-4 p-6">
            <VerifiedBadge verified={business.verified} />
            <p className="text-sm leading-relaxed text-muted-foreground">{business.about}</p>
            <dl className="space-y-2.5 text-sm">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold-strong" aria-hidden="true" />
                <dd>{business.address}</dd>
              </div>
              <div className="flex items-start gap-2">
                <Phone className="mt-0.5 size-4 shrink-0 text-gold-strong" aria-hidden="true" />
                <dd>{business.phone}</dd>
              </div>
              <div className="flex items-start gap-2">
                <Mail className="mt-0.5 size-4 shrink-0 text-gold-strong" aria-hidden="true" />
                <dd className="min-w-0 break-words">{business.email}</dd>
              </div>
            </dl>
            <dl className="grid grid-cols-3 gap-2 border-t border-border pt-4 text-center">
              {STATUS_ORDER.map((status) => (
                <div key={status} className="rounded-lg bg-muted px-2 py-3">
                  <dd className="font-display text-2xl font-semibold text-primary">
                    {jobs.filter((job) => job.status === status).length}
                  </dd>
                  <dt className="text-xs text-muted-foreground">{status}</dt>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8">
          <h2 className="flex items-center gap-2 text-2xl font-semibold text-primary">
            <PlusCircle className="size-6 text-gold-strong" aria-hidden="true" />
            Post a New Job
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            New postings start as Pending and go live once a REOP moderator approves them.
          </p>
          <form onSubmit={onSubmit} className="mt-6 space-y-5" noValidate>
            <div>
              <Label htmlFor="job-title">Job title</Label>
              <input
                id="job-title"
                maxLength={120}
                placeholder="e.g. Sunset Cruise Host"
                value={form.title}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
                className={`${fieldClass} mt-1.5`}
              />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <SelectField
                id="job-community"
                label="Community"
                value={form.community}
                onChange={(value) => {
                  const community = pick(COMMUNITIES, value, form.community);
                  setForm({ ...form, community, region: COMMUNITY_REGION[community] });
                }}
                options={COMMUNITIES}
              />
              <SelectField
                id="job-region"
                label="Region"
                value={form.region}
                onChange={(value) => setForm({ ...form, region: pick(REGIONS, value, form.region) })}
                options={REGIONS}
              />
              <SelectField
                id="job-sector"
                label="Sector"
                value={form.sector}
                onChange={(value) => setForm({ ...form, sector: pick(SECTORS, value, form.sector) })}
                options={SECTORS}
              />
              <SelectField
                id="job-type"
                label="Job type"
                value={form.type}
                onChange={(value) => setForm({ ...form, type: pick(JOB_TYPES, value, form.type) })}
                options={JOB_TYPES}
              />
            </div>
            <div>
              <Label htmlFor="job-compensation">Compensation</Label>
              <input
                id="job-compensation"
                maxLength={120}
                placeholder="e.g. $20 per hour, plus tips"
                value={form.compensation}
                onChange={(event) => setForm({ ...form, compensation: event.target.value })}
                className={`${fieldClass} mt-1.5`}
              />
            </div>
            <div>
              <Label htmlFor="job-description">Description</Label>
              <textarea
                id="job-description"
                rows={6}
                maxLength={4000}
                placeholder="Describe the role, the schedule and what you're looking for."
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                className={`${fieldClass} mt-1.5 h-auto py-2.5`}
              />
            </div>
            {error ? (
              <p role="alert" className="text-sm font-medium text-destructive">
                {error}
              </p>
            ) : null}
            <Button type="submit" variant="gold" size="lg" className="h-12 px-8 text-base">
              Submit for review
            </Button>
          </form>
        </section>
      </div>

      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        <h2 className="text-2xl font-semibold text-primary">Employer Dashboard</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Every job {business.name} has posted, grouped by review status.
        </p>
        <div className="mt-5 overflow-hidden rounded-2xl border border-border bg-card shadow-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Job</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Posted</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {STATUS_ORDER.map((status) => {
                const rows = jobs.filter((job) => job.status === status);
                return (
                  <Fragment key={status}>
                    <TableRow className="bg-muted hover:bg-muted">
                      <TableCell colSpan={5} className="py-2.5">
                        <span className="flex items-center gap-3">
                          <StatusBadge status={status} />
                          <span className="text-xs font-medium text-muted-foreground">
                            {rows.length} {rows.length === 1 ? "job" : "jobs"}
                          </span>
                        </span>
                      </TableCell>
                    </TableRow>
                    {rows.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="py-4 text-sm text-muted-foreground">
                          No {status.toLowerCase()} jobs.
                        </TableCell>
                      </TableRow>
                    ) : (
                      rows.map((job) => (
                        <TableRow key={job.id}>
                          <TableCell className="min-w-56 py-4 align-top">
                            <p className="font-semibold text-primary">{job.title}</p>
                            <p className="text-sm text-muted-foreground">{job.compensation}</p>
                            {job.status === "Rejected" && job.feedback ? (
                              <p className="mt-2 rounded-lg border border-destructive/30 bg-destructive-soft px-3 py-2 text-sm text-foreground">
                                <span className="font-semibold text-destructive">
                                  Admin feedback:
                                </span>{" "}
                                {job.feedback}
                              </p>
                            ) : null}
                            {job.status === "Approved" ? (
                              <Link
                                to="/jobs/$id"
                                params={{ id: job.id }}
                                className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-gold-strong hover:underline"
                              >
                                View live posting
                                <ExternalLink className="size-3.5" aria-hidden="true" />
                              </Link>
                            ) : null}
                          </TableCell>
                          <TableCell className="align-top">
                            {job.community}
                            <span className="block text-xs text-muted-foreground">
                              {job.region}
                            </span>
                          </TableCell>
                          <TableCell className="align-top">{job.type}</TableCell>
                          <TableCell className="whitespace-nowrap align-top">
                            {formatDate(job.postedAt)}
                          </TableCell>
                          <TableCell className="align-top">
                            <StatusBadge status={job.status} />
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </Fragment>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </section>
    </div>
  );
}
