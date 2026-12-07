import { z, defineCollection } from "astro:content";

// To add a project: create src/content/projects/<slug>.md following this schema.
// `featured: true` shows it on the home page; `draft: true` keeps it out of the build.
// Images are optional and hidden when omitted; files live in public/images/.
const projects = defineCollection({
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    category: z.enum(["DevOps", "Local-first AI", "Automation"]),
    order: z.number().default(100),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
    status: z.string().optional(),
    tags: z.array(z.string()).default([]),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    role: z.string().optional(),
    results: z.array(z.string()).default([]),
    demoUrl: z.string().url().optional(),
    // Only set sourceUrl for public repositories.
    sourceUrl: z.string().url().optional(),
  }),
});

export const collections = { projects };
