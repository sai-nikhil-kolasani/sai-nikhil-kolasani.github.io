export const OWNER_NAME = 'Sai Nikhil Kolasani';
export const DISPLAY_NAME = 'Mr. Sai Nikhil Kolasani';
export const POSITIONING = 'DevOps & Platform Engineering | AI Infrastructure';
export const SITE_TITLE = `${DISPLAY_NAME} | ${POSITIONING}`;
export const SITE_DESCRIPTION =
  'Portfolio of Mr. Sai Nikhil Kolasani, a DevOps and platform engineer building enterprise GitHub migration automation, CI/CD, Kubernetes platforms and reproducible environments for AI workloads.';
export const TRANSITION_API = true;

export const HERO_BLURB =
  'I design and build the delivery infrastructure that engineering teams use to ship and operate software. My work spans enterprise GitHub migrations, CI/CD, Kubernetes platforms, and cloud environments on AWS and Google Cloud. I also build reproducible environments for AI workloads and apply AI-assisted tooling to pipeline diagnostics.';

export const ABOUT_INTRO =
  'I’m a DevOps and platform engineer with 5+ years of experience across cloud infrastructure, enterprise software delivery, and production operations. At Disney Cruise Line, I worked on Kubernetes platform modernization and built separate Elasticsearch and Couchbase Capella environments. My current work focuses on enterprise GitHub migrations, reusable CI/CD automation, and validating what teams need after cutover. I also build reproducible environments for AI workloads and explore how AI-assisted diagnostics can improve pipeline troubleshooting.';

// Anything set to null or [] is hidden everywhere until real content is supplied.
export const GITHUB_URL: string | null = 'https://github.com/nikhil-kolasani';
export const LINKEDIN_URL: string | null = 'https://www.linkedin.com/in/sai-nikhil-9966151a9/';
export const CONTACT_EMAIL: string | null = null;

// Portrait is a reviewed web asset in public/images/.
// Small square header photo (36–44px), cropped from the suit portrait. Leave null to show the SK monogram.
// The cap photo (public/images/about-photo.jpg) is shown on the About page.
export const HEADER_PHOTO: string | null = '/images/header-photo.jpg';
export const PORTRAIT: string | null = '/images/portrait.jpeg';
export const ABOUT_PHOTO: string | null = '/images/about-photo.jpg';

export interface Role { title: string; org: string; period: string; location?: string; note?: string; bullets: string[] }
export interface Study { degree: string; school: string; period: string }

// Titles, employers and dates come from the LinkedIn profile export. Phone and email are intentionally not included.
export const EXPERIENCE: Role[] = [
  {
    title: 'AI DevOps Developer',
    org: 'Computer Enterprises, Inc.',
    period: 'Mar 2026 – Present',
    location: 'Austin, TX',
    bullets: [
      'Build and maintain automation for enterprise GitHub migrations.',
      'Build validation checks for migrated repositories and their configuration.',
      'Support CI/CD migration and post-migration verification.',
    ],
  },
  {
    // Working label pending approval of the exact public wording.
    title: 'System Engineer',
    org: 'Disney Cruise Line',
    period: 'Feb 2025 – Mar 2026',
    location: 'Kissimmee, FL',
    bullets: [
      'Built separate infrastructure environments for Elasticsearch and Couchbase Capella, including Elasticsearch in an air-gapped environment.',
      'Managed an environment that ran 24/7 and supported a development team of 50+ engineers.',
    ],
  },
  { title: 'DevOps Engineer', org: 'Scholar IT Solutions Inc.', period: 'Feb 2024 – Feb 2025', bullets: ['Automated supply chain and ERP integrations, working with Python and REST APIs.'] },
  { title: 'Graduate Research Assistant', org: 'Wichita State University', period: 'Aug 2022 – Dec 2023', bullets: [] },
  { title: 'DevOps Engineer', org: 'Synchrony', period: 'Sep 2020 – Nov 2021', location: 'Bengaluru, India', bullets: ['Strengthened production reliability through centralized logging (ELK), real-time monitoring and security patching.'] },
  { title: 'DevOps / System Administrator', org: 'Valdel Engineers & Constructors', period: 'Jun 2018 – Sep 2020', location: 'Bengaluru, India', bullets: [] },
];

