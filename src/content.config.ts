import { defineCollection } from "astro:content"
import { glob } from "astro/loaders"
import { z } from "astro/zod"

// Every content/*.md file becomes a page at /<filename>. index.md is the homepage.
const pages = defineCollection({
  loader: glob({ pattern: "*.md", base: "./content" }),
  // Strict, so a typo such as "Draft:" stops the build instead of being ignored.
  schema: z.strictObject({
    title: z.string(),
    description: z.string().optional(),
    draft: z.boolean().default(false),
  }),
})

export const collections = { pages }
