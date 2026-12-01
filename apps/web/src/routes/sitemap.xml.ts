import type { Route } from './+types/sitemap.xml';
import { siteOrigin } from '@/lib/site-origin.server';

type SitemapEntry = {
	path: string;
	lastmod?: string;
};

// Set when the server process starts, so it moves forward with every deploy.
const BUILD_DATE = new Date().toISOString().slice(0, 10);

const STATIC_PATHS = [
	'/',
	'/platform',
	'/solutions',
	'/specialties',
	'/hospital',
	'/about',
	'/demo',
	'/plans',
	'/contact',
	'/privacy',
	'/terms',
	'/refund-policy',
	'/accessibility',
];

function escapeXml(value: string): string {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');
}

function toLoc(origin: string, path: string): string {
	return `${origin}${path.startsWith('/') ? path : `/${path}`}`;
}

function serializeSitemap(origin: string, entries: SitemapEntry[]): string {
	const urls = entries
		.map((entry) => {
			const loc = escapeXml(toLoc(origin, entry.path));
			const lastmod = entry.lastmod ? `\n\t\t<lastmod>${escapeXml(entry.lastmod)}</lastmod>` : '';
			return `\t<url>\n\t\t<loc>${loc}</loc>${lastmod}\n\t</url>`;
		})
		.join('\n');

	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export async function loader({ request }: Route.LoaderArgs) {
	const origin = siteOrigin(request);
	const entries: SitemapEntry[] = STATIC_PATHS.map((path) => ({ path, lastmod: BUILD_DATE }));

	return new Response(serializeSitemap(origin, entries), {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600',
		},
	});
}
