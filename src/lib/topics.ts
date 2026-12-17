import { getCollection } from 'astro:content';

export interface Topic {
	/** The key of the mark and the note in the saved progress. */
	id: string;
	domain: string;
	/** "1.4" */
	number: string;
	/** Address of the page without the language. */
	path: string;
	title: string;
	description: string;
	phrases: string[];
	sources: { title: string; url: string }[];
}

/** Topic pages are named by number: domain-1/4-required-order.md is topic 1.4. */
const TOPIC = /^domain-(\d)\/(\d)-[a-z0-9-]+$/;

/** All topics in order. The text comes from the page in this language, the rest from the English page. */
export async function loadTopics(locale?: string): Promise<Topic[]> {
	const pages = await getCollection('docs');
	const texts = new Map(pages.map((page) => [page.id, page.data]));
	const phrases = (await getCollection('phrases')).find((file) => file.id === 'en')!.data.phrases;

	return pages
		.flatMap((page) => {
			const match = page.id.match(TOPIC);
			if (!match) return [];
			const unknown = page.data.phrases.filter((id) => !(id in phrases));
			if (unknown.length) throw new Error(`${page.id}: unknown phrases: ${unknown.join(', ')}`);
			const text = texts.get(`${locale}/${page.id}`) ?? page.data;
			const [, domain, number] = match;
			return {
				id: `topic-${domain}-${number}`,
				domain,
				number: `${domain}.${number}`,
				path: `${page.id}/`,
				title: text.title,
				description: text.description ?? '',
				phrases: page.data.phrases,
				sources: page.data.sources,
			};
		})
		.sort((a, b) => a.number.localeCompare(b.number));
}

/** Address of a page in the current language. */
export const link = (path: string, locale?: string) =>
	[import.meta.env.BASE_URL.replace(/\/$/, ''), locale, path].filter((part) => part !== undefined).join('/');
