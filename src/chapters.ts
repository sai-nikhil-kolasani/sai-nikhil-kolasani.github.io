import { withBase } from "./lib";
import narration from "./narration.json";

// Guide chapters for the Home narration. The guide text and audio come from narration.json and must stay in sync with each other.
export type Chapter = { id: string; label: string; href: string; guide: string; audio: string };

export const CHAPTERS: Chapter[] = [
  {
    id: "about", label: "About", href: withBase("/about/"),
    guide: narration.chapters.about, audio: withBase("/audio/about.m4a"),
  },
  {
    id: "experience", label: "Experience", href: withBase("/projects/#experience"),
    guide: narration.chapters.experience, audio: withBase("/audio/experience.m4a"),
  },
  {
    id: "work", label: "Work", href: withBase("/projects/#showcase"),
    guide: narration.chapters.work, audio: withBase("/audio/work.m4a"),
  },
  {
    id: "contact", label: "Contact", href: withBase("/contact/"),
    guide: narration.chapters.contact, audio: withBase("/audio/contact.m4a"),
  },
];

export const WELCOME_TEXT = narration.welcome;

export const WELCOME_AUDIO = withBase("/audio/welcome.m4a");
