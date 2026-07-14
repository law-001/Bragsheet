import { Document, Font, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { ResumeData } from "@/lib/schema";

/**
 * The downloadable resume document. Mirrors the on-screen sheet template:
 * letter size, single column, Times serif, standard section headings — all
 * real text so ATS parsers can read it. Loaded dynamically (client-side)
 * from the Download PDF button; keep imports here type-only besides react-pdf.
 *
 * WYSIWYG contract with ResumePreview: both render Tinos from the same files
 * in /public/fonts, with identical pt sizes, line heights, and margins.
 * Change a measurement here → change it in ResumePreview too.
 */

Font.register({
  family: "Tinos",
  fonts: [
    { src: "/fonts/Tinos-Regular.ttf", fontWeight: 400 },
    { src: "/fonts/Tinos-Italic.ttf", fontWeight: 400, fontStyle: "italic" },
    { src: "/fonts/Tinos-Bold.ttf", fontWeight: 700 },
    { src: "/fonts/Tinos-BoldItalic.ttf", fontWeight: 700, fontStyle: "italic" },
  ],
});

// Browsers never hyphenate by default; without this react-pdf breaks words
// with soft hyphens and lines wrap differently than the preview.
Font.registerHyphenationCallback((word) => [word]);

const styles = StyleSheet.create({
  page: {
    paddingVertical: 43, // ~0.6in
    paddingHorizontal: 50, // ~0.7in
    fontFamily: "Tinos",
    fontSize: 10,
    lineHeight: 1.35,
    color: "#000000",
  },
  // Inherited lineHeight in react-pdf resolves against the PAGE's fontSize
  // (10pt → a fixed 13.5pt), so any style with a different fontSize must
  // restate lineHeight to get the browser's per-element 1.35 scaling.
  name: {
    fontWeight: 700,
    fontSize: 17,
    lineHeight: 1.35,
    textAlign: "center",
    letterSpacing: 0.3,
  },
  role: {
    fontWeight: 700,
    fontSize: 10.5,
    lineHeight: 1.35,
    textAlign: "center",
    marginTop: 2,
  },
  contact: {
    fontSize: 9.5,
    lineHeight: 1.35,
    textAlign: "center",
    marginTop: 4,
  },
  heading: {
    fontWeight: 700,
    fontSize: 9.5,
    lineHeight: 1.35,
    letterSpacing: 0.8,
    borderBottomWidth: 1,
    borderBottomColor: "#000000",
    paddingBottom: 2,
    marginTop: 11,
    marginBottom: 6,
  },
  entry: { marginBottom: 7 },
  split: { flexDirection: "row", justifyContent: "space-between" },
  splitLeft: { flexGrow: 1, flexShrink: 1, paddingRight: 8 },
  splitRight: { flexShrink: 0, textAlign: "right" },
  bold: { fontWeight: 700 },
  italic: { fontStyle: "italic" },
  bulletRow: { flexDirection: "row", marginTop: 1.5 },
  bulletDot: { width: 12, paddingLeft: 2 },
  bulletText: { flexGrow: 1, flexShrink: 1 },
});

function dateRange(start?: string | null, end?: string | null): string {
  if (start && end) return `${start} – ${end}`;
  return end || start || "";
}

function Heading({ children }: { children: string }) {
  return <Text style={styles.heading}>{children.toUpperCase()}</Text>;
}

function Bullets({ items }: { items: string[] }) {
  return (
    <>
      {items.map((b, i) => (
        <View key={i} style={styles.bulletRow}>
          <Text style={styles.bulletDot}>•</Text>
          <Text style={styles.bulletText}>{b}</Text>
        </View>
      ))}
    </>
  );
}

export default function ResumePdf({ resume }: { resume: ResumeData }) {
  const h = resume.header;
  const contact = [h.phone, h.email, h.linkedin, h.github, h.location]
    .filter(Boolean)
    .join("  •  ");
  const certifications = resume.certifications ?? [];

  return (
    <Document
      title={h.name ? `${h.name} — Resume` : "Resume"}
      author={h.name || undefined}
      producer="Bragsheet"
      creator="Bragsheet"
    >
      <Page size="LETTER" style={styles.page}>
        {/* Header */}
        <Text style={styles.name}>{h.name}</Text>
        {resume.targetRole ? <Text style={styles.role}>{resume.targetRole}</Text> : null}
        {contact ? <Text style={styles.contact}>{contact}</Text> : null}

        {/* Summary */}
        {resume.summary ? (
          <View>
            <Heading>Summary</Heading>
            <Text>{resume.summary}</Text>
          </View>
        ) : null}

        {/* Education */}
        {resume.education.length > 0 ? (
          <View>
            <Heading>Education</Heading>
            {resume.education.map((edu, i) => (
              <View key={i} style={styles.entry}>
                <View style={styles.split}>
                  <Text style={[styles.splitLeft, styles.bold]}>{edu.school}</Text>
                  <Text style={styles.splitRight}>{dateRange(edu.startDate, edu.endDate)}</Text>
                </View>
                <View style={styles.split}>
                  <Text style={[styles.splitLeft, styles.italic]}>
                    {edu.degree}
                    {edu.honors ? ` — ${edu.honors}` : ""}
                  </Text>
                  {edu.location ? (
                    <Text style={[styles.splitRight, styles.italic]}>{edu.location}</Text>
                  ) : null}
                </View>
                {edu.coursework && edu.coursework.length > 0 ? (
                  <Text>
                    <Text style={styles.bold}>Relevant Coursework: </Text>
                    {edu.coursework.join(", ")}
                  </Text>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}

        {/* Skills */}
        {resume.skills.length > 0 ? (
          <View>
            <Heading>Skills</Heading>
            {resume.skills.map((group, i) => (
              <Text key={i} style={{ marginBottom: 2 }}>
                <Text style={styles.bold}>{group.category}: </Text>
                {group.items.join(", ")}
              </Text>
            ))}
          </View>
        ) : null}

        {/* Experience */}
        {resume.experience.length > 0 ? (
          <View>
            <Heading>Experience</Heading>
            {resume.experience.map((exp, i) => (
              <View key={i} style={styles.entry}>
                <View style={styles.split}>
                  <Text style={[styles.splitLeft, styles.bold]}>{exp.org}</Text>
                  <Text style={styles.splitRight}>{dateRange(exp.startDate, exp.endDate)}</Text>
                </View>
                <View style={styles.split}>
                  <Text style={[styles.splitLeft, styles.italic]}>{exp.role}</Text>
                  {exp.location ? (
                    <Text style={[styles.splitRight, styles.italic]}>{exp.location}</Text>
                  ) : null}
                </View>
                <Bullets items={exp.bullets} />
              </View>
            ))}
          </View>
        ) : null}

        {/* Projects */}
        {resume.projects.length > 0 ? (
          <View>
            <Heading>Projects</Heading>
            {resume.projects.map((proj, i) => (
              <View key={i} style={styles.entry}>
                <View style={styles.split}>
                  <Text style={styles.splitLeft}>
                    <Text style={styles.bold}>{proj.name}</Text>
                    {proj.tech && proj.tech.length > 0 ? (
                      <Text style={styles.italic}>{` | ${proj.tech.join(", ")}`}</Text>
                    ) : null}
                  </Text>
                  {proj.date ? <Text style={styles.splitRight}>{proj.date}</Text> : null}
                </View>
                {proj.link ? <Text style={styles.italic}>{proj.link}</Text> : null}
                <Bullets items={proj.bullets} />
              </View>
            ))}
          </View>
        ) : null}

        {/* Certifications */}
        {certifications.length > 0 ? (
          <View>
            <Heading>Certifications</Heading>
            {certifications.map((cert, i) => (
              <View key={i} style={styles.split}>
                <Text style={styles.splitLeft}>
                  <Text style={styles.bold}>{cert.name}</Text>
                  {cert.issuer ? ` — ${cert.issuer}` : ""}
                </Text>
                {cert.date ? <Text style={styles.splitRight}>{cert.date}</Text> : null}
              </View>
            ))}
          </View>
        ) : null}
      </Page>
    </Document>
  );
}
