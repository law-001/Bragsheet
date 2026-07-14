import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Sans, JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

// Tinos is metrically identical to Times New Roman. The resume preview and the
// PDF (ResumePdf registers these same files from /public/fonts) must share one
// font so the on-screen sheet and the download lay out identically.
const tinos = localFont({
  variable: "--font-resume",
  src: [
    { path: "../public/fonts/Tinos-Regular.ttf", weight: "400", style: "normal" },
    { path: "../public/fonts/Tinos-Italic.ttf", weight: "400", style: "italic" },
    { path: "../public/fonts/Tinos-Bold.ttf", weight: "700", style: "normal" },
    { path: "../public/fonts/Tinos-BoldItalic.ttf", weight: "700", style: "italic" },
  ],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

const instrument = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
});

const jetMono = JetBrains_Mono({
  variable: "--font-jet-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Bragsheet",
  description:
    "Chat through your student life — orgs, projects, part-time gigs — and Bragsheet rewrites it into a professional, ATS-friendly resume. It never invents a thing.",
};

// Applies the saved (or system) theme before first paint so dark mode never flashes.
const THEME_SCRIPT = `try{var t=localStorage.getItem("bragsheet-theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme:dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${bricolage.variable} ${instrument.variable} ${jetMono.variable} ${tinos.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {children}
      </body>
    </html>
  );
}
