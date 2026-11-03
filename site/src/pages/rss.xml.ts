import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import type { PortableTextBlock } from '@portabletext/types';
import { getWritingEntries, portableTextToHtml, sanityConfigured } from '../lib/sanity';

export async function GET(context: APIContext) {
	const entries = sanityConfigured ? await getWritingEntries() : [];

	return rss({
		title: 'Cillian Loftus',
		description: 'Articles, poetry, and dissertation writing from Cillian Loftus.',
		site: context.site ?? 'https://cillianloftus.com',
		items: entries.map((entry) => ({
			title: entry.title,
			pubDate: new Date(entry.date),
			description: entry.summary,
			// Inline figureReference blocks (see writing.body's schema) have no
			// plain-text/portable-text representation of their own, RSS readers
			// get the prose without them rather than a broken feed entry.
			content: entry.body
				? portableTextToHtml(entry.body.filter((block): block is PortableTextBlock => block._type === 'block'))
				: undefined,
			link: `/writing/${entry.slug}/`,
			categories: [entry.category],
		})),
	});
}
