export const OWNER_NAME = 'Sai Nikhil Kolasani';
export const SITE_TITLE = 'Sai Nikhil Kolasani | AI & DevOps Engineer';
export const SITE_DESCRIPTION =
  'Portfolio of Sai Nikhil Kolasani, an AI & DevOps engineer building GitHub migration automation, CI/CD, reproducible developer environments and local-first AI tools.';
export const TRANSITION_API = true;

// Anything set to null or [] is hidden everywhere until real content is supplied.
export const GITHUB_URL: string | null = 'https://github.com/nikhil-kolasani';
export const LINKEDIN_URL: string | null = null;
export const CONTACT_EMAIL: string | null = null;

// Portrait: put the file in public/images/ and set e.g. '/images/portrait.jpg'.
export const PORTRAIT: string | null = null;

export interface Role { title: string; org: string; period: string; bullets: string[] }
export interface Study { degree: string; school: string; period: string; note?: string }

// Supply cleared details; sections stay hidden while these arrays are empty.
export const EXPERIENCE: Role[] = [];
export const EDUCATION: Study[] = [];

export const SKILLS = ['GitHub Actions', 'CI/CD automation', 'GitHub migrations', 'Node.js', 'PowerShell', 'Developer tooling'];
