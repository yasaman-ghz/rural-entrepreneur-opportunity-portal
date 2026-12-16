// REOP demo domain: types, seed data and the pure rules for moderating and syndicating jobs.
// Everything here is plain data and pure functions so it runs the same on the server and in tests.

export const REGIONS = [
  "South Shore",
  "Cape Breton Island",
  "Yarmouth & Acadian Shores",
  "Annapolis Valley",
  "Eastern Shore",
] as const;
export const COMMUNITIES = ["Lunenburg", "Yarmouth", "Antigonish", "Baddeck", "Wolfville"] as const;
export const SECTORS = [
  "Fisheries & Aquaculture",
  "Tourism & Recreation",
  "Agriculture",
  "Hospitality",
  "Regional Trades",
] as const;
export const JOB_TYPES = ["Seasonal", "Full-Time", "Part-Time"] as const;

export type Region = (typeof REGIONS)[number];
export type Community = (typeof COMMUNITIES)[number];
export type Sector = (typeof SECTORS)[number];
export type JobType = (typeof JOB_TYPES)[number];
export type JobStatus = "Pending" | "Approved" | "Rejected";

export const COMMUNITY_REGION: Record<Community, Region> = {
  Lunenburg: "South Shore",
  Yarmouth: "Yarmouth & Acadian Shores",
  Antigonish: "Eastern Shore",
  Baddeck: "Cape Breton Island",
  Wolfville: "Annapolis Valley",
};

export interface Job {
  id: string;
  title: string;
  businessId: string;
  community: Community;
  region: Region;
  sector: Sector;
  type: JobType;
  compensation: string;
  description: string;
  status: JobStatus;
  postedAt: string;
  reviewedAt?: string;
  feedback?: string;
}

export interface Business {
  id: string;
  name: string;
  community: Community;
  region: Region;
  sector: Sector;
  verified: boolean;
  about: string;
  email: string;
  phone: string;
  address: string;
  founded: string;
}

export interface ReopState {
  jobs: Job[];
  businesses: Business[];
}

export interface NewJobInput {
  title: string;
  businessId: string;
  community: Community;
  region: Region;
  sector: Sector;
  type: JobType;
  compensation: string;
  description: string;
}

export interface JobFilters {
  q?: string;
  region?: string;
  community?: string;
  sector?: string;
  type?: string;
}

export const EMPLOYER_BUSINESS_ID = "biz-bluenose";
export const FEED_PATH = "/api/feed/jobs.xml";

const BUSINESSES: Business[] = [
  {
    id: "biz-bluenose",
    name: "Bluenose Coastal Charters",
    community: "Lunenburg",
    region: "South Shore",
    sector: "Tourism & Recreation",
    verified: true,
    about:
      "Family-run sailing and whale-watching charters leaving from the Lunenburg waterfront since 1998. Three vessels, a dockside booking kiosk and a crew of twelve in peak season.",
    email: "crew@bluenosecoastal.example",
    phone: "(902) 555-0142",
    address: "68 Bluenose Drive, Lunenburg, NS",
    founded: "1998",
  },
  {
    id: "biz-brasdor",
    name: "Bras d'Or Lakes Inn",
    community: "Baddeck",
    region: "Cape Breton Island",
    sector: "Hospitality",
    verified: true,
    about:
      "A 34-room lakeside inn and dining room on the shore of the Bras d'Or, open year-round for Cabot Trail travellers.",
    email: "careers@brasdorlakesinn.example",
    phone: "(902) 555-0178",
    address: "412 Shore Road, Baddeck, NS",
    founded: "1986",
  },
  {
    id: "biz-acadian",
    name: "Acadian Tide Seafoods",
    community: "Yarmouth",
    region: "Yarmouth & Acadian Shores",
    sector: "Fisheries & Aquaculture",
    verified: true,
    about:
      "Lobster and groundfish processor buying directly from more than sixty independent boats across southwest Nova Scotia.",
    email: "jobs@acadiantide.example",
    phone: "(902) 555-0119",
    address: "15 Wharf Lane, Yarmouth, NS",
    founded: "1974",
  },
  {
    id: "biz-highland",
    name: "Highland Timberframe & Trades",
    community: "Antigonish",
    region: "Eastern Shore",
    sector: "Regional Trades",
    verified: true,
    about:
      "Custom timber-frame homes, barns and heritage restoration, with a certified apprenticeship program for local tradespeople.",
    email: "shop@highlandtimberframe.example",
    phone: "(902) 555-0163",
    address: "220 Old South River Road, Antigonish, NS",
    founded: "2009",
  },
  {
    id: "biz-gaspereau",
    name: "Gaspereau Ridge Orchards",
    community: "Wolfville",
    region: "Annapolis Valley",
    sector: "Agriculture",
    verified: true,
    about:
      "Fourth-generation apple and pear orchard with a farm market, cidery and u-pick on the ridge above the Gaspereau River.",
    email: "market@gaspereauridge.example",
    phone: "(902) 555-0131",
    address: "1090 Ridge Road, Wolfville, NS",
    founded: "1931",
  },
  {
    id: "biz-tusket",
    name: "Tusket Islands Oyster Co.",
    community: "Yarmouth",
    region: "Yarmouth & Acadian Shores",
    sector: "Fisheries & Aquaculture",
    verified: false,
    about:
      "A new oyster and kelp lease growing cocktail oysters in the cold tidal channels of the Tusket Islands.",
    email: "hello@tusketoysters.example",
    phone: "(902) 555-0107",
    address: "7 Lower Wedgeport Road, Yarmouth, NS",
    founded: "2024",
  },
];

