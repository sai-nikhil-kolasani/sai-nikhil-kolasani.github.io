export const OWNER_NAME = 'Sai Nikhil Kolasani';
export const DISPLAY_NAME = 'Mr. Sai Nikhil Kolasani';
export const POSITIONING = 'AI Infrastructure, DevOps & Platform Engineering';
export const SITE_TITLE = `${DISPLAY_NAME} | ${POSITIONING}`;
export const SITE_DESCRIPTION =
  'Portfolio of Mr. Sai Nikhil Kolasani: enterprise GitHub migrations, hybrid CI/CD platforms, production reliability, and reproducible environments for AI workloads.';
export const TRANSITION_API = true;

export const HERO_BLURB =
  'I modernize enterprise software delivery across GitHub migrations, hybrid CI/CD platforms, and production operations. In my current role, I apply AI-assisted automation to engineering workflows and build repeatable environments for AI workloads.';

export const ABOUT_INTRO = [
  'At Computer Enterprises, Inc., I build automation for enterprise GitHub migrations and work on AI-assisted pipeline diagnostics and reusable GitHub Actions workflows. In personal projects I build reproducible environments for AI workloads: the macOS DevOps Workstation and Ayyan Scribe, a Windows app that transcribes meetings locally.',
  'That work builds on 5+ years in enterprise delivery and operations. At Disney Cruise Line I contributed to the Rancher-to-RKE2 migration, worked on on-prem delivery with Helm, Jenkins and Harness, and built separate Elasticsearch and Couchbase Capella environments. At Synchrony I worked on centralized logging, monitoring and security patching. I build post-migration checks that compare repository settings and custom properties, verify app access where applicable, and flag CI/CD items that need follow-up.',
];

// Anything set to null or [] is hidden everywhere until real content is supplied.
export const GITHUB_URL: string | null = 'https://github.com/nikhil-kolasani';
export const LINKEDIN_URL: string | null = 'https://www.linkedin.com/in/sai-nikhil-9966151a9/';
export const CONTACT_EMAIL: string | null = null;

// Header photo (36–44px) is a square crop of the suit portrait; the cap photo sits beside the home intro and About.
export const HEADER_PHOTO: string | null = '/images/header-photo.jpg';
export const ABOUT_PHOTO: string | null = '/images/about-photo.jpg';

export type Tone = 'blue' | 'teal' | 'amber';

// Titles, employers and dates come from the LinkedIn profile export. Phone and email are intentionally not included.
// Company and school marks are initials tiles; official marks were not sourced.
export interface Entry { title: string; org: string; period: string; initials: string }

export const EXPERIENCE: Entry[] = [
  { title: 'AI DevOps Developer', org: 'Computer Enterprises, Inc.', period: 'Mar 2026 – Present', initials: 'CEI' },
  // Working label pending approval of the exact public wording.
  { title: 'System Engineer', org: 'Disney Cruise Line', period: 'Feb 2025 – Mar 2026', initials: 'DCL' },
  { title: 'DevOps Engineer', org: 'Scholar IT Solutions Inc.', period: 'Feb 2024 – Feb 2025', initials: 'SIT' },
  { title: 'Graduate Research Assistant', org: 'Wichita State University', period: 'Aug 2022 – Dec 2023', initials: 'WSU' },
  { title: 'DevOps Engineer', org: 'Synchrony', period: 'Sep 2020 – Nov 2021', initials: 'SY' },
  { title: 'DevOps / System Administrator', org: 'Valdel Engineers & Constructors', period: 'Jun 2018 – Sep 2020', initials: 'VEC' },
];

export const EDUCATION: Entry[] = [
  { title: "Master's degree, Management", org: 'Wichita State University', period: 'Jan 2022 – Dec 2023', initials: 'WSU' },
  { title: "Bachelor's degree, Engineering", org: 'Acharya Nagarjuna University', period: 'Aug 2014 – May 2018', initials: 'ANU' },
];

export interface SkillGroup { name: string; tone: Tone; blurb: string; items: string[] }

export const SKILL_GROUPS: SkillGroup[] = [
  {
    name: 'AI & Automation', tone: 'teal',
    blurb: 'Used for AI-assisted engineering workflows at CEI and for my local-first personal projects.',
    items: ['AI-assisted diagnostics', 'reproducible AI environments', 'local inference', 'Ollama', 'Whisper.net', 'Python', 'PowerShell', 'Bash', 'Node.js', 'REST APIs'],
  },
  {
    name: 'Enterprise Migration & CI/CD', tone: 'blue',
    blurb: 'Used for GitHub migrations at CEI and for delivery pipelines at Disney Cruise Line.',
    items: ['GitHub Enterprise', 'GitHub Actions', 'reusable workflows', 'migration validation', 'Jenkins', 'GitLab CI', 'Harness', 'Bitbucket', 'CI/CD', 'GitOps'],
  },
  {
    name: 'Cloud & Platform', tone: 'blue',
    blurb: 'Used for hybrid on-prem and cloud delivery platforms at Disney Cruise Line and earlier roles.',
    items: ['AWS', 'Google Cloud', 'Kubernetes', 'Rancher', 'RKE2', 'Amazon EKS', 'Docker', 'Helm', 'Terraform', 'Ansible'],
  },
  {
    name: 'Reliability & Security', tone: 'amber',
    blurb: 'Used for production operations at Disney Cruise Line and Synchrony.',
    items: ['Elasticsearch/ELK', 'Couchbase Capella', 'Prometheus', 'Grafana', 'HashiCorp Vault', 'AWS CloudWatch', 'observability', 'security patching', 'air-gapped environments'],
  },
];

export interface EnterpriseWork { slug: string; title: string; category: string; summary: string; tags: string[] }

// Public-safe summaries. The full case studies are local drafts until their content is approved;
// they link only in `astro dev`. Wording that still awaits approval lives in the git-excluded src/data/pending.ts.
export const ENTERPRISE_WORK: EnterpriseWork[] = [
  {
    slug: 'github-migration-automation', title: 'Enterprise GitHub Migration & Validation', category: 'Migration · Validation',
    summary: 'Reusable migration and validation tooling for the GitHub-to-GitHub (EMU) and Bitbucket Cloud migration paths I worked on, and a GitLab.com pilot, with support for CI/CD and post-migration verification.',
    tags: ['GitHub EMU', 'Bitbucket Cloud', 'Validation'],
  },
  {
    slug: 'disney-cruise-line-platform-modernization', title: 'Disney Cruise Line Platform Modernization', category: 'Hybrid platforms · CI/CD',
    summary: 'Hybrid on-prem and cloud delivery: contributed to the Rancher-to-RKE2 migration and worked on on-prem delivery with Helm, Jenkins and Harness, with GitOps and Terraform.',
    tags: ['RKE2', 'Kubernetes', 'Helm', 'Terraform'],
  },
  {
    slug: 'synchrony-production-reliability', title: 'Synchrony Production Reliability', category: 'Reliability · Security',
    summary: 'Centralized logging (ELK), real-time monitoring and security patching for production systems.',
    tags: ['ELK', 'Monitoring', 'Security patching'],
  },
];
