"use client";

import type { ResumeData } from "@/lib/schema";

type Props = {
  resume: ResumeData;
  onChange: (resume: ResumeData) => void;
};

/** Inline-editable text node. Commits on blur; empty commits keep the field empty. */
function Editable({
  value,
  onCommit,
  className = "",
  placeholder,
}: {
  value: string;
  onCommit: (text: string) => void;
  className?: string;
  placeholder?: string;
}) {
  return (
    <span
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      data-placeholder={placeholder}
      className={`editable ${className}`}
      onBlur={(e) => {
        const text = (e.currentTarget.textContent ?? "").trim();
        if (text !== value) onCommit(text);
      }}
    >
      {value}
    </span>
  );
}

/*
 * WYSIWYG contract with ResumePdf: every pt value below (sizes, margins,
 * tracking, indents) mirrors a style in ResumePdf.tsx one-for-one, and both
 * render the same Tinos font files. Change a measurement there → change it
 * here too, or the preview and the download drift apart.
 */

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-[6pt] mt-[11pt] border-b-[1pt] border-black pb-[2pt] text-[9.5pt] font-bold uppercase tracking-[0.8pt]">
      {children}
    </h2>
  );
}

/** One flexed line with left content and a right-aligned date/location. */
function SplitLine({
  left,
  right,
}: {
  left: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex justify-between">
      <div className="min-w-0 flex-1 pr-[8pt]">{left}</div>
      {right ? <div className="shrink-0 text-right">{right}</div> : null}
    </div>
  );
}

/** One bullet line — same row structure and metrics as the PDF's bulletRow. */
function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-[1.5pt] flex">
      <span className="w-[12pt] shrink-0 pl-[2pt]">•</span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

function dateRange(start?: string | null, end?: string | null): string {
  if (start && end) return `${start} – ${end}`;
  return end || start || "";
}

