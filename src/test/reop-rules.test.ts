import { describe, expect, it } from "vitest";

import {
  EMPLOYER_BUSINESS_ID,
  SEED_STATE,
  approveJob,
  buildXmlFeed,
  publishedJobs,
  rejectJob,
  submitJob,
  type NewJobInput,
} from "@/lib/reop-data";

const NOW = "2026-12-16T12:00:00.000Z";
const input: NewJobInput = {
  title: "Sunset Cruise Host",
  businessId: EMPLOYER_BUSINESS_ID,
  community: "Lunenburg",
  region: "South Shore",
  sector: "Tourism & Recreation",
  type: "Seasonal",
  compensation: "$20 per hour",
  description: "Host evening sailings.",
};

describe("REOP moderation rules", () => {
  it("seeds 5 approved jobs and 2 pending jobs", () => {
    expect(SEED_STATE.jobs.filter((j) => j.status === "Approved")).toHaveLength(5);
    expect(SEED_STATE.jobs.filter((j) => j.status === "Pending")).toHaveLength(2);
  });

  it("shows only approved jobs in the public directory", () => {
    const published = publishedJobs(SEED_STATE);
    expect(published).toHaveLength(5);
    expect(published.every((j) => j.status === "Approved")).toBe(true);
  });

  it("adds a newly posted job as Pending and keeps it out of the directory and feed", () => {
    const next = submitJob(SEED_STATE, input, "job-new", NOW);
    expect(next.jobs.find((j) => j.id === "job-new")?.status).toBe("Pending");
    expect(publishedJobs(next).some((j) => j.id === "job-new")).toBe(false);
    expect(buildXmlFeed(next, "https://x.test")).not.toContain("Sunset Cruise Host");
  });

  it("publishes an approved job to the directory and the XML feed", () => {
    const next = approveJob(submitJob(SEED_STATE, input, "job-new", NOW), "job-new", NOW);
    expect(publishedJobs(next)[0]?.id).toBe("job-new");
    const xml = buildXmlFeed(next, "https://x.test");
    expect(xml).toContain("Sunset Cruise Host");
    expect(xml).toContain("<jobcount>6</jobcount>");
  });

  it("marks a rejected job Rejected with the admin's feedback and keeps it unpublished", () => {
    const next = rejectJob(SEED_STATE, "job-booking-coordinator-lunenburg", "  Add the hours.  ", NOW);
    const job = next.jobs.find((j) => j.id === "job-booking-coordinator-lunenburg");
    expect(job?.status).toBe("Rejected");
    expect(job?.feedback).toBe("Add the hours.");
    expect(publishedJobs(next)).toHaveLength(5);
  });

  it("does not reject without a reason", () => {
    const next = rejectJob(SEED_STATE, "job-booking-coordinator-lunenburg", "   ", NOW);
    expect(next.jobs.find((j) => j.id === "job-booking-coordinator-lunenburg")?.status).toBe(
      "Pending",
    );
  });
});
