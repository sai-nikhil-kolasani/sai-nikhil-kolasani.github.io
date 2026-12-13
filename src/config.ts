export const OWNER_NAME = 'Sai Nikhil Kolasani';
export const DISPLAY_NAME = 'Sai Nikhil Kolasani';
export const POSITIONING = 'AI Infrastructure, DevOps & Platform Engineering';
// The Home <title>, kept at 60 characters or fewer for search results.
export const SITE_TITLE = `${DISPLAY_NAME} | AI Infrastructure & DevOps Engineering`;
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
// Public phone shown on the Contact page: href value and display text.
export const CONTACT_PHONE = { tel: '+18139661234', display: '+1-813-966-1234' };

// Header avatar (36–44px) is the cap photo; the original suit portrait is the large portrait on Home, the AI narration panel and About.
export const HEADER_PHOTO: string | null = '/images/header-photo.webp';
export const ABOUT_PHOTO: string | null = '/images/about-photo.jpg';

export type Tone = 'blue' | 'teal' | 'amber';

// Titles, employers and dates come from the LinkedIn profile export. This list is the single source for the
// career journey on Work and the journey preview on Home. `short` is the chip label on Work; `preview` is the
// name and note on the Home preview (entries without one are folded into a neighbouring preview item).
// Logos are optimized copies of files supplied by the owner, in public/images/organizations/.
export interface Entry { id: string; title: string; org: string; period: string; logo: string; short: string; preview?: [string, string] }

export const EXPERIENCE: Entry[] = [
  { id: 'cei', title: 'AI DevOps Developer', org: 'Computer Enterprises, Inc.', period: 'Mar 2026 – Present', logo: '/images/organizations/cei-sm.webp', short: 'CEI', preview: ['CEI', 'AI DevOps'] },
  // Working label pending approval of the exact public wording.
  { id: 'disney', title: 'System Engineer', org: 'Disney Cruise Line', period: 'Feb 2025 – Mar 2026', logo: '/images/organizations/disney-cruise-line-sm.webp', short: 'Disney', preview: ['Disney', 'Platform delivery'] },
  { id: 'scholar', title: 'DevOps Engineer', org: 'Scholar IT Solutions Inc.', period: 'Feb 2024 – Feb 2025', logo: '/images/organizations/scholar-it-solutions-sm.webp', short: 'Scholar', preview: ['Scholar', 'DevOps Engineer'] },
  { id: 'wsu-gra', title: 'Graduate Research Assistant', org: 'Wichita State University', period: 'Aug 2022 – Dec 2023', logo: '/images/organizations/wichita-state-university-sm.webp', short: 'WSU · Research' },
  { id: 'synchrony', title: 'DevOps Engineer', org: 'Synchrony', period: 'Sep 2020 – Nov 2021', logo: '/images/organizations/synchrony-sm.webp', short: 'Synchrony', preview: ['Synchrony', 'DevOps Engineer'] },
  { id: 'valdel', title: 'DevOps / System Administrator', org: 'Valdel Engineers & Constructors', period: 'Jun 2018 – Sep 2020', logo: '/images/organizations/valdel-sm.webp', short: 'Valdel', preview: ['Valdel', 'DevOps / SysAdmin'] },
];

export const EDUCATION: Entry[] = [
  { id: 'wsu-masters', title: "Master's degree, Management", org: 'Wichita State University', period: 'Jan 2022 – Dec 2023', logo: '/images/organizations/wichita-state-university-sm.webp', short: "WSU · Master's", preview: ['Wichita State', "Master's, research"] },
  { id: 'anu', title: "Bachelor's degree, Engineering", org: 'Acharya Nagarjuna University', period: 'Aug 2014 – May 2018', logo: '/images/organizations/acharya-nagarjuna-university-sm.webp', short: 'ANU', preview: ['ANU', 'Engineering, 2014–2018'] },
];

// Education and roles in chronological order of their start month.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const start = (e: Entry) => { const [m, y] = e.period.split(' '); return Number(y) * 12 + MONTHS.indexOf(m); };
export const CAREER = [...EDUCATION.map((e) => ({ ...e, kind: 'Education' })), ...EXPERIENCE.map((e) => ({ ...e, kind: 'Role' }))].sort((a, b) => start(a) - start(b));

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
