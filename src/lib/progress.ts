/** Marks and notes of one reader. Each record keeps the time of its last change. */
export interface Progress {
	learned: Record<string, { on: boolean; at: number }>;
	notes: Record<string, { text: string; at: number }>;
}

const APP = 'ccar-f-exam-english';
const ID = /^[a-z0-9-]+$/;

export const emptyProgress = (): Progress => ({ learned: {}, notes: {} });

export const serialize = (progress: Progress) =>
	JSON.stringify({ app: APP, version: 1, ...progress }, null, 2);

/** Returns undefined when the text is not a progress file of this site. */
export function parse(text: string): Progress | undefined {
	let data: any;
	try {
		data = JSON.parse(text);
	} catch {
		return undefined;
	}
	if (data?.app !== APP || data.version !== 1) return undefined;

	const progress = emptyProgress();
	for (const [id, item] of Object.entries<any>(data.learned ?? {})) {
		if (ID.test(id) && typeof item?.on === 'boolean' && Number.isFinite(item.at)) {
			progress.learned[id] = { on: item.on, at: item.at };
		}
	}
	for (const [id, item] of Object.entries<any>(data.notes ?? {})) {
		if (ID.test(id) && typeof item?.text === 'string' && Number.isFinite(item.at)) {
			progress.notes[id] = { text: item.text, at: item.at };
		}
	}
	return progress;
}

/** Join two sets of progress. For each phrase the latest change wins. */
export function merge(current: Progress, incoming: Progress): Progress {
	const latest = <T extends { at: number }>(a: Record<string, T>, b: Record<string, T>) => {
		const result = { ...a };
		for (const [id, item] of Object.entries(b)) {
			if (!result[id] || item.at > result[id].at) result[id] = item;
		}
		return result;
	};
	return {
		learned: latest(current.learned, incoming.learned),
		notes: latest(current.notes, incoming.notes),
	};
}
