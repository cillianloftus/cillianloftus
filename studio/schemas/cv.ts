import { defineArrayMember, defineField, defineType } from 'sanity';
import defaults from '../../site/src/lib/cv-default.json';

// One document feeds both cillianloftus.com/cv and the one-page PDF behind
// that page's download button. Contact details aren't here: location and
// email come from Site Settings, so they can't drift apart.

/** Array items need a `_key` for the Studio to edit them. Plain strings
 * don't. Only used to turn the starting text below into valid content. */
function withKeys(value: unknown, path = 'cv'): unknown {
	if (Array.isArray(value)) {
		return value.map((item, i) => {
			const key = `${path}-${i}`;
			return item && typeof item === 'object' ? { _key: key, ...(withKeys(item, key) as object) } : item;
		});
	}
	if (value && typeof value === 'object') {
		return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, withKeys(v, `${path}-${k}`)]));
	}
	return value;
}

const entry = defineArrayMember({
	type: 'object',
	fields: [
		defineField({ name: 'title', title: 'Title', type: 'string', validation: (Rule) => Rule.required() }),
		defineField({ name: 'org', title: 'Place or subtitle', type: 'string' }),
		defineField({
			name: 'dates',
			title: 'Dates',
			type: 'string',
			description: 'Shown exactly as typed, e.g. "September 2026 to present".',
		}),
		defineField({
			name: 'href',
			title: 'Link',
			type: 'string',
			description: 'Optional. A page on this site, e.g. /writing/how-much-does-a-cloud-weigh, or a full web address.',
			validation: (Rule) =>
				Rule.custom((value) =>
					!value || /^(\/(?!\/)|https:\/\/)/.test(value) ? true : 'Start with / or https://',
				),
		}),
		defineField({ name: 'bullets', title: 'Points', type: 'array', of: [{ type: 'text', rows: 3 }] }),
	],
	preview: { select: { title: 'title', subtitle: 'org' } },
});

export default defineType({
	name: 'cv',
	title: 'CV',
	type: 'document',
	initialValue: withKeys(defaults) as Record<string, unknown>,
	fields: [
		defineField({ name: 'title', title: 'Title under your name', type: 'string' }),
		defineField({
			name: 'about',
			title: 'About Me',
			type: 'text',
			rows: 6,
			description: 'Shown on the PDF only.',
		}),
		defineField({
			name: 'experience',
			title: 'Work Experience',
			type: 'array',
			of: [entry],
			description:
				'Newest first. If the PDF outgrows one page, it leaves off points from the bottom of this list upwards. The website always shows everything.',
		}),
		defineField({ name: 'education', title: 'Education', type: 'array', of: [entry] }),
		defineField({ name: 'research', title: 'Research', type: 'array', of: [entry] }),
		defineField({
			name: 'awards',
			title: 'Awards',
			type: 'array',
			of: [
				defineArrayMember({
					type: 'object',
					fields: [
						defineField({ name: 'title', title: 'Title', type: 'string', validation: (Rule) => Rule.required() }),
						defineField({ name: 'org', title: 'Awarded by', type: 'string' }),
						defineField({ name: 'description', title: 'Description', type: 'text', rows: 2 }),
					],
				}),
			],
		}),
		defineField({
			name: 'skillGroups',
			title: 'Skills',
			type: 'array',
			of: [
				defineArrayMember({
					type: 'object',
					fields: [
						defineField({ name: 'heading', title: 'Heading', type: 'string', validation: (Rule) => Rule.required() }),
						defineField({
							name: 'levels',
							title: 'Levels',
							type: 'array',
							of: [
								defineArrayMember({
									type: 'object',
									fields: [
										defineField({
											name: 'label',
											title: 'Level',
											type: 'string',
											description: 'e.g. "Advanced". Leave empty for a plain list.',
										}),
										defineField({ name: 'items', title: 'Skills', type: 'array', of: [{ type: 'string' }] }),
									],
									preview: {
										select: { label: 'label', items: 'items' },
										prepare: ({ label, items }) => ({ title: label || 'List', subtitle: items?.join(', ') }),
									},
								}),
							],
						}),
					],
					preview: { select: { title: 'heading' } },
				}),
			],
		}),
		defineField({
			name: 'languages',
			title: 'Languages',
			type: 'array',
			of: [
				defineArrayMember({
					type: 'object',
					fields: [
						defineField({ name: 'value', title: 'Language', type: 'string', validation: (Rule) => Rule.required() }),
						defineField({ name: 'label', title: 'Level', type: 'string' }),
					],
					preview: { select: { title: 'value', subtitle: 'label' } },
				}),
			],
		}),
	],
	preview: { prepare: () => ({ title: 'CV' }) },
});
