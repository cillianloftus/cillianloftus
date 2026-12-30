/** Image URLs and the attributes that open a drawing in the full-screen viewer. */
import { urlFor } from './sanity';
import type { Drawing } from './types';

const WIDTHS = [480, 800, 1200, 1600, 2000];

/** `trim` cuts a blank margin from the sides and from top and bottom, as
 * fractions of each. */
export function imageAttrs(image: Drawing['image'], width = 1200, trim?: [number, number]) {
	let box: [number, number, number, number] | undefined;
	let ratio = image.aspectRatio;
	if (trim) {
		// The original's pixel size is in the asset id ("image-<hash>-800x600-png").
		const ref = (image as unknown as { asset: { _ref: string } }).asset._ref;
		const [, w, h] = ref.match(/-(\d+)x(\d+)-/)!.map(Number);
		box = [Math.round(w * trim[0]), Math.round(h * trim[1]), Math.round(w * (1 - 2 * trim[0])), Math.round(h * (1 - 2 * trim[1]))];
		ratio = box[2] / box[3];
	}
	const url = (w: number) => {
		const builder = urlFor(image);
		return (box ? builder.rect(...box) : builder).width(w).auto('format').url();
	};
	return {
		src: url(width),
		srcset: WIDTHS.map((w) => `${url(w)} ${w}w`).join(', '),
		width,
		height: Math.round(width / ratio),
	};
}

export function viewerAttrs(drawing: Drawing) {
	return {
		'data-lightbox': '',
		// Wider than any grid size: it opens at full screen and can be zoomed.
		'data-full-src': urlFor(drawing.image).width(3600).auto('format').url(),
		'data-caption': drawing.caption,
		'data-alt': drawing.alt || drawing.caption,
		'data-aspect-ratio': drawing.image.aspectRatio,
		'aria-label': `Open full view: ${drawing.caption}`,
	};
}