export default function ResumePreview({ resume, onChange }: Props) {
  // Clone-and-mutate helper so every Editable can commit a targeted change.
  const update = (mutate: (draft: ResumeData) => void) => {
    const draft = structuredClone(resume);
    mutate(draft);
    onChange(draft);
  };

  const h = resume.header;
  const contactParts = [
    { key: "phone", value: h.phone ?? "", commit: (t: string) => update((d) => void (d.header.phone = t)) },
    { key: "email", value: h.email ?? "", commit: (t: string) => update((d) => void (d.header.email = t)) },
    { key: "linkedin", value: h.linkedin ?? "", commit: (t: string) => update((d) => void (d.header.linkedin = t)) },
    { key: "github", value: h.github ?? "", commit: (t: string) => update((d) => void (d.header.github = t)) },
    { key: "location", value: h.location ?? "", commit: (t: string) => update((d) => void (d.header.location = t)) },
  ].filter((p) => p.value);

  const isEmpty =
    !h.name &&
    !resume.targetRole &&
    !resume.summary &&
    resume.education.length === 0 &&
    resume.experience.length === 0 &&
    resume.projects.length === 0 &&
    resume.skills.length === 0;

  return (
    <div
      id="resume-sheet"
      className="resume-font mx-auto flex min-h-[11in] w-[8.5in] flex-col bg-white px-[50pt] py-[43pt] text-[10pt] leading-[1.35] text-black shadow-[0_24px_50px_-18px_rgba(60,40,20,0.28)] dark:shadow-[0_28px_60px_-20px_rgba(0,0,0,0.75)] print:min-h-0 print:w-full print:max-w-none print:p-0 print:shadow-none"
    >
      {isEmpty ? (
        <div className="flex h-[9in] items-center justify-center">
          <div className="max-w-[4in] text-center font-sans">
            <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#f9e7d4] text-[#9d4a13]">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M5 6h6v7l-3 5H5l2.5-5H5V6zm8 0h6v7l-3 5h-3l2.5-5H13V6z" />
              </svg>
            </span>
            <p className="mt-3 text-sm font-medium text-zinc-950">Your resume builds itself here</p>
            <p className="mt-1 text-[13px] leading-relaxed text-zinc-500">
              Answer the questions in the chat and watch each section appear. You can click any text
              to edit it directly.
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Header */}
          <div className="text-center">
            <h1 className="text-[17pt] font-bold tracking-[0.3pt]">
              <Editable
                value={h.name}
                placeholder="Your Name"
                onCommit={(t) => update((d) => void (d.header.name = t))}
              />
            </h1>
            {resume.targetRole && (
              <p className="mt-[2pt] text-[10.5pt] font-bold">
                <Editable
                  value={resume.targetRole}
                  onCommit={(t) => update((d) => void (d.targetRole = t || undefined))}
                />
              </p>
            )}
            {contactParts.length > 0 && (
              <p className="mt-[4pt] text-[9.5pt]">
                {contactParts.map((p, i) => (
                  <span key={p.key}>
                    {/* NBSP-padded bullet: same width as the two-space bullet join in the PDF */}
                    {i > 0 && "\u00A0\u00A0\u2022\u00A0\u00A0"}
                    <Editable value={p.value} onCommit={p.commit} />
                  </span>
                ))}
              </p>
            )}
          </div>

          {/* Summary */}
          {resume.summary && (
            <section>
              <SectionHeading>Summary</SectionHeading>
              <p>
                <Editable
                  value={resume.summary}
                  onCommit={(t) => update((d) => void (d.summary = t || undefined))}
                />
              </p>
            </section>
          )}

          {/* Education */}
          {resume.education.length > 0 && (
            <section>
              <SectionHeading>Education</SectionHeading>
              {resume.education.map((edu, i) => (
                <div key={i} className="mb-[7pt]">
                  <SplitLine
                    left={
                      <span className="font-bold">
                        <Editable
                          value={edu.school}
                          onCommit={(t) => update((d) => void (d.education[i].school = t))}
                        />
                      </span>
                    }
                    right={
                      <Editable
                        value={dateRange(edu.startDate, edu.endDate)}
                        onCommit={(t) =>
                          update((d) => {
                            d.education[i].startDate = undefined;
                            d.education[i].endDate = t;
                          })
                        }
                      />
                    }
                  />
                  <SplitLine
                    left={
                      <span className="italic">
                        <Editable
                          value={edu.degree}
                          onCommit={(t) => update((d) => void (d.education[i].degree = t))}
                        />
                        {edu.honors ? (
                          <>
                            {" — "}
                            <Editable
                              value={edu.honors}
                              onCommit={(t) => update((d) => void (d.education[i].honors = t))}
                            />
                          </>
                        ) : null}
                      </span>
                    }
                    right={
                      edu.location ? (
                        <span className="italic">
                          <Editable
                            value={edu.location}
                            onCommit={(t) => update((d) => void (d.education[i].location = t))}
                          />
                        </span>
                      ) : undefined
                    }
                  />
                  {edu.coursework && edu.coursework.length > 0 && (
                    <p>
                      <span className="font-bold">Relevant Coursework: </span>
                      <Editable
                        value={edu.coursework.join(", ")}
                        onCommit={(t) =>
                          update(
                            (d) =>
                              void (d.education[i].coursework = t
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean))
                          )
                        }
                      />
                    </p>
                  )}
                </div>
              ))}
            </section>
          )}

          {/* Skills */}
          {resume.skills.length > 0 && (
            <section>
              <SectionHeading>Skills</SectionHeading>
              {resume.skills.map((group, i) => (
                <p key={i} className="mb-[2pt]">
                  <span className="font-bold">
                    <Editable
                      value={group.category}
                      onCommit={(t) => update((d) => void (d.skills[i].category = t))}
                    />
                    {": "}
                  </span>
                  <Editable
                    value={group.items.join(", ")}
                    onCommit={(t) =>
                      update(
                        (d) =>
                          void (d.skills[i].items = t
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean))
                      )
                    }
                  />
                </p>
              ))}
            </section>
          )}

          {/* Experience */}
          {resume.experience.length > 0 && (
            <section>
              <SectionHeading>Experience</SectionHeading>
              {resume.experience.map((exp, i) => (
                <div key={i} className="mb-[7pt]">
                  <SplitLine
                    left={
                      <span className="font-bold">
                        <Editable
                          value={exp.org}
                          onCommit={(t) => update((d) => void (d.experience[i].org = t))}
                        />
                      </span>
                    }
                    right={
                      <Editable
                        value={dateRange(exp.startDate, exp.endDate)}
                        onCommit={(t) =>
                          update((d) => {
                            d.experience[i].startDate = undefined;
                            d.experience[i].endDate = t;
                          })
                        }
                      />
                    }
                  />
                  <SplitLine
                    left={
                      <span className="italic">
                        <Editable
                          value={exp.role}
                          onCommit={(t) => update((d) => void (d.experience[i].role = t))}
                        />
                      </span>
                    }
                    right={
                      exp.location ? (
                        <span className="italic">
                          <Editable
                            value={exp.location}
                            onCommit={(t) => update((d) => void (d.experience[i].location = t))}
                          />
                        </span>
                      ) : undefined
                    }
                  />
                  {exp.bullets.map((bullet, j) => (
                    <Bullet key={j}>
                      <Editable
                        value={bullet}
                        onCommit={(t) =>
                          update((d) => {
                            if (t) d.experience[i].bullets[j] = t;
                            else d.experience[i].bullets.splice(j, 1);
                          })
                        }
                      />
                    </Bullet>
                  ))}
                </div>
              ))}
            </section>
          )}

          {/* Projects */}
          {resume.projects.length > 0 && (
            <section>
              <SectionHeading>Projects</SectionHeading>
              {resume.projects.map((proj, i) => (
                <div key={i} className="mb-[7pt]">
                  <SplitLine
                    left={
                      <span>
                        <span className="font-bold">
                          <Editable
                            value={proj.name}
                            onCommit={(t) => update((d) => void (d.projects[i].name = t))}
                          />
                        </span>
                        {proj.tech && proj.tech.length > 0 && (
                          <span className="italic">
                            {" | "}
                            <Editable
                              value={proj.tech.join(", ")}
                              onCommit={(t) =>
                                update(
                                  (d) =>
                                    void (d.projects[i].tech = t
                                      .split(",")
                                      .map((s) => s.trim())
                                      .filter(Boolean))
                                )
                              }
                            />
                          </span>
                        )}
                      </span>
                    }
                    right={
                      proj.date ? (
                        <Editable
                          value={proj.date}
                          onCommit={(t) => update((d) => void (d.projects[i].date = t))}
                        />
                      ) : undefined
                    }
                  />
                  {proj.link && (
                    <p className="italic">
                      <Editable
                        value={proj.link}
                        onCommit={(t) => update((d) => void (d.projects[i].link = t))}
                      />
                    </p>
                  )}
                  {proj.bullets.map((bullet, j) => (
                    <Bullet key={j}>
                      <Editable
                        value={bullet}
                        onCommit={(t) =>
                          update((d) => {
                            if (t) d.projects[i].bullets[j] = t;
                            else d.projects[i].bullets.splice(j, 1);
                          })
                        }
                      />
                    </Bullet>
                  ))}
                </div>
              ))}
            </section>
          )}

          {/* Certifications */}
          {resume.certifications && resume.certifications.length > 0 && (
            <section>
              <SectionHeading>Certifications</SectionHeading>
              {resume.certifications.map((cert, i) => (
                <SplitLine
                  key={i}
                  left={
                    <span>
                      <span className="font-bold">
                        <Editable
                          value={cert.name}
                          onCommit={(t) => update((d) => void (d.certifications![i].name = t))}
                        />
                      </span>
                      {cert.issuer && (
                        <>
                          {" — "}
                          <Editable
                            value={cert.issuer}
                            onCommit={(t) => update((d) => void (d.certifications![i].issuer = t))}
                          />
                        </>
                      )}
                    </span>
                  }
                  right={
                    cert.date ? (
                      <Editable
                        value={cert.date}
                        onCommit={(t) => update((d) => void (d.certifications![i].date = t))}
                      />
                    ) : undefined
                  }
                />
              ))}
            </section>
          )}
        </>
      )}
    </div>
  );
}
