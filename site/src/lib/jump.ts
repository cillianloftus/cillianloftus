/** Any <select data-jump> goes to the page picked. One listener on the
 * document covers every client-side navigation. */
declare global {
	interface Window {
		__jump?: boolean;
	}
}

if (!window.__jump) {
	window.__jump = true;
	document.addEventListener('change', (event) => {
		const select = event.target as HTMLSelectElement;
		if (select.matches('select[data-jump]') && select.value) window.location.href = select.value;
	});
}

export {};
