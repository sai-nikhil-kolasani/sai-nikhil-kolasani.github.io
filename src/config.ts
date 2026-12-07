export const OWNER_NAME = 'Sai Nikhil Kolasani';
export const SITE_TITLE = 'Sai Nikhil Kolasani | AI Infrastructure & DevOps Engineer';
export const SITE_DESCRIPTION =
  'Portfolio of Sai Nikhil Kolasani, an AI infrastructure and DevOps engineer building GitHub migration automation, CI/CD and reproducible environments for local-first AI workloads.';
export const TRANSITION_API = true;

// Anything set to null or [] is hidden everywhere until real content is supplied.
export const GITHUB_URL: string | null = 'https://github.com/nikhil-kolasani';
export const LINKEDIN_URL: string | null = 'https://www.linkedin.com/in/sai-nikhil-9966151a9/';
export const CONTACT_EMAIL: string | null = null;

// Portrait is a reviewed web asset in public/images/.
// Small square header photo (36–44px). Leave null to show the SK monogram.
export const HEADER_PHOTO: string | null = '/images/header-photo.jpg';
export const PORTRAIT: string | null = '/images/portrait.jpeg';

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
      'Built dedicated infrastructure for Elasticsearch and Couchbase Capella, including Elasticsearch in an air-gapped environment.',
      'Managed a 24/7 production environment and supported a development team of 50+ engineers.',
      'Took part in an on-site visit with Disney Cruise Line as an engineer.',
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

export const SKILLS = ['GitHub Actions', 'CI/CD automation', 'GitHub migrations', 'Node.js', 'PowerShell', 'Developer tooling'];
