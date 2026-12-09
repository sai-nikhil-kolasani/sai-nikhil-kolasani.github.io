// "What I'm building next" entries on Home. Edit this file as projects develop.
// Add `links` only when visitors can open something (a public repo or demo); an empty list shows none.
export type NextProject = {
  title: string;
  status: "Planned" | "In progress" | "Live";
  description: string;
  note?: string;
  links: { label: string; href: string }[];
};

export const NEXT_PROJECTS: NextProject[] = [
  {
    title: "Stock & Portfolio Research Agent",
    status: "Planned",
    description: "A local-first research dashboard for reviewing my Fidelity and Robinhood portfolios, comparing holdings, and tracking investment research in one place.",
    note: "Read-only scope. Any public preview will use sample holdings; brokerage account data stays private.",
    links: [],
  },
  {
    title: "Personal AI Bots",
    status: "Planned",
    description: "A collection of local-first assistants for research, organizing notes, and automating repetitive tasks.",
    links: [],
  },
];