const JOBS: Job[] = [
  {
    id: "job-deckhand-lunenburg",
    title: "Deckhand & Tour Guide",
    businessId: "biz-bluenose",
    community: "Lunenburg",
    region: "South Shore",
    sector: "Tourism & Recreation",
    type: "Seasonal",
    compensation: "$21–$24 per hour, plus tips",
    description:
      "Join the crew of our 48-foot schooner for the May to October season. You'll handle lines, help guests aboard and share the stories of Lunenburg's working waterfront on three sailings a day.\n\nWhat you'll do\n• Assist the captain with docking, sail handling and safety briefings\n• Lead the harbour history commentary on morning and sunset tours\n• Keep the deck, galley and guest areas shipshape\n\nWhat you'll bring\n• Marine Emergency Duties (MED A3) or willingness to complete it — we cover the cost\n• Comfort speaking to groups of up to 40 guests\n• A second language is an asset, French especially\n\nStaff housing is available in town for crew relocating for the season.",
    status: "Approved",
    postedAt: "2026-12-01T13:00:00.000Z",
    reviewedAt: "2026-12-02T15:30:00.000Z",
  },
  {
    id: "job-guest-services-baddeck",
    title: "Front Desk & Guest Services Lead",
    businessId: "biz-brasdor",
    community: "Baddeck",
    region: "Cape Breton Island",
    sector: "Hospitality",
    type: "Full-Time",
    compensation: "$42,000–$46,000 per year, with benefits",
    description:
      "We're looking for a warm, organised lead for our front desk team. This is a year-round position with a steady schedule, a health plan and meals on shift.\n\nWhat you'll do\n• Welcome guests, manage reservations and coordinate with housekeeping\n• Train and schedule four seasonal front desk agents\n• Recommend Cabot Trail itineraries, local guides and dining\n\nWhat you'll bring\n• Two or more years in hotel, inn or customer-facing work\n• Confidence with booking software — we'll train you on ours\n• A valid driver's licence\n\nRelocation support is available for candidates moving to Victoria County.",
    status: "Approved",
    postedAt: "2026-12-03T14:00:00.000Z",
    reviewedAt: "2026-12-04T16:10:00.000Z",
  },
  {
    id: "job-lobster-line-yarmouth",
    title: "Lobster Processing Line Worker",
    businessId: "biz-acadian",
    community: "Yarmouth",
    region: "Yarmouth & Acadian Shores",
    sector: "Fisheries & Aquaculture",
    type: "Seasonal",
    compensation: "$19.50 per hour, overtime after 40 hours",
    description:
      "Lobster season is here and our plant is hiring for the winter fishery, late November through May. No experience needed — full training and protective gear are provided on your first day.\n\nWhat you'll do\n• Grade, pack and band live lobster for domestic and export orders\n• Work the cook and pick lines on rotating shifts\n• Follow food safety and cold-chain procedures\n\nWhat you'll bring\n• Ability to stand for a full shift in a cool, wet environment\n• Reliability during peak landings in December and May\n\nA staff shuttle runs from downtown Yarmouth and Wedgeport for every shift.",
    status: "Approved",
    postedAt: "2026-12-05T12:30:00.000Z",
    reviewedAt: "2026-12-06T14:45:00.000Z",
  },
  {
    id: "job-apprentice-carpenter-antigonish",
    title: "Apprentice Carpenter",
    businessId: "biz-highland",
    community: "Antigonish",
    region: "Eastern Shore",
    sector: "Regional Trades",
    type: "Full-Time",
    compensation: "$23–$28 per hour, based on apprenticeship level",
    description:
      "Learn traditional joinery and modern building science alongside two Red Seal carpenters. We register every apprentice with the Nova Scotia Apprenticeship Agency and pay for your technical training blocks.\n\nWhat you'll do\n• Cut and assemble timber frames in our shop\n• Raise frames and complete finish work on site across the region\n• Maintain tools, the shop and a safe job site\n\nWhat you'll bring\n• Some construction or woodworking experience, paid or not\n• Your own basic hand tools and safety boots\n• A valid driver's licence\n\nFour-day work week from November to March.",
    status: "Approved",
    postedAt: "2026-12-07T13:15:00.000Z",
    reviewedAt: "2026-12-08T17:00:00.000Z",
  },
  {
    id: "job-orchard-market-wolfville",
    title: "Orchard & Farm Market Assistant",
    businessId: "biz-gaspereau",
    community: "Wolfville",
    region: "Annapolis Valley",
    sector: "Agriculture",
    type: "Part-Time",
    compensation: "$18 per hour, 20–25 hours per week",
    description:
      "Split your week between the orchard and our farm market. A good fit for students, semi-retired neighbours or anyone who likes working outdoors and talking apples.\n\nWhat you'll do\n• Stock and staff the farm market on weekends\n• Help with winter pruning, grading and cider pressing\n• Pack wholesale orders for Valley restaurants and grocers\n\nWhat you'll bring\n• Friendly customer service and basic cash handling\n• Ability to lift 20 kg bins\n\nStaff take home a share of the harvest every week.",
    status: "Approved",
    postedAt: "2026-12-09T15:00:00.000Z",
    reviewedAt: "2026-12-10T13:20:00.000Z",
  },
  {
    id: "job-booking-coordinator-lunenburg",
    title: "Whale Watch Booking Coordinator",
    businessId: "biz-bluenose",
    community: "Lunenburg",
    region: "South Shore",
    sector: "Tourism & Recreation",
    type: "Seasonal",
    compensation: "$20 per hour, plus season-end bonus",
    description:
      "Run our dockside booking kiosk and phone line from June through September. You'll be the first face guests see on the Lunenburg waterfront.\n\nWhat you'll do\n• Sell and reschedule tickets in person, by phone and online\n• Watch the marine forecast with the captain and notify guests of changes\n• Balance the daily cash-out\n\nWhat you'll bring\n• Experience in retail, tourism or reception\n• Calm under pressure on busy cruise-ship days",
    status: "Pending",
    postedAt: "2026-12-14T14:20:00.000Z",
  },
  {
    id: "job-oyster-technician-yarmouth",
    title: "Oyster Farm Harvest Technician",
    businessId: "biz-tusket",
    community: "Yarmouth",
    region: "Yarmouth & Acadian Shores",
    sector: "Fisheries & Aquaculture",
    type: "Full-Time",
    compensation: "$22 per hour, with boat and gear allowance",
    description:
      "Work on the water tending floating oyster cages on our Tusket Islands lease. Days start early and follow the tide.\n\nWhat you'll do\n• Flip, sort and grade oysters from a 24-foot work skiff\n• Maintain lines, cages and the upweller\n• Record harvest counts for traceability\n\nWhat you'll bring\n• Small vessel experience, or readiness to earn your SVOP with us\n• Comfort working outdoors in all seasons",
    status: "Pending",
    postedAt: "2026-12-15T12:05:00.000Z",
  },
];