export const EDUCATION: Study[] = [
  { degree: "Master's degree, Management", school: 'Wichita State University', period: 'Jan 2022 – Dec 2023' },
  { degree: "Bachelor's degree, Engineering", school: 'Acharya Nagarjuna University', period: 'Aug 2014 – May 2018' },
];

export type Tone = 'blue' | 'teal' | 'amber';
export interface SkillGroup { name: string; tone: Tone; items: string[] }

// Tools most relevant to the case studies come first in each group.
export const SKILL_GROUPS: SkillGroup[] = [
  { name: 'Delivery & Migration', tone: 'blue', items: ['GitHub Enterprise', 'GitHub Actions', 'Jenkins', 'GitLab CI', 'Harness', 'CI/CD', 'GitOps', 'migration validation'] },
  { name: 'Cloud & Platform', tone: 'blue', items: ['AWS', 'Google Cloud', 'Kubernetes', 'Rancher', 'RKE2', 'Docker', 'Helm', 'Terraform', 'Ansible'] },
  { name: 'Reliability & Security', tone: 'amber', items: ['Elasticsearch/ELK', 'Couchbase Capella', 'Prometheus', 'Grafana', 'HashiCorp Vault', 'observability', 'security patching', 'air-gapped environments'] },
  { name: 'Automation & AI', tone: 'teal', items: ['Python', 'PowerShell', 'Node.js', 'REST APIs', 'AI-assisted diagnostics', 'reproducible AI environments', 'local inference'] },
];

export interface FocusArea { id: string; title: string; tag: string; tone: Tone; summary: string; evidence: string[]; slug?: string; slugLabel?: string }

// Public-safe wording only. Wording that still awaits approval lives in the git-excluded src/data/pending.ts
// and is shown in `astro dev` only (see src/pending.ts).
export const FOCUS_AREAS: FocusArea[] = [
  {
    id: 'migration', title: 'Enterprise Migration & Release Engineering', tag: 'Platform · CI/CD', tone: 'blue',
    summary: 'GitHub Enterprise repository migrations across source environments, reusable GitHub Actions workflows, CI/CD modernization, and post-migration validation.',
    evidence: ['Computer Enterprises, Inc.: build and maintain automation for enterprise GitHub migrations.', 'Build validation checks for migrated repositories and their configuration.', 'Support CI/CD migration and post-migration verification.'],
    slug: 'github-migration-automation', slugLabel: 'Migration & validation case study',
  },
  {
    id: 'cloud', title: 'Cloud & Kubernetes Platforms', tag: 'Platform · CI/CD', tone: 'blue',
    summary: 'Kubernetes platform modernization and delivery environments on AWS and Google Cloud.',
    evidence: ['Disney Cruise Line (System Engineer): Kubernetes platform modernization.'],
    slug: 'disney-cruise-line-platform-modernization', slugLabel: 'Platform modernization case study',
  },
  {
    id: 'reliability', title: 'Production Reliability & Platform Security', tag: 'Validation · Operations', tone: 'amber',
    summary: 'Air-gapped Elasticsearch infrastructure, separate Couchbase Capella environments, support for 50+ engineers, and operating a 24/7 environment.',
    evidence: ['Disney Cruise Line: built separate Elasticsearch and Couchbase Capella environments, including Elasticsearch in an air-gapped environment.', 'Disney Cruise Line: managed an environment that ran 24/7 and supported a development team of 50+ engineers.', 'Synchrony: centralized logging (ELK), real-time monitoring and security patching.'],
    slug: 'synchrony-production-reliability', slugLabel: 'Production reliability case study',
  },
  {
    id: 'ai', title: 'AI Infrastructure & DevOps Automation', tag: 'AI · Inference', tone: 'teal',
    summary: 'Where platform engineering meets AI: reproducible AI environments, local inference, and AI-assisted diagnostics for pipeline troubleshooting.',
    evidence: ['macOS DevOps Workstation: AI profiles that prepare a Python and local-inference runtime, with a localhost-only Ollama check, verified on one Apple Silicon Mac.', 'Exploring AI-assisted diagnostics for pipeline failure triage.'],
    slug: 'macos-devops-workstation', slugLabel: 'macOS DevOps Workstation case study',
  },
];
