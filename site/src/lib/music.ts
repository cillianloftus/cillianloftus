/** music.'s own figures, read from its public home page at build time, so the
 * Studio Loftus section doesn't go stale. If the page is unreachable or has
 * been reworded, the last known figures are used and the build carries on. */
const SNAPSHOT = { albums: '15,357', tracks: '73,819', songs: '2,229', scored: '626' };

export async function getMusicStats(): Promise<typeof SNAPSHOT> {
	try {
		const response = await fetch('https://music.cillianloftus.com/', { signal: AbortSignal.timeout(8000) });
		if (!response.ok) return SNAPSHOT;
		const text = (await response.text())
			.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ')
			.replace(/<[^>]+>/g, ' ')
			.replace(/\s+/g, ' ');
		const library = text.match(/([\d,]+) albums ([\d,]+) tracks/);
		const ratings = text.match(/Ratings ([\d,]+) ([\d,]+) albums scored/);
		if (!library || !ratings) return SNAPSHOT;
		return { albums: library[1], tracks: library[2], songs: ratings[1], scored: ratings[2] };
	} catch {
		return SNAPSHOT;
	}
}
