import { describe, expect, test } from "bun:test";
import { getSyncedLyrics, parseTimedLyrics, TimedLyricsCache } from "../src/lyrics";

describe("parseTimedLyrics", () => {
	test("parses fractional timestamps and skips empty lines", () => {
		expect(parseTimedLyrics("[00:01.2]First line\n[00:02.34]Second line\n[00:03.456]")).toEqual([
			{ timeMs: 1200, text: "First line" },
			{ timeMs: 2340, text: "Second line" }
		]);
	});

	describe("getSyncedLyrics", () => {
		test("accepts synchronized text and treats absent text as a miss", () => {
			expect(getSyncedLyrics({ syncedLyrics: "[00:01.00]Hello" })).toBe("[00:01.00]Hello");
			expect(getSyncedLyrics({ syncedLyrics: null })).toBeNull();
			expect(getSyncedLyrics({ plainLyrics: "Hello" })).toBeNull();
		});

		test("rejects malformed response shapes", () => {
			expect(() => getSyncedLyrics(null)).toThrow("LRCLIB returned an invalid response.");
			expect(() => getSyncedLyrics({ syncedLyrics: 42 })).toThrow(
				"LRCLIB returned invalid synchronized lyrics."
			);
		});
	});

	describe("TimedLyricsCache", () => {
		test("refreshes recently used entries and evicts the least recently used", () => {
			const cache = new TimedLyricsCache(2);
			const first = [{ timeMs: 1000, text: "First" }];
			const second = [{ timeMs: 2000, text: "Second" }];
			const third = [{ timeMs: 3000, text: "Third" }];

			cache.set("first", first);
			cache.set("second", second);
			expect(cache.get("first")).toBe(first);
			cache.set("third", third);

			expect(cache.get("second")).toBeUndefined();
			expect(cache.get("first")).toBe(first);
			expect(cache.get("third")).toBe(third);
		});

		test("rejects an invalid capacity", () => {
			expect(() => new TimedLyricsCache(0)).toThrow(
				"Lyrics cache limit must be a positive integer."
			);
		});
	});

	test("duplicates repeated timestamps and sorts the result", () => {
		expect(parseTimedLyrics("[00:03.00]Later\n[00:01.00][00:02.00]Repeated")).toEqual([
			{ timeMs: 1000, text: "Repeated" },
			{ timeMs: 2000, text: "Repeated" },
			{ timeMs: 3000, text: "Later" }
		]);
	});

	test("ignores malformed timestamps", () => {
		expect(parseTimedLyrics("[00:61.00]Invalid\nNo timestamp")).toEqual([]);
	});
});
