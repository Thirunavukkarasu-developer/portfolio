import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const blogsCollection = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/blogs" }),
  schema: z.object({
    title: z.string(),
    publishedDate: z.date(),
    draft: z.boolean(),
    description: z.string(),
    authors: z.array(z.string()).optional(),
    popularTags: z.string().optional(),
  }),
});

export const collections = {
  blogs: blogsCollection,
};
