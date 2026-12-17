import { emptyProgress, merge, parse, serialize, type Progress } from './progress.ts';

const KEY = 'ccar-f-exam-english';

/** What the browser has saved. If the browser blocks storage, it lives until the page closes. */
export let progress: Progress = emptyProgress();
export let blocked = false;

export const isDone = (id: string) => progress.learned[id]?.on ?? false;
export const noteOf = (id: string) => progress.notes[id]?.text ?? '';

export function load() {
	if (blocked) return;
	try {
		progress = parse(localStorage.getItem(KEY) ?? '') ?? emptyProgress();
	} catch {
		blocked = true;
	}
}

/** Reads before it writes, so a mark made on another open page is not lost. */
function change(edit: (current: Progress) => Progress) {
	load();
	progress = edit(progress);
	try {
		localStorage.setItem(KEY, serialize(progress));
	} catch {
		blocked = true;
	}
}

/** The time of a change. It always grows, even if the clock of the computer goes back. */
const after = (previous?: { at: number }) => Math.max(Date.now(), (previous?.at ?? 0) + 1);

export const setDone = (id: string, on: boolean) =>
	change((current) => ({
		...current,
		learned: { ...current.learned, [id]: { on, at: after(current.learned[id]) } },
	}));

export const setNote = (id: string, text: string) =>
	change((current) => ({
		...current,
		notes: { ...current.notes, [id]: { text, at: after(current.notes[id]) } },
	}));

export const add = (incoming: Progress) => change((current) => merge(current, incoming));

/** Draws the page now and again when another tab or page changes the progress. */
export function watch(render: () => void) {
	const refresh = () => {
		load();
		render();
	};
	window.addEventListener('storage', (event) => {
		if (event.key === KEY) refresh();
	});
	// The Back button can show an old copy of the page.
	window.addEventListener('pageshow', (event) => {
		if (event.persisted) refresh();
	});
	refresh();
}
