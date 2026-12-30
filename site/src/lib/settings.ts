/** Sitewide identity from Sanity's siteSettings, with fallbacks for a
 * checkout with no Sanity configured. */
import { getSiteSettings, sanityConfigured } from './sanity';

type IconName = 'email' | 'linkedin' | 'github' | 'instagram' | 'pinterest' | 'spotify';

export interface Social {
	name: string;
	href: string;
	icon: IconName;
}

const fallbackSocialLinks: Social[] = [
	{ name: 'LinkedIn', href: 'https://www.linkedin.com/in/cillianloftus', icon: 'linkedin' },
	{ name: 'Email', href: 'mailto:hello@cillianloftus.com', icon: 'email' },
	{ name: 'GitHub', href: 'https://github.com/cillianloftus', icon: 'github' },
	{ name: 'Instagram', href: 'https://www.instagram.com/cillianloftus', icon: 'instagram' },
	{ name: 'Pinterest', href: 'https://www.pinterest.com/cillian0272', icon: 'pinterest' },
	{
		name: 'Spotify',
		href: 'https://open.spotify.com/user/uis31wmrlnhho1wkvoaqsvl2l?si=d8daa32d1e754a29',
		icon: 'spotify',
	},
];

export async function getSiteInfo(): Promise<{ socialLinks: Social[]; location: string }> {
	const settings = sanityConfigured ? await getSiteSettings() : null;
	return {
		socialLinks: settings?.socialLinks?.length
			? settings.socialLinks.map((link) => ({ name: link.name, href: link.url, icon: link.icon as IconName }))
			: fallbackSocialLinks,
		location: settings?.location || 'Castlebar, Co. Mayo',
	};
}
