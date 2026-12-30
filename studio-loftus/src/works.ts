/** Everything out under Studio Loftus, newest first. Add an entry and it gets
 * its own row on the page. Names are written exactly as the work writes them:
 * "music." keeps its small m and full stop. */
export interface Work {
	name: string;
	kind: string;
	about: string;
	href: string;
}

export const WORKS: Work[] = [
	{
		name: 'music.',
		kind: 'Web app',
		about:
			'The Spotify app I wanted, so I built it. It makes sense of my listening data and builds playlists from parts I can mix and swap.',
		href: 'https://music.cillianloftus.com',
	},
];