export const SEED_STATE: ReopState = { jobs: JOBS, businesses: BUSINESSES };

// ---------- Rules ----------

/** A newly posted job always starts as Pending and is not public until an admin approves it. */
export function submitJob(state: ReopState, input: NewJobInput, id: string, now: string): ReopState {
  const job: Job = { ...input, id, status: "Pending", postedAt: now };
  return { ...state, jobs: [job, ...state.jobs] };
}

export function approveJob(state: ReopState, jobId: string, now: string): ReopState {
  return {
    ...state,
    jobs: state.jobs.map((job) => {
      if (job.id !== jobId) return job;
      const { feedback: _feedback, ...rest } = job;
      return { ...rest, status: "Approved", reviewedAt: now };
    }),
  };
}

/** Rejecting needs a reason; without one the job stays where it is. */
export function rejectJob(state: ReopState, jobId: string, reason: string, now: string): ReopState {
  const feedback = reason.trim();
  if (!feedback) return state;
  return {
    ...state,
    jobs: state.jobs.map((job) =>
      job.id === jobId ? { ...job, status: "Rejected", reviewedAt: now, feedback } : job,
    ),
  };
}

export function setBusinessVerified(
  state: ReopState,
  businessId: string,
  verified: boolean,
): ReopState {
  return {
    ...state,
    businesses: state.businesses.map((b) => (b.id === businessId ? { ...b, verified } : b)),
  };
}

