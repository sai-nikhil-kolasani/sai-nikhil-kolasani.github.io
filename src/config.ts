export const OWNER_NAME = 'Sai Nikhil Kolasani';
export const DISPLAY_NAME = 'Sai Nikhil Kolasani';
export const POSITIONING = 'AI Infrastructure, DevOps & Platform Engineering';
export const SITE_TITLE = `${DISPLAY_NAME} | ${POSITIONING}`;
export const SITE_DESCRIPTION =
  'Portfolio of Sai Nikhil Kolasani: enterprise GitHub migrations, hybrid CI/CD platforms, production reliability, and reproducible environments for AI workloads.';
export const TRANSITION_API = true;

export const HERO_BLURB =
  'I modernize enterprise software delivery across GitHub migrations, hybrid CI/CD platforms, and production operations. In my current role, I apply AI-assisted automation to engineering workflows and build repeatable environments for AI workloads.';

export const ABOUT_INTRO = [
  'At Computer Enterprises, Inc., I build automation for enterprise GitHub migrations and work on AI-assisted pipeline diagnostics and reusable GitHub Actions workflows. In personal projects I build reproducible environments for AI workloads: the macOS DevOps Workstation and Ayyan Scribe, a Windows app that transcribes meetings locally.',
  'That work builds on 5+ years in enterprise delivery and operations. At Disney Cruise Line I contributed to the Rancher-to-RKE2 migration, worked on on-prem delivery with Helm, Jenkins and Harness, and built separate Elasticsearch and Couchbase Capella environments. At Synchrony I worked on centralized logging, monitoring and security patching. I build post-migration checks that compare repository settings and custom properties, verify app access where applicable, and flag CI/CD items that need follow-up.',
];

// Anything set to null or [] is hidden everywhere until real content is supplied.
export const GITHUB_URL: string | null = 'https://github.com/sai-nikhil-kolasani';
export const LINKEDIN_URL: string | null = 'https://www.linkedin.com/in/sai-nikhil-9966151a9/';
export const CONTACT_EMAIL: string | null = null;

// Header avatar (36–44px) is the cap photo; the original suit portrait is the large portrait on Home, the AI narration panel and About.
export const HEADER_PHOTO: string | null = '/images/header-photo.jpg';
export const ABOUT_PHOTO: string | null = '/images/about-photo.jpg';

export type Tone = 'blue' | 'teal' | 'amber';

// Titles, employers and dates come from the LinkedIn profile export. Phone and email are intentionally not included.
// Logos are optimized copies of files supplied by the owner, in public/images/organizations/.
export interface Entry { title: string; org: string; period: string; logo: string }

export const EXPERIENCE: Entry[] = [
  { title: 'AI DevOps Developer', org: 'Computer Enterprises, Inc.', period: 'Mar 2026 – Present', logo: '/images/organizations/cei.webp' },
  // Working label pending approval of the exact public wording.
  { title: 'System Engineer', org: 'Disney Cruise Line', period: 'Feb 2025 – Mar 2026', logo: '/images/organizations/disney-cruise-line.webp' },
  { title: 'DevOps Engineer', org: 'Scholar IT Solutions Inc.', period: 'Feb 2024 – Feb 2025', logo: '/images/organizations/scholar-it-solutions.webp' },
  { title: 'Graduate Research Assistant', org: 'Wichita State University', period: 'Aug 2022 – Dec 2023', logo: '/images/organizations/wichita-state-university.webp' },
  { title: 'DevOps Engineer', org: 'Synchrony', period: 'Sep 2020 – Nov 2021', logo: '/images/organizations/synchrony.webp' },
  { title: 'DevOps / System Administrator', org: 'Valdel Engineers & Constructors', period: 'Jun 2018 – Sep 2020', logo: '/images/organizations/valdel.webp' },
];

export const EDUCATION: Entry[] = [
  { title: "Master's degree, Management", org: 'Wichita State University', period: 'Jan 2022 – Dec 2023', logo: '/images/organizations/wichita-state-university.webp' },
  { title: "Bachelor's degree, Engineering", org: 'Acharya Nagarjuna University', period: 'Aug 2014 – May 2018', logo: '/images/organizations/acharya-nagarjuna-university.webp' },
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
