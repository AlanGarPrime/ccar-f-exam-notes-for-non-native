import { getCollection } from 'astro:content';

export interface Phrase {
	id: string;
	phrase: string;
	/** English example as HTML parts: odd parts are the highlighted phrase. */
	example: string[];
	exampleTranslation?: string;
	meaning: string;
	check: string;
	translated: boolean;
}

export interface PhraseGroup {
	id: string;
	title: string;
	phrases: Phrase[];
}

/** Merge the base file (en.yml) with the file of one language. */
export async function loadPhrases(lang: string) {
	const files = await getCollection('phrases');
	const base = files.find((file) => file.id === 'en')?.data;
	if (!base) throw new Error('phrases/en.yml is missing.');

	// A typo in a key would silently drop a translation, so stop the build.
	for (const { id: file, data } of files) {
		for (const section of ['ui', 'groups', 'phrases'] as const) {
			const unknown = Object.keys(data[section]).filter((key) => !(key in base[section]));
			if (unknown.length) {
				throw new Error(`phrases/${file}.yml: unknown keys in "${section}": ${unknown.join(', ')}`);
			}
		}
	}

	const local = lang === 'en' ? undefined : files.find((file) => file.id === lang)?.data;
	const groups: PhraseGroup[] = Object.entries(base.groups).map(([id, title]) => ({
		id,
		title: local?.groups[id] ?? title,
		phrases: [],
	}));

	for (const [id, source] of Object.entries(base.phrases)) {
		const { phrase, group, meaning, example, check } = source;
		if (!phrase || !group || !meaning || !example || !check) {
			throw new Error(`phrases/en.yml: "${id}" needs phrase, group, meaning, example and check.`);
		}
		const parts = example.split('*');
		if (parts.length < 3 || parts.length % 2 === 0) {
			throw new Error(`phrases/en.yml: mark the phrase in the example of "${id}" with *asterisks*.`);
		}
		const target = groups.find((item) => item.id === group);
		if (!target) throw new Error(`phrases/en.yml: "${id}" has an unknown group "${group}".`);

		const translation = local?.phrases[id];
		target.phrases.push({
			id,
			phrase,
			example: parts,
			exampleTranslation: translation?.example,
			meaning: translation?.meaning ?? meaning,
			check: translation?.check ?? check,
			translated: lang === 'en' || Boolean(translation?.meaning),
		});
	}

	return { groups, ui: { ...base.ui, ...local?.ui } };
}
