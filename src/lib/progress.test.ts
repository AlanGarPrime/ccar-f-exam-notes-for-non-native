import assert from 'node:assert/strict';
import { test } from 'node:test';
import { emptyProgress, merge, parse, serialize } from './progress.ts';

test('a saved file opens with the same content', () => {
	const progress = {
		learned: { hold: { on: true, at: 1 } },
		notes: { land: { text: 'приземлиться в main', at: 2 } },
	};
	assert.deepEqual(parse(serialize(progress)), progress);
});

test('other files are rejected', () => {
	for (const text of ['', 'not json', 'null', '[]', '{"learned":{}}']) {
		assert.equal(parse(text), undefined);
	}
});

test('broken records are skipped, the rest is kept', () => {
	const file = JSON.parse(serialize({ ...emptyProgress(), learned: { hold: { on: true, at: 1 } } }));
	file.learned.land = { on: 'yes', at: 1 };
	file.notes = { drop: { text: 5, at: 1 } };
	assert.deepEqual(parse(JSON.stringify(file)), {
		learned: { hold: { on: true, at: 1 } },
		notes: {},
	});
});

test('the latest change wins, also when a mark was removed', () => {
	const here = { learned: { hold: { on: true, at: 5 }, land: { on: true, at: 1 } }, notes: {} };
	const there = { learned: { hold: { on: true, at: 2 }, land: { on: false, at: 3 } }, notes: {} };
	assert.deepEqual(merge(here, there).learned, {
		hold: { on: true, at: 5 },
		land: { on: false, at: 3 },
	});
});
