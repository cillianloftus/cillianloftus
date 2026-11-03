import { defineField, defineType } from 'sanity';

export default defineType({
	name: 'writing',
	title: 'Writing',
	type: 'document',
	fields: [
		defineField({
			name: 'title',
			title: 'Title',
			type: 'string',
			validation: (Rule) => Rule.required(),
		}),
		defineField({
			name: 'slug',
			title: 'Slug',
			type: 'slug',
			options: { source: 'title', maxLength: 96 },
			validation: (Rule) => Rule.required(),
		}),
		defineField({
			name: 'date',
			title: 'Date',
			type: 'date',
			validation: (Rule) => Rule.required(),
		}),
		defineField({
			name: 'category',
			title: 'Category',
			type: 'string',
			options: {
				list: [
					{ title: 'Article', value: 'article' },
					{ title: 'Poetry', value: 'poetry' },
					{ title: 'Dissertation', value: 'dissertation' },
					{ title: 'Chapbook', value: 'chapbook' },
				],
			},
			description:
				'A "Chapbook" entry is the landing page for a multi-poem sequence: its individual poems are added as separate Poem documents, each linked back here via their own Chapbook field, rather than written into this entry\'s own Body.',
			validation: (Rule) => Rule.required(),
		}),
		defineField({
			name: 'sequenceLabel',
			title: 'Sequence label',
			description:
				'Chapbook only. What each poem\'s position is called, e.g. "Day" for a one-poem-a-day chapbook ("Day 014"), or "Poem"/"Part"/anything else for a future chapbook that isn\'t daily.',
			type: 'string',
			initialValue: 'Day',
			hidden: ({ document }) => document?.category !== 'chapbook',
		}),
		defineField({
			name: 'summary',
			title: 'Summary',
			description: 'Short standfirst shown on the writing index.',
			type: 'text',
			rows: 2,
		}),
		defineField({
			name: 'awards',
			title: 'Awards',
			description: 'Shown on the entry page, below the date. One line per award, e.g. "Highly Commended, RIAI Architecture Ireland Student Writing Prize 2026".',
			type: 'array',
			of: [{ type: 'string' }],
		}),
		defineField({
			name: 'body',
			title: 'Body',
			type: 'array',
			of: [
				{ type: 'block' },
				{
					type: 'reference',
					name: 'figureReference',
					title: 'Figure',
					description: 'Inserts an existing standalone Drawing inline, at this exact point in the text.',
					to: [{ type: 'drawing' }],
				},
				{
					type: 'object',
					name: 'citedImage',
					title: 'Cited image',
					description:
						"An image that isn't your own work, cited and credited, inserted inline at this exact point in the text (as opposed to the references field below, which groups every citation into one section at the end instead).",
					fields: [
						defineField({
							name: 'image',
							title: 'Image',
							type: 'image',
							options: { hotspot: true },
							validation: (Rule) => Rule.required(),
						}),
						defineField({
							name: 'caption',
							title: 'Caption',
							type: 'string',
							validation: (Rule) => Rule.required(),
						}),
						defineField({
							name: 'alt',
							title: 'Alt text',
							description: 'Accessible description for screen readers. Falls back to the caption if left blank.',
							type: 'string',
						}),
						defineField({
							name: 'sourceCredit',
							title: 'Source credit',
							description: 'Who made or owns this, e.g. "Photograph by Jane Doe" or "CSO Ireland".',
							type: 'string',
							validation: (Rule) => Rule.required(),
						}),
						defineField({
							name: 'sourceUrl',
							title: 'Source URL',
							description: 'Link to the original.',
							type: 'url',
							validation: (Rule) => Rule.required(),
						}),
					],
					preview: {
						select: { title: 'caption', subtitle: 'sourceCredit', media: 'image' },
					},
				},
			],
		}),
		defineField({
			name: 'references',
			title: 'Reference images',
			description:
				"Images that support this piece but aren't your own work: a photo or figure you're citing, not illustrating. Grouped into their own clearly-labelled section at the end of the entry, each credited and linked back to its source, never implied as your own. If a citation belongs at a specific point in the text instead (matching a source document's own layout, say), use a 'Cited image' block inside Body instead, it's the same credited, not-your-own-work treatment, just placed inline rather than grouped at the end. For diagrams, maps or photographs you made yourself, add them as a standalone Drawing instead and link it back here via that drawing's own 'Related writing' field: those belong on the drawings index, these don't.",
			type: 'array',
			of: [
				{
					type: 'object',
					name: 'referenceImage',
					fields: [
						defineField({
							name: 'image',
							title: 'Image',
							type: 'image',
							options: { hotspot: true },
							validation: (Rule) => Rule.required(),
						}),
						defineField({
							name: 'caption',
							title: 'Caption',
							type: 'string',
							validation: (Rule) => Rule.required(),
						}),
						defineField({
							name: 'alt',
							title: 'Alt text',
							description: 'Accessible description for screen readers. Falls back to the caption if left blank.',
							type: 'string',
						}),
						defineField({
							name: 'sourceCredit',
							title: 'Source credit',
							description: 'Who made or owns this, e.g. "Photograph by Jane Doe" or "CSO Ireland".',
							type: 'string',
							validation: (Rule) => Rule.required(),
						}),
						defineField({
							name: 'sourceUrl',
							title: 'Source URL',
							description: 'Link to the original.',
							type: 'url',
							validation: (Rule) => Rule.required(),
						}),
					],
					preview: {
						select: { title: 'caption', subtitle: 'sourceCredit', media: 'image' },
					},
				},
			],
		}),
		defineField({
			name: 'pdf',
			title: 'PDF attachment',
			type: 'file',
		}),
		defineField({
			name: 'bibliography',
			title: 'Bibliography',
			description:
				"The full citation list, shown as its own section at the very end of the entry page. One string per citation. Deliberately a plain list rather than part of Body: citations need their own styling (no first-line indent, smaller text), not the reading-prose treatment the rest of the entry gets.",
			type: 'array',
			of: [{ type: 'text', rows: 2 }],
		}),
		defineField({
			name: 'relatedWriting',
			title: 'Related writing',
			description:
				'Optional. For a companion piece, e.g. an essay adapted from a longer dissertation, or vice versa. Shown as a link on the entry page.',
			type: 'reference',
			to: [{ type: 'writing' }],
		}),
		defineField({
			name: 'featured',
			title: 'Featured',
			description: 'Surfaces this entry on the home page.',
			type: 'boolean',
			initialValue: false,
		}),
		defineField({
			name: 'private',
			title: 'Private',
			description:
				'Chapbook only. Password-gates this chapbook and every one of its poems (same mechanism as a private Portfolio project): reachable at /private/[slug] instead of /writing/[slug], excluded from public listings, search, and the sitemap. For taking a chapbook offline mid-progress without deleting anything.',
			type: 'boolean',
			initialValue: false,
			hidden: ({ document }) => document?.category !== 'chapbook',
		}),
		defineField({
			name: 'draft',
			title: 'Draft',
			description: 'Excludes this entry from the build.',
			type: 'boolean',
			initialValue: false,
		}),
	],
	preview: {
		select: { title: 'title', subtitle: 'category' },
	},
});
