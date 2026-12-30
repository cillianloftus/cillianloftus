/** How each project is shown on its sheet: the words and picture choices from
 * the settled design, which Sanity has no fields for. A project that isn't
 * listed still works: its first drawing and its Sanity description are used. */
import type { Drawing, Project } from './types';

interface Line {
	src: string;
	width: number;
	height: number;
	/** The drawing it was traced from (the start of its asset id). */
	of: string;
}

interface Showcase {
	summary: string;
	name?: string;
	/** The photo that leads, by asset id. None means a sheet with no photo. */
	lead?: string | null;
	/** A blank margin to cut from the lead photo, sides then top and bottom. */
	trim?: [number, number];
	line?: Line;
	/** Three photos in a row, in place of a line drawing. */
	trio?: string[];
}

const SHOWCASE: Record<string, Showcase> = {
	'laneway-healthcare-centre': {
		summary: 'A mobility recovery centre built out of a failing laneway block, with a cloister that opens onto the lane.',
		lead: 'image-c3b15699c52dca59',
		line: { src: '/home/la5.webp', width: 1400, height: 833, of: 'image-0b474a5224be2c06' },
	},
	'visual-culture': {
		summary: 'A cast block of concrete and earth, one face smooth and one rough, taken to Lahinch and photographed against the tide.',
		lead: 'image-01071ee6dd89cec0',
		trio: ['image-e2b3319f29133ae7', 'image-1a7ab4294c44ebfd', 'image-7ad2d678308cb115'],
	},
	'christ-church': {
		summary: 'A church hidden behind an office block. The nave opens as a public room, and the offices become fourteen beds of shelter.',
		lead: 'image-f9cbb2a313355d1e',
		trim: [0.05, 0.036],
		line: { src: '/home/ch1.webp', width: 1400, height: 922, of: 'image-5516dd4d927004bd' },
	},
	'kimbell-art-museum': {
		name: 'Kimbell Art Museum',
		summary: 'Louis Kahn’s museum, studied by redrawing it: where it sits, how its vaults are built and how they bring in daylight.',
		lead: null,
		line: { src: '/home/ki12.webp', width: 1168, height: 697, of: 'image-ba3f8886af0e9e98' },
	},
};

const assetId = (drawing: Drawing) => (drawing.image as unknown as { asset: { _ref: string } }).asset._ref;

const plain = (blocks: Project['description']) =>
	(blocks ?? [])
		.map((block) => (block.children ?? []).map((child) => ('text' in child ? String(child.text) : '')).join(''))
		.join(' ');

export function showcase(project: Project) {
	const set = SHOWCASE[project.slug];
	const find = (id: string) => project.drawings.find((d) => assetId(d).startsWith(id));
	const trio = (set?.trio ?? []).map(find).filter((d): d is Drawing => Boolean(d));
	const lead = set?.lead === null ? undefined : ((set?.lead && find(set.lead)) ?? project.drawings[0]);
	const lineOf = set?.line && find(set.line.of);
	return {
		title: set?.name ?? project.title,
		summary: set?.summary ?? plain(project.description),
		lead,
		trim: set?.trim,
		line: set?.line && lineOf ? { ...set.line, drawing: lineOf } : undefined,
		trio: trio.length === 3 ? trio : [],
	};
}
