// ---------- Interview stages ----------

export type Stage =
  | "intro"
  | "education"
  | "orgs"
  | "projects"
  | "skills"
  | "work"
  | "review"
  | "done";

export const STAGE_ORDER: Stage[] = [
  "intro",
  "education",
  "orgs",
  "projects",
  "skills",
  "work",
  "review",
  "done",
];

export const STAGE_LABELS: Record<Stage, string> = {
  intro: "Basics",
  education: "Education",
  orgs: "Orgs & Activities",
  projects: "Projects",
  skills: "Skills",
  work: "Work",
  review: "Review",
  done: "Done",
};

// ---------- Resume data model ----------

// Optional facts are `string | null | undefined`: the model returns explicit
// nulls (see resumeSchema note below), older saved sessions have undefined.
type Maybe<T> = T | null | undefined;

export type ResumeData = {
  header: {
    name: string;
    phone?: Maybe<string>;
    email?: Maybe<string>;
    linkedin?: Maybe<string>;
    github?: Maybe<string>;
    location?: Maybe<string>;
  };
  targetRole?: Maybe<string>;
  /** 2–3 line pitch written at review stage: target role + strongest verifiable facts. */
  summary?: Maybe<string>;
  education: {
    school: string;
    location?: Maybe<string>;
    degree: string;
    honors?: Maybe<string>;
    startDate?: Maybe<string>;
    endDate?: Maybe<string>;
    coursework?: Maybe<string[]>;
  }[];
  skills: { category: string; items: string[] }[];
  experience: {
    org: string;
    role: string;
    location?: Maybe<string>;
    startDate?: Maybe<string>;
    endDate?: Maybe<string>;
    bullets: string[];
  }[];
  projects: {
    name: string;
    tech?: Maybe<string[]>;
    date?: Maybe<string>;
    link?: Maybe<string>;
    bullets: string[];
  }[];
  certifications?: Maybe<{ name: string; issuer?: Maybe<string>; date?: Maybe<string> }[]>;
};

export function emptyResume(): ResumeData {
  return {
    header: { name: "" },
    education: [],
    skills: [],
    experience: [],
    projects: [],
    certifications: [],
  };
}

// ---------- Chat API contract ----------

export type ChatMessage = { role: "user" | "assistant"; content: string };

export type ChatTurnRequest = {
  messages: ChatMessage[];
  resume: ResumeData;
  stage: Stage;
};

export type ChatTurnResponse = {
  /** Model's worksheet: new facts from the student's latest message and where they were saved. */
  updates?: string;
  reply: string;
  resume: ResumeData;
  stage: Stage;
};

// ---------- Structured-output JSON Schema (mirrors ResumeData) ----------

// Every field is required-but-nullable on purpose: with optional fields, the
// model's constrained decoder can silently skip a field even when it intends
// to fill it (it template-copies the context resume's keys). Forcing every
// field makes the model decide each one explicitly. `null` means "not stated".
const nullableString = { type: ["string", "null"] } as const;
const nullableStringArray = {
  type: ["array", "null"],
  items: { type: "string" },
} as const;

const resumeSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    header: {
      type: "object",
      additionalProperties: false,
      properties: {
        name: { type: "string" },
        phone: nullableString,
        email: nullableString,
        linkedin: nullableString,
        github: nullableString,
        location: nullableString,
      },
      required: ["name", "phone", "email", "linkedin", "github", "location"],
    },
    targetRole: nullableString,
    summary: {
      type: ["string", "null"],
      description:
        "2-3 line professional summary naming the exact target role plus the student's strongest verifiable facts. Only write this at the review stage (null before); every fact must already exist elsewhere on the resume.",
    },
    education: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          school: { type: "string" },
          location: nullableString,
          degree: { type: "string" },
          honors: {
            type: ["string", "null"],
            description:
              "Honors, scholarships, or GPA the student stated, professionally phrased. Must be filled the moment the student mentions any honor; null if none stated.",
          },
          startDate: nullableString,
          endDate: nullableString,
          coursework: {
            type: ["array", "null"],
            items: { type: "string" },
            description:
              "Only courses the student explicitly listed in chat. Never infer courses from the degree name — null until the student answers.",
          },
        },
        required: ["school", "location", "degree", "honors", "startDate", "endDate", "coursework"],
      },
    },
    skills: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          category: { type: "string" },
          items: { type: "array", items: { type: "string" } },
        },
        required: ["category", "items"],
      },
    },
    experience: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          org: { type: "string" },
          role: { type: "string" },
          location: nullableString,
          startDate: nullableString,
          endDate: nullableString,
          bullets: {
            type: "array",
            items: { type: "string" },
            description:
              "Action-verb bullets. Only facts, numbers, dates, and tools the student explicitly stated for THIS entry — a tool in their skills list is not evidence it was used here.",
          },
        },
        required: ["org", "role", "location", "startDate", "endDate", "bullets"],
      },
    },
    projects: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          name: { type: "string" },
          tech: {
            type: ["array", "null"],
            items: { type: "string" },
            description: "Only tools/tech the student named for this specific project; null otherwise.",
          },
          date: nullableString,
          link: nullableString,
          bullets: {
            type: "array",
            items: { type: "string" },
            description:
              "Action-verb bullets. Only facts, numbers, dates, and tools the student explicitly stated for THIS entry — a tool in their skills list is not evidence it was used here.",
          },
        },
        required: ["name", "tech", "date", "link", "bullets"],
      },
    },
    certifications: {
      type: ["array", "null"],
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          name: { type: "string" },
          issuer: nullableString,
          date: nullableString,
        },
        required: ["name", "issuer", "date"],
      },
    },
  },
  required: [
    "header",
    "targetRole",
    "summary",
    "education",
    "skills",
    "experience",
    "projects",
    "certifications",
  ],
} as const;

// Property order matters: the model generates fields in schema order. "updates"
// comes first as a forced worksheet — extracting the new facts and their target
// fields BEFORE regenerating the resume. Without it, models either copy the
// context resume verbatim or acknowledge facts in the reply without saving them.
export const turnResponseSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    updates: {
      type: "string",
      description:
        "Worksheet, filled FIRST: one line per new fact in the student's newest message, in the form <resume field path>: <value to save>. Every line here MUST then appear in the resume field it names. Empty string only if the message contains no new resume facts.",
    },
    resume: resumeSchema,
    stage: {
      type: "string",
      enum: STAGE_ORDER,
      description: "The interview stage after this turn.",
    },
    reply: {
      type: "string",
      description:
        "Your next chat message to the student: casual, warm, one question at a time.",
    },
  },
  required: ["updates", "resume", "stage", "reply"],
} as const;
