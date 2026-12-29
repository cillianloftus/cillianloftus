/** Fixed words and lists for the redesign that don't live in Sanity (yet).
 * Anything here that Sanity could hold is listed in the pull request. */

export type Area = 'projects' | 'studio' | 'writing' | 'drawings' | 'photos';

/** Photos is left out at launch. One switch brings it back to the list, menu
 * and counts. */
export const PHOTOS = false;

/** Order everywhere: list, menu, home page. */
export const AREAS: { id: Area; label: string; colour: string; href: string }[] = [
	{ id: 'projects', label: 'Projects', colour: 'terra', href: '/portfolio' },
	{ id: 'studio', label: 'Studio Loftus', colour: 'ochre', href: '/#studio-loftus' },
	{ id: 'writing', label: 'Writing', colour: 'blue', href: '/writing' },
	{ id: 'drawings', label: 'Drawings', colour: 'white', href: '/drawings' },
	...(PHOTOS ? [{ id: 'photos' as const, label: 'Photos', colour: 'white', href: '/photography' }] : []),
];

/** Links to the Studio Loftus section until studio.cillianloftus.com exists. */
export const STUDIO_URL = '/#studio-loftus';

export const ABOUT =
	'I work across architecture, web development and writing, mostly on what’s already there: old buildings in Limerick and how to reuse them, the data centres behind AI, and small tools for everyday use.';

export const PLACE = 'Castlebar and Limerick, Ireland';
export const JOB = 'Student Architect at Taylor McCarney Architects';
