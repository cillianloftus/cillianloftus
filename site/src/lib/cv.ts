import defaults from './cv-default.json';
import { getClient, sanityConfigured } from './sanity';

export interface CvEntry {
	title: string;
	org?: string;
	dates?: string;
	href?: string;
	bullets: string[];
}

export interface Cv {
	title?: string;
	about?: string;
	experience: CvEntry[];
	education: CvEntry[];
	research: CvEntry[];
	awards: { title: string; org?: string; description?: string }[];
	skillGroups: { heading: string; levels: { label?: string; items: string[] }[] }[];
	languages: { label?: string; value: string }[];
}

/** Where the download button points. Written into `dist/` after the build
 * by scripts/cv-pdf.mjs, which prints the /cv-print page. */
export const cvPdfPath = '/cillian-loftus-cv.pdf';

/** The CV, for both /cv and the PDF. Until the CV document is first
 * published in the Studio, this is the text in cv-default.json, which is
 * also what the Studio pre-fills that document with. */
export async function getCv(): Promise<Cv> {
	// Sanity returns null, not [], for a list nobody has filled in.
	const entry = `{ title, org, dates, href, "bullets": coalesce(bullets, []) }`;
	const cv: Cv | null = sanityConfigured
		? await getClient().fetch(/* groq */ `
			*[_type == "cv" && _id == "cv"][0] {
				title,
				about,
				"experience": coalesce(experience[]${entry}, []),
				"education": coalesce(education[]${entry}, []),
				"research": coalesce(research[]${entry}, []),
				"awards": coalesce(awards[]{ title, org, description }, []),
				"skillGroups": coalesce(skillGroups[]{
					heading,
					"levels": coalesce(levels[]{ label, "items": coalesce(items, []) }, []),
				}, []),
				"languages": coalesce(languages[]{ label, value }, []),
			}
		`)
		: null;
	return cv ?? defaults;
}
