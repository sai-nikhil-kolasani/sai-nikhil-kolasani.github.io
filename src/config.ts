export const OWNER_NAME = 'Sai Nikhil Kolasani';
export const SITE_TITLE = 'Sai Nikhil Kolasani | AI & DevOps Engineer';
export const SITE_DESCRIPTION =
  'Portfolio of Sai Nikhil Kolasani, an AI & DevOps engineer building GitHub migration automation, CI/CD, reproducible developer environments and local-first AI tools.';
export const TRANSITION_API = true;

// Anything set to null or [] is hidden everywhere until real content is supplied.
export const GITHUB_URL: string | null = 'https://github.com/nikhil-kolasani';
export const LINKEDIN_URL: string | null = 'https://www.linkedin.com/in/sai-nikhil-9966151a9/';
export const CONTACT_EMAIL: string | null = null;

// Portrait is a reviewed web asset in public/images/.
export const PORTRAIT: string | null = '/images/portrait.jpeg';

export interface Role { title: string; org: string; period: string; location?: string; note?: string; bullets: string[] }
export interface Study { degree: string; school: string; period: string }

// Titles, employers and dates come from the LinkedIn profile export. Phone and email are intentionally not included.
export const EXPERIENCE: Role[] = [
  {
    title: 'Sr DevOps Engineer',
    org: 'AbbVie',
    period: 'Mar 2026 – Present',
    location: 'Austin, TX',
    note: 'Working through CEI',
    bullets: [
      'Built GitHub Actions CI/CD pipelines for regulated healthcare applications while keeping compliance controls in place.',
      'Added AI-assisted log analysis and failure triage to the pipelines.',
      'Standardized reusable workflow templates so teams can onboard new pipelines faster.',
    ],
  },
  {
    title: 'AI DevOps Developer',
    org: 'CEI',
    period: 'Mar 2026 – Present',
    location: 'Austin, TX',
    bullets: [
      'DevOps automation and CI/CD modernization across healthcare, retail, finance, oil & gas, supply chain and enterprise technology.',
      'Focus areas: GitHub Actions, pipeline development, AI-assisted automation and platform engineering.',
    ],
  },
  {
    title: 'System Engineer',
    org: 'The Walt Disney Company · Disney Cruise Line',
    period: 'Feb 2025 – Mar 2026',
    location: 'Kissimmee, FL',
    bullets: [
      'Led the migration of legacy Rancher clusters to RKE2.',
      'Built CI/CD pipelines across GitHub Actions, Jenkins, GitLab CI and Harness, standardizing deployment automation on AWS and GCP.',
      'Implemented GitOps and Infrastructure as Code with Terraform for faster environment provisioning.',
      'Deployed Elasticsearch for centralized logging and search, and Couchbase as the high-availability NoSQL database for key fleet applications.',
    ],
  },
  {
    title: 'DevOps Engineer',
    org: 'Scholar IT Solutions Inc.',
    period: 'Feb 2024 – Feb 2025',
    bullets: [
      'Automated supply chain and ERP integrations, including purchase-order workflows (SAP, Oracle ERP).',
      'Built Python backend and REST API integrations, with AWS CloudWatch monitoring and Power BI reporting.',
    ],
  },
  {
    title: 'Graduate Research Assistant',
    org: 'Wichita State University',
    period: 'Aug 2022 – Dec 2023',
    bullets: [],
  },
  {
    title: 'DevOps Engineer',
    org: 'Synchrony',
    period: 'Sep 2020 – Nov 2021',
    location: 'Bengaluru, India',
    bullets: [
      'Strengthened production reliability with centralized logging (ELK), real-time monitoring and security patching.',
      'Worked with AWS, Kubernetes (EKS), Nginx and event-driven messaging (RabbitMQ, Google Pub/Sub).',
    ],
  },
  {
    title: 'DevOps / System Administrator',
    org: 'Valdel Engineers & Constructors',
    period: 'Jun 2018 – Sep 2020',
    location: 'Bengaluru, India',
    bullets: [
      'CI/CD and release automation with Jenkins and GitLab CI; infrastructure as code with Terraform and Ansible.',
      'Container orchestration on Docker and Kubernetes, monitoring with Prometheus and Grafana, and secrets management with HashiCorp Vault.',
    ],
  },
];

export const EDUCATION: Study[] = [
  { degree: "Master's degree, Management", school: 'Wichita State University', period: 'Jan 2022 – Dec 2023' },
  { degree: "Bachelor's degree, Engineering", school: 'Acharya Nagarjuna University', period: 'Aug 2014 – May 2018' },
];

export const SKILLS = ['GitHub Actions', 'CI/CD automation', 'GitHub migrations', 'Node.js', 'PowerShell', 'Developer tooling'];
