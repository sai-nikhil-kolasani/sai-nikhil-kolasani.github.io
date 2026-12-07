import { z, defineCollection } from "astro:content";

// To add a project: create src/content/projects/<slug>.md following this schema.
// Set `featured: true` to show it on the home page; set `draft: true` to hide it.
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
    demoUrl: z.string().url().optional(),
    // Only set sourceUrl for public repositories.
    sourceUrl: z.string().url().optional(),
  }),
});

export const collections = { projects };
