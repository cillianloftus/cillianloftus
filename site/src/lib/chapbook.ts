/** Shared by ChapbookLanding.astro and ChapbookPoem.astro (and the four
 * page routes that render them): a chapbook's own sequenceLabel plus a
 * poem's order number is how every poem is identified, see Poem's own type
 * comment for why that's a plain position rather than a day count. */

export function padOrder(order: number): string {
	return String(order).padStart(3, '0');
}

export function sequenceLabelFor(label: string | undefined, order: number): string {
	return `${label || 'Day'} ${padOrder(order)}`;
}

function ordinal(n: number): string {
	const rem100 = n % 100;
	if (rem100 >= 11 && rem100 <= 13) return `${n}th`;
	switch (n % 10) {
		case 1:
			return `${n}st`;
		case 2:
			return `${n}nd`;
		case 3:
			return `${n}rd`;
		default:
			return `${n}th`;
	}
}

/** "Thursday, 17th June 2026". Built by hand (not Intl.DateTimeFormat
 * alone) since there's no built-in option for an ordinal day number. */
export function formatFullDate(dateStr: string): string {
	const date = new Date(`${dateStr}T00:00:00`);
	const weekday = date.toLocaleDateString('en-GB', { weekday: 'long' });
	const month = date.toLocaleDateString('en-GB', { month: 'long' });
	const year = date.getFullYear();
	return `${weekday}, ${ordinal(date.getDate())} ${month} ${year}`;
}
