import { withBase } from "./lib";
import narration from "./narration.json";

export type Chapter = { id: string; label: string; href: string; tint: [number, number, number]; preview: string; points: string[]; guide: string; audio: string };

export const CHAPTERS: Chapter[] = [
  {
    id: "about", label: "About", href: withBase("/about/"), tint: [0.72, 0.67, 1.0],
    preview: "Who I am, my skills, and the credential I earned.",
    points: ["Full bio and skills", "GitHub Actions credential", "Platform and AI interests"],
    guide: narration.chapters.about, audio: withBase("/audio/about.m4a"),
  },
  {
    id: "experience", label: "Experience", href: withBase("/projects/#experience"), tint: [0.46, 0.89, 0.76],
    preview: "From India to the United States: my roles and studies in one timeline.",
    points: ["India → United States journey", "Computer Enterprises, Inc.", "Education timeline"],
    guide: narration.chapters.experience, audio: withBase("/audio/experience.m4a"),
  },
  {
    id: "work", label: "Work", href: withBase("/projects/#showcase"), tint: [0.55, 0.78, 1.0],
    preview: "Enterprise migrations, delivery automation, and local-first AI.",
    points: ["Enterprise Engineering Showcase", "Ayyan Scribe", "macOS DevOps Workstation"],
    guide: narration.chapters.work, audio: withBase("/audio/work.m4a"),
  },
  {
    id: "contact", label: "Contact", href: withBase("/contact/"), tint: [1.0, 0.78, 0.6],
    preview: "The best way to reach me about a project or role.",
    points: ["Contact page", "Phone", "LinkedIn", "GitHub"],
    guide: narration.chapters.contact, audio: withBase("/audio/contact.m4a"),
  },
];

export const WELCOME_TEXT = narration.welcome;

export const WELCOME_AUDIO = withBase("/audio/welcome.m4a");
