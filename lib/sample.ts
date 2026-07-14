import type { ResumeData } from "./schema";

/** Sample resume for template verification and demos — load with ?sample=1 */
export const SAMPLE_RESUME: ResumeData = {
  header: {
    name: "Juan Dela Cruz",
    phone: "+63 912 345 6789",
    email: "juan.delacruz@email.com",
    linkedin: "linkedin.com/in/juandelacruz",
    github: "github.com/juandelacruz",
    location: "Quezon City, PH",
  },
  targetRole: "Software Developer Intern",
  summary:
    "BS Information Technology student targeting a Software Developer Intern role. Built two web apps, including an AI-powered class schedule builder in Next.js and TypeScript, and manages a ₱45,000 annual budget as treasurer of the PUP Computer Science Society.",
  education: [
    {
      school: "Polytechnic University of the Philippines",
      location: "Manila, PH",
      degree: "BS Information Technology",
      honors: "Dean's Lister (3 semesters)",
      endDate: "Expected May 2027",
      coursework: [
        "Data Structures & Algorithms",
        "Web Development",
        "Database Management Systems",
        "Object-Oriented Programming",
        "Software Engineering",
      ],
    },
  ],
  skills: [
    { category: "Technical", items: ["JavaScript", "TypeScript", "Python", "Java", "SQL"] },
    { category: "Tools", items: ["Git", "VS Code", "Figma", "MySQL", "Canva"] },
    { category: "Languages", items: ["English (fluent)", "Filipino (native)"] },
  ],
  experience: [
    {
      org: "PUP Computer Science Society",
      role: "Treasurer",
      location: "Manila, PH",
      startDate: "Aug 2024",
      endDate: "Present",
      bullets: [
        "Managed a ₱45,000 annual budget covering 6 org events, maintaining complete expense records in Google Sheets",
        "Coordinated logistics and vendor payments for a 3-day tech week attended by 200+ students",
        "Presented monthly financial reports to a 12-member executive board",
      ],
    },
    {
      org: "Barangay Youth Council",
      role: "Volunteer",
      startDate: "Jun 2023",
      endDate: "Present",
      bullets: [
        "Organized weekend tutoring sessions in math and reading for 15 elementary students",
        "Assisted in planning and running community clean-up drives with 30+ volunteers",
      ],
    },
  ],
  projects: [
    {
      name: "SchedBuilder",
      tech: ["Next.js", "TypeScript", "Mistral API"],
      date: "Mar 2026",
      bullets: [
        "Built a web app that converts a Certificate of Registration into a visual class schedule using AI parsing",
        "Designed a zero-cost architecture using free-tier AI and hosting services",
      ],
    },
    {
      name: "Class Attendance Tracker",
      tech: ["PHP", "MySQL"],
      date: "Nov 2025",
      bullets: [
        "Developed a QR-code attendance system for a database class project in a team of 4",
        "Implemented the database schema and admin dashboard used to track 40 students",
      ],
    },
  ],
  certifications: [
    { name: "Responsive Web Design", issuer: "freeCodeCamp", date: "Jan 2026" },
  ],
};
