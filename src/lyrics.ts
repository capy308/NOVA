export interface TimedLyricLine {
	timeMs: number;
	text: string;
}

export class TimedLyricsCache {
	private readonly entries = new Map<string, TimedLyricLine[]>();

	constructor(private readonly limit = 24) {
		if (!Number.isInteger(limit) || limit < 1) {
			throw new RangeError("Lyrics cache limit must be a positive integer.");
		}
	}

	get(key: string): TimedLyricLine[] | undefined {
		const lines = this.entries.get(key);
		if (lines === undefined) return undefined;
		this.entries.delete(key);
		this.entries.set(key, lines);
		return lines;
	}

	set(key: string, lines: TimedLyricLine[]): void {
		this.entries.delete(key);
		this.entries.set(key, lines);
		while (this.entries.size > this.limit) {
			const oldest = this.entries.keys().next().value;
			if (oldest === undefined) return;
			this.entries.delete(oldest);
		}
	}
}

export function getSyncedLyrics(response: unknown): string | null {
	if (response === null || typeof response !== "object" || Array.isArray(response)) {
		throw new Error("LRCLIB returned an invalid response.");
	}

	if (!("syncedLyrics" in response)) return null;
	const lyrics = response.syncedLyrics;
	if (lyrics === null || lyrics === undefined) return null;
	if (typeof lyrics !== "string") {
		throw new Error("LRCLIB returned invalid synchronized lyrics.");
	}
	return lyrics;
}

export function parseTimedLyrics(source: string): TimedLyricLine[] {
	const lines: TimedLyricLine[] = [];
	const timestampPattern = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]/g;

	for (const rawLine of source.split(/\r?\n/)) {
		const timestamps = [...rawLine.matchAll(timestampPattern)];
		const text = rawLine.replace(timestampPattern, "").trim();
		if (!text) continue;

		for (const match of timestamps) {
			const minutes = Number(match[1]);
			const seconds = Number(match[2]);
			const milliseconds = Number((match[3] ?? "").padEnd(3, "0").slice(0, 3));
			if (seconds >= 60) continue;
			lines.push({
				timeMs: minutes * 60_000 + seconds * 1000 + milliseconds,
				text
			});
		}
	}

	return lines.sort((a, b) => a.timeMs - b.timeMs);
}