/** The public directory and the syndication feed both show exactly this list. */
export function publishedJobs(state: ReopState): Job[] {
  return state.jobs
    .filter((job) => job.status === "Approved")
    .sort((a, b) => (b.reviewedAt ?? b.postedAt).localeCompare(a.reviewedAt ?? a.postedAt));
}

export function filterJobs(jobs: Job[], businesses: Business[], filters: JobFilters): Job[] {
  const q = (filters.q ?? "").trim().toLowerCase();
  return jobs.filter((job) => {
    if (filters.region && job.region !== filters.region) return false;
    if (filters.community && job.community !== filters.community) return false;
    if (filters.sector && job.sector !== filters.sector) return false;
    if (filters.type && job.type !== filters.type) return false;
    if (!q) return true;
    const business = businesses.find((b) => b.id === job.businessId);
    const haystack = [
      job.title,
      job.description,
      job.community,
      job.region,
      job.sector,
      job.type,
      business?.name ?? "",
    ]
      .join(" ")
      .toLowerCase();
    return q.split(/\s+/).every((word) => haystack.includes(word));
  });
}

export function findBusiness(state: ReopState, businessId: string): Business | undefined {
  return state.businesses.find((b) => b.id === businessId);
}

// ---------- Formatting ----------

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Fixed UTC formatting so the server and the browser print the same text. */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${MONTHS[d.getUTCMonth()] ?? ""} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function cdata(value: string): string {
  return `<![CDATA[${value.replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;
}

const EMPLOYMENT_TYPE: Record<JobType, string> = {
  Seasonal: "TEMPORARY",
  "Full-Time": "FULL_TIME",
  "Part-Time": "PART_TIME",
};

/** Open XML job feed (the format Jooble, Adzuna and similar aggregators read). Approved jobs only. */
export function buildXmlFeed(state: ReopState, baseUrl: string): string {
  const jobs = publishedJobs(state);
  const newest = jobs[0];
  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    "<source>",
    "  <publisher>Rural Entrepreneur Opportunity Portal</publisher>",
    `  <publisherurl>${escapeXml(baseUrl)}</publisherurl>`,
    `  <lastBuildDate>${escapeXml(newest ? (newest.reviewedAt ?? newest.postedAt) : "")}</lastBuildDate>`,
    `  <jobcount>${jobs.length}</jobcount>`,
  ];
  for (const job of jobs) {
    const business = findBusiness(state, job.businessId);
    lines.push(
      "  <job>",
      `    <referencenumber>${escapeXml(job.id)}</referencenumber>`,
      `    <title>${cdata(job.title)}</title>`,
      `    <company>${cdata(business?.name ?? "")}</company>`,
      `    <url>${escapeXml(`${baseUrl}/jobs/${job.id}`)}</url>`,
      `    <city>${escapeXml(job.community)}</city>`,
      "    <state>NS</state>",
      "    <country>CA</country>",
      `    <region>${escapeXml(job.region)}</region>`,
      `    <category>${escapeXml(job.sector)}</category>`,
      `    <jobtype>${escapeXml(job.type)}</jobtype>`,
      `    <salary>${cdata(job.compensation)}</salary>`,
      `    <date>${escapeXml(job.postedAt)}</date>`,
      `    <description>${cdata(job.description)}</description>`,
      "  </job>",
    );
  }
  lines.push("</source>");
  return lines.join("\n");
}

/** schema.org JobPosting, the structured data Google for Jobs reads. */
export function buildJobPostingJsonLd(job: Job, business: Business | undefined, baseUrl: string) {
  return {
    "@context": "https://schema.org/",
    "@type": "JobPosting",
    title: job.title,
    description: job.description,
    identifier: {
      "@type": "PropertyValue",
      name: "REOP",
      value: job.id,
    },
    datePosted: job.postedAt.slice(0, 10),
    employmentType: EMPLOYMENT_TYPE[job.type],
    industry: job.sector,
    hiringOrganization: {
      "@type": "Organization",
      name: business?.name ?? "",
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: job.community,
        addressRegion: "NS",
        addressCountry: "CA",
      },
    },
    baseSalary: {
      "@type": "MonetaryAmount",
      currency: "CAD",
      description: job.compensation,
    },
    url: `${baseUrl}/jobs/${job.id}`,
  };
}
