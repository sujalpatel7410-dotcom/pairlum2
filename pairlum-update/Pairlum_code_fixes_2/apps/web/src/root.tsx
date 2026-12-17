import {
	data,
	isRouteErrorResponse,
	Links,
	Meta,
	Outlet,
	Scripts,
	ScrollRestoration,
} from 'react-router';
import type { Route } from './+types/root';
import stylesheet from '@/index.css?url';
import { siteOrigin } from '@/lib/site-origin.server';
import { HorizonsPreviewScripts } from '@/horizons-preview-scripts';
import { CartProvider } from '@/hooks/use-ecommerce-cart';
import { I18nProvider } from '@/lib/i18n';
import { CurrencyProvider } from '@/lib/currency';
import { MotionConfig } from 'framer-motion';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { CookieBanner } from '@/components/cookie-banner';

const LATIN_FONTS = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Inter:wght@400;500;600&display=swap';

export const links: Route.LinksFunction = () => [
	{ rel: 'stylesheet', href: stylesheet, precedence: 'default' },
	{ rel: 'icon', href: '/favicon.png', type: 'image/png' },
	{ rel: 'preconnect', href: 'https://fonts.googleapis.com' },
	{
		rel: 'preconnect',
		href: 'https://fonts.gstatic.com',
		crossOrigin: 'anonymous',
	},
	// Latin fonts load without holding up the first paint: the stylesheet is requested as `print`
	// and switched to `all` once it arrives (see the inline script in <head>). Arabic is added on demand.
	{ rel: 'stylesheet', href: LATIN_FONTS, media: 'print' },
];

/**
 * Publishes the site's public origin, which `seo()` reads to build canonical and
 * `og:url` tags, and advertises the sitemap to crawlers that read response
 * headers rather than HTML.
 *
 * A `meta` export can only reach server data through `matches`, and the `headers`
 * export cannot see loader data at all, so both have to travel this way.
 */
export function loader({ request }: Route.LoaderArgs) {
	const origin = siteOrigin(request);

	return data(
		{ origin },
		{ headers: { Link: `<${origin}/sitemap.xml>; rel="sitemap"; type="application/xml"` } },
	);
}

/**
 * A page route that exports `headers` replaces this one, so merge `parentHeaders`
 * there rather than returning only that route's own headers.
 */
export function headers({ loaderHeaders }: Route.HeadersArgs) {
	return loaderHeaders;
}

// Switch the print-only font stylesheet to `all` once loaded; add the Arabic face only for Arabic readers.
const FONT_SWAP = `(function(){var l=document.querySelector('link[href^="https://fonts.googleapis.com/css2"][media=print]');if(l){var go=function(){l.media='all'};l.addEventListener('load',go);if(l.sheet)go()}
try{if(localStorage.getItem('pairlum-lang')==='ar'||(!localStorage.getItem('pairlum-lang')&&(navigator.language||'').slice(0,2)==='ar')){var a=document.createElement('link');a.id='arabic-font';a.rel='stylesheet';a.href='https://fonts.googleapis.com/css2?family=Noto+Naskh+Arabic:wght@400;500;600&display=swap';document.head.appendChild(a)}}catch(e){}})();`;

export function Layout({ children }: { children: React.ReactNode }) {
	return (
		// suppressHydrationWarning absorbs attributes injected by browser extensions
		// and theme scripts before hydration; attribute-only, one element deep. Keep both.
		<html lang="en" suppressHydrationWarning>
			<head>
				<meta charSet="utf-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1" />
				<Meta />
				<Links />
				<HorizonsPreviewScripts />
				<script dangerouslySetInnerHTML={{ __html: FONT_SWAP }} />
				<noscript><link rel="stylesheet" href={LATIN_FONTS} /></noscript>
			</head>
			<body suppressHydrationWarning>
				<I18nProvider><CurrencyProvider><CartProvider><div id="root">{children}</div></CartProvider></CurrencyProvider></I18nProvider>
                <CookieBanner />
				<ScrollRestoration />
				<Scripts />
			</body>
		</html>
	);
}

export default function App() {
	return <MotionConfig reducedMotion="user"><SiteHeader /><Outlet /><SiteFooter /></MotionConfig>;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
	const isClientErrorResponse = isRouteErrorResponse(error) && error.status < 500;

	if (import.meta.env.DEV && !isClientErrorResponse) {
		return null;
	}

	let message = 'Oops!';
	let details = 'An unexpected error occurred.';

	if (isRouteErrorResponse(error)) {
		message = error.status === 404 ? '404' : 'Error';
		details = error.status === 404 ? 'The requested page could not be found.' : error.statusText || details;
	}

	const notFound = isRouteErrorResponse(error) && error.status === 404;
	return (
		<>
			<title>{notFound ? 'Page not found — Pairlum' : 'Something went wrong — Pairlum'}</title>
			<SiteHeader />
			<main className="return-page">
				<span className="eyebrow">{notFound ? '404' : message}</span>
				<h1>{notFound ? 'This page has wandered off.' : 'Something went wrong.'}</h1>
				<p>{notFound ? 'The page you were looking for isn’t here. The collection is just a click away.' : details}</p>
				<a className="button" href="/shop">Discover the Collection</a>
			</main>
			<SiteFooter />
		</>
	);
}
