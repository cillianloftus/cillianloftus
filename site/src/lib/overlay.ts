/** Lets the phone's Back button close whatever is open over the page (the
 * viewer, a filter panel) instead of leaving it. Opening adds a history entry;
 * closing by any route goes back one.
 *
 * The listener itself is inline in Head.astro: it has to be added before the
 * router's, which would otherwise reload the page it is already on. */
declare global {
	interface Window {
		__overlays?: (() => void)[];
	}
}

export function openOverlay(close: () => void): void {
	// Keeps the router's own fields, so it still sees the same page.
	history.pushState({ ...history.state, overlay: true }, '');
	(window.__overlays ??= []).push(close);
}

export function dismissOverlay(): void {
	if (window.__overlays?.length) history.back();
}
