/**
 * Minimal HTML -> Markdown conversion for agents that send `Accept: text/markdown`.
 *
 * It reads the server-rendered page (the same HTML a browser gets), keeps the
 * readable content and drops scripts, styles, SVG and form chrome. It is not a
 * general converter: it covers the tags this site's pages use.
 */

const ENTITIES: Record<string, string> = {
	'&amp;': '&',
	'&lt;': '<',
	'&gt;': '>',
	'&quot;': '"',
	'&#39;': "'",
	'&apos;': "'",
	'&nbsp;': ' ',
};

function decodeEntities(text: string): string {
	return text
		.replace(/&(amp|lt|gt|quot|apos|nbsp|#39);/g, (match) => ENTITIES[match] ?? match)
		.replace(/&#(\d+);/g, (_m, code: string) => String.fromCodePoint(Number(code)))
		.replace(/&#x([0-9a-f]+);/gi, (_m, code: string) => String.fromCodePoint(Number.parseInt(code, 16)));
}

function stripTags(html: string): string {
	return decodeEntities(html.replace(/<[^>]+>/g, ''));
}

export function htmlToMarkdown(html: string, origin: string): string {
	const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1];
	const body = /<body[^>]*>([\s\S]*)<\/body>/i.exec(html)?.[1] ?? html;

	let out = body
		.replace(/<(script|style|svg|noscript|template|form|button|select|textarea|input)\b[\s\S]*?<\/\1>/gi, '')
		.replace(/<!--[\s\S]*?-->/g, '')
		.replace(/<(link|meta|input|br|hr)\b[^>]*>/gi, (match) => (/^<(br|hr)/i.test(match) ? '\n' : ''));

	out = out.replace(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_m, href: string, inner: string) => {
		const text = stripTags(inner).replace(/\s+/g, ' ').trim();
		if (!text) return '';
		if (href.startsWith('#') || href.startsWith('javascript:')) return text;
		const url = href.startsWith('/') ? `${origin}${href}` : href;

		return `[${text}](${url})`;
	});
	out = out.replace(/<img\b[^>]*alt="([^"]*)"[^>]*>/gi, (_m, alt: string) => (alt ? `![${decodeEntities(alt)}]` : ''));
	out = out.replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (_m, level: string, inner: string) => (
		`\n\n${'#'.repeat(Number(level))} ${stripTags(inner).replace(/\s+/g, ' ').trim()}\n\n`
	));
	out = out.replace(/<li\b[^>]*>/gi, '\n- ');
	out = out.replace(/<\/(p|div|section|article|header|footer|main|nav|ul|ol|tr|blockquote)>/gi, '\n\n');
	out = out.replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, '**$2**');

	// Remaining tags carry no readable meaning; links and images already became Markdown above.
	out = out.replace(/<(?!\/?a\b)[^>]+>/g, ' ');
	out = decodeEntities(out)
		.split('\n')
		.map((line) => line.replace(/[ \t]+/g, ' ').trim())
		.join('\n')
		.replace(/\n{3,}/g, '\n\n')
		.trim();

	const heading = title ? `<!-- ${stripTags(title).trim()} -->\n\n` : '';

	return `${heading}${out}\n`;
}

/**
 * True when the client asks for Markdown at least as strongly as HTML. Browsers
 * never list `text/markdown`, so they keep getting HTML.
 */
export function prefersMarkdown(acceptHeader: string | undefined): boolean {
	if (!acceptHeader) return false;

	let markdownQ = -1;
	let htmlQ = -1;

	for (const part of acceptHeader.split(',')) {
		const [type, ...params] = part.trim().toLowerCase().split(';');
		const qParam = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
		const q = qParam ? Number(qParam.slice(2)) : 1;
		if (Number.isNaN(q)) continue;

		if (type === 'text/markdown') markdownQ = Math.max(markdownQ, q);
		if (type === 'text/html') htmlQ = Math.max(htmlQ, q);
	}

	return markdownQ > 0 && markdownQ >= htmlQ;
}
