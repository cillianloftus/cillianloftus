// The main site is otherwise pure static assets (no Worker code at all),
// this is the one exception, scoped via wrangler.jsonc's
// `assets.run_worker_first: ["/private/*"]` so every other request still
// goes straight to the static assets binding untouched. A shared password,
// not per-person auth (Cloudflare Access), see CLAUDE.md's "Protected
// pages" section for why. Client-side password checks were ruled out from
// the start (trivially bypassed by reading the page source), so this has
// to run server-side, and the only server this site has is this Worker.

export interface Env {
	ASSETS: Fetcher;
	PRIVATE_ACCESS_PASSWORD: string;
	PRIVATE_ACCESS_SECRET: string;
}

const COOKIE_NAME = 'private_auth';
const SESSION_SECONDS = 30 * 24 * 60 * 60; // 30 days

function toHex(buffer: ArrayBuffer): string {
	return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function hmac(value: string, secret: string): Promise<string> {
	const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
		'sign',
	]);
	const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
	return toHex(signature);
}

// Constant-time comparison so a wrong guess can't be narrowed down by
// measuring how long the comparison took to fail.
function timingSafeEqual(a: string, b: string): boolean {
	if (a.length !== b.length) return false;
	let mismatch = 0;
	for (let i = 0; i < a.length; i++) mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
	return mismatch === 0;
}

function getCookie(request: Request, name: string): string | null {
	const header = request.headers.get('Cookie');
	if (!header) return null;
	for (const part of header.split(';')) {
		const [key, ...rest] = part.trim().split('=');
		if (key === name) return decodeURIComponent(rest.join('='));
	}
	return null;
}

async function isValidSession(cookieValue: string, secret: string): Promise<boolean> {
	const [expiryStr, signature] = cookieValue.split('.');
	if (!expiryStr || !signature) return false;
	const expiry = Number(expiryStr);
	if (!Number.isFinite(expiry) || expiry < Date.now()) return false;
	return timingSafeEqual(signature, await hmac(expiryStr, secret));
}

function escapeHtml(value: string): string {
	return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);
}

// The login page is built with the rest of the site (src/pages/chrome.astro),
// so it can't drift from the design. It is fetched through the ASSETS binding
// (an internal call, not a network hop) and its placeholders filled in.
async function loginPage(env: Env, origin: string, { redirect, error }: { redirect: string; error: boolean }): Promise<Response> {
	const res = await env.ASSETS.fetch(new Request(new URL('/chrome', origin)));
	const built = res.ok ? await res.text() : '';
	// Falls back to a bare but working form: the gate must never break just
	// because its page couldn't be fetched.
	const page = built.includes('__REDIRECT__')
		? built
		: `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>Private &middot; Cillian Loftus</title></head><body data-state="__STATE__"><form method="POST"><input type="hidden" name="redirect" value="__REDIRECT__"><label>Password <input type="password" name="password" required></label> <button>Open</button></form></body></html>`;
	const value = escapeHtml(redirect);
	const html = page.replaceAll('__STATE__', error ? 'wrong' : 'ask').replaceAll('__REDIRECT__', () => value);
	return new Response(html, {
		status: 401,
		headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
	});
}

// Guards against the hidden `redirect` field being used as an open
// redirect (it must stay within /private); falls back to home rather than
// bare `/private`, which isn't a real page (there's no /private index,
// only individual /private/[slug] pages reached via their own direct
// link) and would otherwise 404 even once the password is accepted.
function safeRedirectPath(value: string | null): string {
	return value && value.startsWith('/private') ? value : '/';
}

export default {
	async fetch(request, env) {
		const url = new URL(request.url);

		if (!url.pathname.startsWith('/private')) {
			return env.ASSETS.fetch(request);
		}

		if (!env.PRIVATE_ACCESS_PASSWORD || !env.PRIVATE_ACCESS_SECRET) {
			return new Response('This section is not configured yet.', { status: 503 });
		}

		const cookie = getCookie(request, COOKIE_NAME);
		if (cookie && (await isValidSession(cookie, env.PRIVATE_ACCESS_SECRET))) {
			return env.ASSETS.fetch(request);
		}

		if (request.method === 'POST') {
			const form = await request.formData();
			const password = String(form.get('password') ?? '');
			const redirect = safeRedirectPath(String(form.get('redirect') ?? ''));

			if (timingSafeEqual(password, env.PRIVATE_ACCESS_PASSWORD)) {
				const expiry = Date.now() + SESSION_SECONDS * 1000;
				const value = `${expiry}.${await hmac(String(expiry), env.PRIVATE_ACCESS_SECRET)}`;
				return new Response(null, {
					status: 303,
					headers: {
						Location: redirect,
						'Set-Cookie': `${COOKIE_NAME}=${value}; Path=/private; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_SECONDS}`,
					},
				});
			}

			return loginPage(env, url.origin, { redirect, error: true });
		}

		return loginPage(env, url.origin, { redirect: url.pathname, error: false });
	},
} satisfies ExportedHandler<Env>;
