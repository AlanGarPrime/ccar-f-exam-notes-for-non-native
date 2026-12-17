import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

const entry = z.strictObject({
	phrase: z.string().optional(),
	group: z.string().optional(),
	meaning: z.string().optional(),
	example: z.string().optional(),
	check: z.string().optional(),
});

export const collections = {
	docs: defineCollection({
		loader: docsLoader(),
		schema: docsSchema({
			// Only for the English topic pages: the other languages use the same lists.
			extend: z.object({
				phrases: z.array(z.string()).default([]),
				sources: z.array(z.strictObject({ title: z.string(), url: z.url() })).default([]),
			}),
		}),
	}),
	phrases: defineCollection({
		loader: glob({ pattern: '*.yml', base: './phrases' }),
		schema: z.strictObject({
			ui: z.record(z.string(), z.string()).default({}),
			groups: z.record(z.string(), z.string()).default({}),
			phrases: z.record(z.string(), entry),
		}),
	}),
};
