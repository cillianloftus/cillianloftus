// @ts-check
import { PHOTOS } from './src/lib/design.ts';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
	site: 'https://cillianloftus.com',
	integrations: [
		sitemap({
			// Password-gated pages have no business in a public sitemap, even
			// though the gate itself (worker/index.ts) is what actually protects
			// them, this just keeps them from being publicly listed as well.
			// /chrome isn't real content either, worker/index.ts fetches it
			// internally as a source for the real header/footer markup. /cv-print only exists
			// until scripts/cv-pdf.mjs has turned it into the CV PDF.
			filter: (page) =>
				!page.includes('/private/') &&
				!page.includes('/chrome') &&
				!page.includes('/cv-print') &&
				(PHOTOS || !page.includes('/photography')),
		}),
	],
});
