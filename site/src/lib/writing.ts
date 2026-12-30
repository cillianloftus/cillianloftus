/** Small readings of a piece of writing, shared by its sheet and its page. */
import type { WritingEntry } from './types';

type Block = { _type: string; style?: string; children?: { text?: string }[] };

const textOf = (block: Block) => (block.children ?? []).map((child) => child.text ?? '').join('');

export function paragraphs(entry: WritingEntry): string[] {
	return ((entry.body ?? []) as unknown as Block[]).filter((block) => block._type === 'block').map(textOf);
}

/** About 230 words a minute. */
export function readingMinutes(entry: WritingEntry): number {
	return Math.max(1, Math.round(paragraphs(entry).join(' ').split(/\s+/).length / 230));
}

/** "SAUL Dissertation Prize, 2026 - Joint Winner" reads as the prize alone. */
export function shortAward(award: string): string {
	return award.replace(/,?\s+20\d\d\b.*$/, '');
}

export function slugify(text: string): string {
	return text
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/(^-|-$)/g, '');
}

export interface Chapter {
	text: string;
	id: string;
	/** The bibliography has none. */
	number?: number;
}

/** A top-level H2 marks a chapter; each gets an anchor on the one page. */
export function chapters(entry: WritingEntry): Chapter[] {
	const found: Chapter[] = ((entry.body ?? []) as unknown as Block[])
		.filter((block) => block._type === 'block' && block.style === 'h2')
		.map((block, i) => ({
			// A number typed into the heading would show twice beside ours.
			text: textOf(block).replace(/^\d+\s*·\s*/, ''),
			id: slugify(textOf(block)),
			number: i + 1,
		}));
	if (entry.bibliography?.length) found.push({ text: 'Bibliography', id: 'bibliography-heading' });
	return found;
}

export const categoryLabels = {
	article: 'Article',
	poetry: 'Poetry',
	dissertation: 'Dissertation',
	chapbook: 'Chapbook',
};
