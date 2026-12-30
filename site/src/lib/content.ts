/** Content shared by several pages, fetched once per build. */
import { getDrawings, getProjects, getWritingEntries, sanityConfigured } from './sanity';
import type { Drawing, Project, StandaloneDrawing, WritingEntry } from './types';
import type { Area } from './design';

export interface ListedDrawing extends Drawing {
	date?: string;
	year: string;
	/** Where it came from: its project, or the piece of writing it was made for. */
	from?: { href: string; title: string };
}

async function load() {
	const [projects, writing, standalone]: [Project[], WritingEntry[], StandaloneDrawing[]] = sanityConfigured
		? await Promise.all([getProjects(), getWritingEntries(), getDrawings()])
		: [[], [], []];

	const drawings: ListedDrawing[] = [
		...projects.flatMap((project) =>
			(project.drawings ?? []).map((drawing) => ({
				...drawing,
				date: project.date,
				year: project.date?.slice(0, 4) ?? 'Undated',
				from: { href: `/portfolio/${project.slug}`, title: project.title },
			})),
		),
		...standalone.map((drawing) => ({
			...drawing,
			year: drawing.date.slice(0, 4),
			from: drawing.relatedWriting && {
				href: `/writing/${drawing.relatedWriting.slug}`,
				title: drawing.relatedWriting.title,
			},
		})),
	].sort((a, b) => (b.date ?? '0000-00-00').localeCompare(a.date ?? '0000-00-00'));

	const counts: Partial<Record<Area, number>> = {
		projects: projects.length,
		studio: 1,
		writing: writing.length,
		drawings: drawings.length,
	};

	return { projects, writing, drawings, counts };
}

let cached: ReturnType<typeof load> | undefined;

export function getContent() {
	// In development every request refetches, so Studio edits show up.
	if (import.meta.env.DEV) return load();
	return (cached ??= load());
}
