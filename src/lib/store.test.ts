import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { parse, serialize } from './progress.ts';
import * as store from './store.ts';

const KEY = 'ccar-f-exam-english';
const saved = new Map<string, string>();
let full = false;

Object.assign(globalThis, {
	localStorage: {
		getItem: (key: string) => saved.get(key) ?? null,
		setItem: (key: string, value: string) => {
			if (full) throw new Error('QuotaExceededError');
			saved.set(key, value);
		},
	},
});

beforeEach(() => saved.clear());

test('a change keeps the marks that another page saved in the meantime', () => {
	store.setDone('hold', true);
	const other = parse(saved.get(KEY)!)!;
	other.learned['topic-1-1'] = { on: true, at: 1 };
	saved.set(KEY, serialize(other));

	store.setNote('hold', 'держаться');

	assert.equal(store.isDone('topic-1-1'), true);
	assert.equal(store.isDone('hold'), true);
	assert.equal(parse(saved.get(KEY)!)!.notes.hold.text, 'держаться');
});

test('a mark can be removed even if the clock went back', () => {
	const future = Date.now() + 1_000_000;
	saved.set(KEY, serialize({ learned: { hold: { on: true, at: future } }, notes: {} }));
	store.setDone('hold', false);
	assert.deepEqual(parse(saved.get(KEY)!)!.learned.hold, { on: false, at: future + 1 });
});

test('when the browser blocks storage, marks stay until the page closes', () => {
	full = true;
	store.setDone('hold', true);
	store.setDone('land', true);
	assert.equal(store.blocked, true);
	assert.equal(store.isDone('hold') && store.isDone('land'), true);
});
