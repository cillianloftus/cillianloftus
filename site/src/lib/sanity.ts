import { createClient, type SanityClient } from '@sanity/client';
import { createImageUrlBuilder, type ImageUrlBuilder, type SanityImageSource } from '@sanity/image-url';
import { toHTML } from '@portabletext/to-html';
import type { PortableTextBlock } from '@portabletext/types';
import type { Photo, Poem, Project, SiteSettings, StandaloneDrawing, WritingEntry } from './types';

const projectId = import.meta.env.SANITY_PROJECT_ID;
const dataset = import.meta.env.SANITY_DATASET || 'production';

export const sanityConfigured = Boolean(projectId);

// Every page silently falls back to empty content when Sanity isn't
// configured (see the `sanityConfigured ? ... : []` pattern throughout
// src/pages), deliberately, so `astro dev` works on a fresh checkout with
// no .env. That same leniency is dangerous for a production build: it
// means a missing/broken SANITY_PROJECT_ID ships an empty site with no
// error at all, rather than failing the build. Fail loudly instead.
if (import.meta.env.PROD && !sanityConfigured) {
	throw new Error(
		'SANITY_PROJECT_ID is not set for a production build. Building without it would silently ship an empty site (no projects, drawings, or writing): set SANITY_PROJECT_ID (and optionally SANITY_DATASET) in site/.env before running `npm run build`.',
	);
}

let client: SanityClient | undefined;
let builder: ImageUrlBuilder | undefined;

if (projectId) {
	client = createClient({
		projectId,
		dataset,
		apiVersion: '2026-01-01',
		useCdn: import.meta.env.PROD,
	});
	builder = createImageUrlBuilder(client);
}

export function getClient(): SanityClient {
	if (!client) {
		throw new Error(
			'Sanity is not configured. Set SANITY_PROJECT_ID (and optionally SANITY_DATASET) in site/.env, see .env.example.',
		);
	}
	return client;
}

/** Build a Sanity CDN image URL. Chain width()/height()/etc. per Sanity's image-url API before calling .url(). */
export function urlFor(source: SanityImageSource): ImageUrlBuilder {
	if (!builder) {
		throw new Error('Sanity is not configured: cannot build an image URL.');
	}
	return builder.image(source);
}

/** Render a portable text (rich text) field to an HTML string. */
export function portableTextToHtml(blocks: PortableTextBlock[] | undefined): string {
	if (!blocks || blocks.length === 0) return '';
	return toHTML(blocks);
}

const drawingImageField = /* groq */ `
	image{
		...,
		"aspectRatio": asset->metadata.dimensions.aspectRatio,
	}
`;

const projectFields = /* groq */ `
	"slug": slug.current,
	title,
	date,
	location,
	type,
	role,
	description,
	featured,
	drawings[]{
		${drawingImageField},
		caption,
		alt,
		projection,
		medium,
		size,
	}
`;

export async function getProjects(): Promise<Project[]> {
	return getClient().fetch(/* groq */ `
		*[_type == "project" && private != true] | order(date desc) {
			${projectFields}
		}
	`);
}

export async function getFeaturedProjects(): Promise<Project[]> {
	return getClient().fetch(/* groq */ `
		*[_type == "project" && private != true && featured == true] | order(date desc) {
			${projectFields}
		}
	`);
}

export async function getProject(slug: string): Promise<Project | null> {
	return getClient().fetch(
		/* groq */ `
			*[_type == "project" && slug.current == $slug && private != true][0] {
				${projectFields}
			}
		`,
		{ slug },
	);
}

/** Mirrors getProjects()/getProject(), but for the password-gated
 * counterpart: only documents with `private == true`. The pages built from
 * these (`/private/[slug]`) are additionally kept out of search results via
 * Base's `noindex` prop and the sitemap's filter, on top of the password
 * gate itself (`worker/index.ts`): the query-level split here only keeps
 * this content out of the public `/portfolio` pages and RSS/sitemap builds,
 * it isn't what actually protects it. */
export async function getPrivateProjects(): Promise<Project[]> {
	return getClient().fetch(/* groq */ `
		*[_type == "project" && private == true] | order(date desc) {
			${projectFields}
		}
	`);
}

export async function getPrivateProject(slug: string): Promise<Project | null> {
	return getClient().fetch(
		/* groq */ `
			*[_type == "project" && slug.current == $slug && private == true][0] {
				${projectFields}
			}
		`,
		{ slug },
	);
}

