import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { MemoryStorage } from '../testing/memory-fixtures.js';
import { BaseCache } from './base-cache.js';
import { FileIndex } from './file-index.js';

beforeEach(() => {
	vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});

afterEach(() => {
	vi.restoreAllMocks();
});

describe('state files cut off mid-write', () => {
	test('a truncated base cache loads empty and can be saved again', async () => {
		const storage = new MemoryStorage();
		await storage.write('base-cache.json', '{"a":"one","b":"tw');
		const bases = new BaseCache(storage);

		await bases.load();

		expect(bases.get('a')).toBeUndefined();
		expect(console.warn).toHaveBeenCalledOnce();
		bases.set('a', 'fresh');
		await bases.save();
		const reloaded = new BaseCache(storage);
		await reloaded.load();
		expect(reloaded.get('a')).toBe('fresh');
	});

	test('a truncated index loads empty', async () => {
		const storage = new MemoryStorage();
		await storage.write('index.json', '{"entries":[{"fileId":"a","pa');
		const index = new FileIndex(storage);

		await index.load();

		expect(index.entries()).toEqual([]);
		expect(console.warn).toHaveBeenCalledOnce();
	});
});
