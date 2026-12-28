// Prints the built /cv-print page to dist/cillian-loftus-cv.pdf, the file
// behind the CV page's download button. Runs in `postbuild`, so every deploy
// (code or Sanity content) makes a fresh PDF.
//
// Uses a browser that's already installed rather than downloading one:
// Chrome on GitHub's runners, Chrome or Edge on a normal computer. Set
// CHROME_PATH to point at a different one.
//
// Any failure stops the build. The live site then simply stays as it was,
// which beats deploying a download button that leads nowhere.
import { readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const output = path.join(dist, 'cillian-loftus-cv.pdf');
const origin = 'http://cv.invalid'; // never contacted, see the route below

const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2' };

async function launch() {
	if (process.env.CHROME_PATH) return chromium.launch({ executablePath: process.env.CHROME_PATH });
	const errors = [];
	for (const channel of ['chrome', 'msedge']) {
		try {
			return await chromium.launch({ channel });
		} catch (error) {
			errors.push(error.message.split('\n')[0]);
		}
	}
	throw new Error(`The CV PDF needs Chrome or Edge installed, or CHROME_PATH set.\n${errors.join('\n')}`);
}

const browser = await launch();
try {
	const page = await browser.newPage();
	// Serve the page straight from dist/, so no local web server is needed.
	await page.route('**/*', async (route) => {
		const { pathname } = new URL(route.request().url());
		const file = path.join(dist, pathname.endsWith('/') ? `${pathname}index.html` : pathname);
		try {
			await route.fulfill({
				body: await readFile(file),
				contentType: types[path.extname(file)] ?? 'application/octet-stream',
			});
		} catch {
			await route.fulfill({ status: 404 });
		}
	});
	await page.emulateMedia({ media: 'print' });
	await page.goto(`${origin}/cv-print/`);
	await page.waitForSelector('html[data-fit]', { state: 'attached', timeout: 15_000 });
	const { fit, leftOff } = await page.evaluate(() => ({ ...document.documentElement.dataset }));
	if (fit !== 'yes') throw new Error('The CV is too long for one page, even at the smallest text size. Shorten it in the Studio and publish again.');

	await page.pdf({ path: output, preferCSSPageSize: true, printBackground: true, tagged: true });

	const omitted = JSON.parse(leftOff);
	// `::warning::` is what makes GitHub show the line on the run's summary.
	const prefix = process.env.GITHUB_ACTIONS ? '::warning title=CV PDF::' : 'CV PDF: ';
	for (const text of omitted) console.warn(`${prefix}left off to stay on one page: ${text}`);
	console.log(`CV PDF written to dist/${path.basename(output)}`);
} finally {
	await browser.close();
}

await rm(path.join(dist, 'cv-print'), { recursive: true });