export async function getDrawings(): Promise<StandaloneDrawing[]> {
	return getClient().fetch(/* groq */ `
		*[_type == "drawing"] {
			${drawingImageField},
			caption,
			alt,
			date,
			projection,
			medium,
			size,
			"relatedWriting": relatedWriting->{ title, "slug": slug.current },
		}
	`);
}

export async function getPhotos(): Promise<Photo[]> {
	return getClient().fetch(/* groq */ `
		*[_type == "photo"] | order(date desc) {
			${drawingImageField},
			caption,
			alt,
			location,
			date,
		}
	`);
}

const writingFields = /* groq */ `
	_id,
	"slug": slug.current,
	title,
	date,
	category,
	summary,
	featured,
	sequenceLabel,
	private,
	awards,
	body[]{
		...,
		_type == "figureReference" => {
			"drawing": @->{
				${drawingImageField},
				caption,
				alt,
				projection,
				medium,
				size,
			}
		},
		_type == "citedImage" => {
			image{
				...,
				"aspectRatio": asset->metadata.dimensions.aspectRatio,
			},
		}
	},
	"pdf": pdf.asset->url,
	bibliography,
	references[]{
		${drawingImageField},
		caption,
		alt,
		sourceCredit,
		sourceUrl,
	},
	"relatedDrawings": *[_type == "drawing" && relatedWriting._ref == ^._id] | order(_createdAt asc) {
		${drawingImageField},
		caption,
		alt,
		projection,
		medium,
		size,
	},
	"relatedWriting": relatedWriting->{ title, category, "slug": slug.current },
`;

// A chapbook (category == 'chapbook') is the only writing category that
// carries its own `private` flag (see writing.ts's schema): every other
// category is public by construction, so this filter is a no-op for them.
const publicWritingFilter = /* groq */ `draft != true && !(category == "chapbook" && private == true)`;

export async function getWritingEntries(): Promise<WritingEntry[]> {
	return getClient().fetch(/* groq */ `
		*[_type == "writing" && ${publicWritingFilter}] | order(date desc) {
			${writingFields}
		}
	`);
}

export async function getFeaturedWritingEntries(): Promise<WritingEntry[]> {
	return getClient().fetch(/* groq */ `
		*[_type == "writing" && ${publicWritingFilter} && featured == true] | order(date desc) {
			${writingFields}
		}
	`);
}

export async function getWritingEntry(slug: string): Promise<WritingEntry | null> {
	return getClient().fetch(
		/* groq */ `
			*[_type == "writing" && slug.current == $slug && ${publicWritingFilter}][0] {
				${writingFields}
			}
		`,
		{ slug },
	);
}

/** Mirrors getPrivateProjects()/getPrivateProject() (see sanity.ts's own
 * earlier comment on those): only password-gated chapbooks, kept out of
 * getWritingEntries()/getWritingEntry() by publicWritingFilter above. The
 * password gate itself (worker/index.ts) is what actually protects these;
 * this split just keeps them off the public /writing index and its build. */
export async function getPrivateChapbooks(): Promise<WritingEntry[]> {
	return getClient().fetch(/* groq */ `
		*[_type == "writing" && category == "chapbook" && private == true && draft != true] | order(date desc) {
			${writingFields}
		}
	`);
}

export async function getPrivateChapbook(slug: string): Promise<WritingEntry | null> {
	return getClient().fetch(
		/* groq */ `
			*[_type == "writing" && slug.current == $slug && category == "chapbook" && private == true && draft != true][0] {
				${writingFields}
			}
		`,
		{ slug },
	);
}

/** Every poem belonging to one chapbook, in sequence order. `order` is a
 * plain position (1, 2, 3...), not necessarily a day count: see Poem's own
 * type comment. Used by both the chapbook landing page and each poem's own
 * page (for prev/next, jump-to, and the starred shortlist), public or
 * private alike, privacy being a property of the parent chapbook, not of
 * individual poems. */
export async function getPoems(chapbookId: string): Promise<Poem[]> {
	return getClient().fetch(
		/* groq */ `
			*[_type == "poem" && chapbook._ref == $chapbookId] | order(order asc) {
				order,
				date,
				body,
				starred,
			}
		`,
		{ chapbookId },
	);
}

export async function getSiteSettings(): Promise<SiteSettings | null> {
	return getClient().fetch(/* groq */ `
		*[_type == "siteSettings"][0] {
			bio,
			location,
			email,
			"cvFile": cvFile.asset->url,
			socialLinks[]{ name, url, icon },
		}
	`);
}
