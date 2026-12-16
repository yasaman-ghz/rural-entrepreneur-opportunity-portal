import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Banknote, Check, Inbox, MapPin, X } from "lucide-react";
import { toast } from "sonner";

import { Chip, PageHeader, StatusBadge, VerifiedBadge, fieldClass } from "@/components/reop/ui";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { formatDate, type Job } from "@/lib/reop-data";
import { reopActions, useReopState } from "@/lib/reop-store";

const DESCRIPTION =
  "Review pending job submissions and verify registered rural businesses in the REOP moderation queue.";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Moderation Queue — REOP" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Admin Moderation Queue — REOP" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminModeration,
});

const QUICK_REASONS = [
  "Compensation details are missing or unclear.",
  "The description is too brief to publish.",
  "The business needs to be verified first.",
  "This looks like a duplicate of an existing posting.",
];

function AdminModeration() {
  const state = useReopState();
  const [rejecting, setRejecting] = useState<Job | null>(null);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState(false);

  const pending = state.jobs
    .filter((job) => job.status === "Pending")
    .sort((a, b) => a.postedAt.localeCompare(b.postedAt));
  const reviewed = state.jobs
    .filter((job) => job.status !== "Pending" && job.reviewedAt)
    .sort((a, b) => (b.reviewedAt ?? "").localeCompare(a.reviewedAt ?? ""))
    .slice(0, 6);
  const nameOf = (job: Job) =>
    state.businesses.find((b) => b.id === job.businessId)?.name ?? "Rural business";

  const stats = [
    { label: "Awaiting review", value: pending.length },
    { label: "Approved & live", value: state.jobs.filter((j) => j.status === "Approved").length },
    { label: "Rejected", value: state.jobs.filter((j) => j.status === "Rejected").length },
    { label: "Verified businesses", value: state.businesses.filter((b) => b.verified).length },
  ];

  const closeReject = () => {
    setRejecting(null);
    setReason("");
    setReasonError(false);
  };

  const confirmReject = () => {
    if (!rejecting) return;
    if (!reason.trim()) {
      setReasonError(true);
      return;
    }
    reopActions.rejectJob(rejecting.id, reason);
    toast.error(`"${rejecting.title}" rejected`, {
      description: "The employer sees your feedback on their dashboard.",
    });
    closeReject();
  };

  return (
    <div>
      <PageHeader
        eyebrow="Admin Moderation"
        title="Moderation Queue"
        description="Approve a submission to publish it to the Public Job Directory and the XML Syndication Feed, or send it back with feedback."
      />

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-xl border border-border bg-card p-4 shadow-card">
              <dd className="font-display text-3xl font-semibold text-primary">{stat.value}</dd>
              <dt className="mt-1 text-sm text-muted-foreground">{stat.label}</dt>
            </div>
          ))}
        </dl>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <section className="min-w-0">
            <h2 className="text-2xl font-semibold text-primary">
              Pending submissions ({pending.length})
            </h2>
            {pending.length === 0 ? (
              <div className="mt-5 rounded-2xl border border-dashed border-input bg-card px-6 py-14 text-center">
                <Inbox className="mx-auto size-10 text-muted-foreground" aria-hidden="true" />
                <h3 className="mt-3 text-xl font-semibold text-primary">The queue is clear</h3>
                <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
                  New jobs posted from the Employer Portal will appear here for review.
                </p>
              </div>
            ) : (
              <ul className="mt-5 space-y-5">
                {pending.map((job) => {
                  const business = state.businesses.find((b) => b.id === job.businessId);
                  return (
                    <li
                      key={job.id}
                      className="rounded-2xl border border-border bg-card p-6 shadow-card"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="text-xl font-semibold text-primary">{job.title}</h3>
                          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm font-medium text-muted-foreground">
                            {business?.name ?? "Rural business"}
                            {business ? <VerifiedBadge verified={business.verified} /> : null}
                          </p>
                        </div>
                        <StatusBadge status="Pending" />
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Chip>
                          <MapPin className="size-3.5" aria-hidden="true" />
                          {job.community} · {job.region}
                        </Chip>
                        <Chip>{job.sector}</Chip>
                        <Chip>{job.type}</Chip>
                        <Chip>
                          <Banknote className="size-3.5" aria-hidden="true" />
                          {job.compensation}
                        </Chip>
                      </div>
                      <p className="mt-4 line-clamp-4 whitespace-pre-line text-sm leading-relaxed text-foreground/85">
                        {job.description}
                      </p>
                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                        <p className="text-xs text-muted-foreground">
                          Submitted {formatDate(job.postedAt)}
                        </p>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            className="border-destructive/40 text-destructive hover:bg-destructive-soft hover:text-destructive"
                            aria-label={`Reject ${job.title}`}
                            onClick={() => setRejecting(job)}
                          >
                            <X aria-hidden="true" />
                            Reject
                          </Button>
                          <Button
                            variant="success"
                            aria-label={`Approve ${job.title}`}
                            onClick={() => {
                              reopActions.approveJob(job.id);
                              toast.success(`"${job.title}" approved`, {
                                description:
                                  "Now live in the Public Job Directory and the XML Syndication Feed.",
                              });
                            }}
                          >
                            <Check aria-hidden="true" />
                            Approve
                          </Button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            <h2 className="mt-10 text-2xl font-semibold text-primary">Recently reviewed</h2>
            <ul className="mt-4 divide-y divide-border rounded-2xl border border-border bg-card shadow-card">
              {reviewed.map((job) => (
                <li
                  key={job.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-primary">{job.title}</p>
                    <p className="truncate text-sm text-muted-foreground">
                      {nameOf(job)} · {job.community}
                      {job.feedback ? ` · “${job.feedback}”` : ""}
                    </p>
                  </div>
                  <StatusBadge status={job.status} />
                </li>
              ))}
            </ul>
          </section>

          <section className="self-start rounded-2xl border border-border bg-card shadow-card">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-xl font-semibold text-primary">Registered businesses</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Verified businesses show a badge on their job postings.
              </p>
            </div>
            <ul className="divide-y divide-border">
              {state.businesses.map((business) => (
                <li
                  key={business.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-4"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-primary">{business.name}</p>
                    <p className="truncate text-sm text-muted-foreground">
                      {business.community} · {business.sector}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Label
                      htmlFor={`verified-${business.id}`}
                      className="text-xs font-semibold text-muted-foreground"
                    >
                      Verified
                    </Label>
                    <Switch
                      id={`verified-${business.id}`}
                      aria-label={`Verified: ${business.name}`}
                      checked={business.verified}
                      onCheckedChange={(checked) =>
                        reopActions.setBusinessVerified(business.id, checked)
                      }
                      className="data-[state=checked]:bg-gold"
                    />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <Dialog open={rejecting !== null} onOpenChange={(open) => (open ? undefined : closeReject())}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-2xl text-primary">Reject this posting?</DialogTitle>
            <DialogDescription>
              {rejecting ? `${rejecting.title} — ${nameOf(rejecting)}. ` : ""}
              Tell the employer what to fix. They'll see this note on their dashboard.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {QUICK_REASONS.map((quick) => (
                <button
                  key={quick}
                  type="button"
                  onClick={() => {
                    setReason(quick);
                    setReasonError(false);
                  }}
                  className="rounded-full border border-input bg-background px-3 py-1.5 text-left text-xs font-medium text-foreground transition-colors hover:border-gold hover:bg-gold-soft"
                >
                  {quick}
                </button>
              ))}
            </div>
            <div>
              <Label htmlFor="reject-reason">Feedback reason</Label>
              <textarea
                id="reject-reason"
                rows={3}
                maxLength={500}
                value={reason}
                onChange={(event) => {
                  setReason(event.target.value);
                  setReasonError(false);
                }}
                className={`${fieldClass} mt-1.5 h-auto py-2.5`}
              />
              {reasonError ? (
                <p role="alert" className="mt-1.5 text-sm font-medium text-destructive">
                  Add a short reason so the employer knows what to change.
                </p>
              ) : null}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeReject}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmReject}>
              Reject with feedback
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
