import { defineField, defineType } from 'sanity';

export default defineType({
	name: 'poem',
	title: 'Poem',
	type: 'document',
	description:
		"A single entry in a chapbook sequence (see that chapbook's own Writing document, category \"Chapbook\"). Not used for a one-off poem: add those directly as a Writing entry with category \"Poetry\" instead.",
	fields: [
		defineField({
			name: 'chapbook',
			title: 'Chapbook',
			description: 'Which chapbook this poem belongs to.',
			type: 'reference',
			to: [{ type: 'writing' }],
			validation: (Rule) => Rule.required(),
		}),
		defineField({
			name: 'order',
			title: 'Order',
			description:
				'Its position in the chapbook\'s sequence, e.g. 14. Not necessarily a day count: this chapbook\'s sequence label (set on the Chapbook document itself) decides whether that reads as "Day 014", "Poem 014", or something else entirely for a future, non-daily chapbook. Also builds this poem\'s URL, so it needs to be unique within the chapbook.',
			type: 'number',
			validation: (Rule) => Rule.required().integer().positive(),
		}),
		defineField({
			name: 'date',
			title: 'Date',
			description: 'The calendar date this poem was written. Shown alongside its sequence number.',
			type: 'date',
			validation: (Rule) => Rule.required(),
		}),
		defineField({
			name: 'body',
			title: 'Poem',
			type: 'array',
			of: [{ type: 'block', styles: [{ title: 'Normal', value: 'normal' }] }],
			validation: (Rule) => Rule.required(),
		}),
		defineField({
			name: 'starred',
			title: 'Starred',
			description: "Marks this as one of the chapbook's standout poems. Shown with a star marker and surfaced in the chapbook's own starred shortlist.",
			type: 'boolean',
			initialValue: false,
		}),
	],
	orderings: [
		{
			title: 'Order',
			name: 'orderAsc',
			by: [{ field: 'order', direction: 'asc' }],
		},
	],
	preview: {
		select: { order: 'order', date: 'date', starred: 'starred' },
		prepare({ order, date, starred }) {
			return {
				title: `${starred ? '★ ' : ''}No. ${String(order).padStart(3, '0')}`,
				subtitle: date,
			};
		},
	},
});
