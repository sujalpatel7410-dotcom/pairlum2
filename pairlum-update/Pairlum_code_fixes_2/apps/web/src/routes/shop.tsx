import type { Route } from './+types/shop';
import { seo } from '@/lib/seo';
import { EcommerceApiError, getProducts, getCategories } from '@/api/ecommerce-api';
import { Catalogue, FILTERS } from '@/components/shop/catalogue';
import { isAddOnProduct } from '@/lib/addons';
import { brand } from '@/constants/brand';
import { OCCASIONS } from '@/lib/occasions';

export async function loader({ url }: Route.LoaderArgs) {
	const active = url.searchParams.get('cat') || 'all';
	const occasion = OCCASIONS.find(o => o.key === url.searchParams.get('occasion'))?.key ?? null;
	const filter = FILTERS.find(f => f.key === active);
	try {
		const [{ products }, { categories }] = await Promise.all([
			getProducts({ limit: 2000, exclude_types: 'subscription', sort_by: 'order', order: 'ASC' }),
			getCategories().catch(() => ({ categories: [] as Awaited<ReturnType<typeof getCategories>>['categories'] })),
		]);
		let selected = products.filter(p => p.url_handle && !isAddOnProduct(p));
		if (filter?.match) {
			const matchingCats = categories.filter(c => filter.match.some(kw => c.title.toLowerCase().includes(kw))).map(c => c.id);
			selected = selected.filter(p => {
				if (matchingCats.length && p.collections.some(c => matchingCats.includes(c.collection_id))) return true;
				const hay = `${p.title} ${p.subtitle || ''}`.toLowerCase();
				return filter.match.some(kw => hay.includes(kw));
			});
		}
		return { products: selected, categories, active, occasion, error: false };
	} catch (error) {
		if (error instanceof EcommerceApiError && error.status === 404) throw new Response('Not found', { status: 404 });
		return { products: [], categories: [], active, occasion, error: true };
	}
}

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'The Collection — Pairlum',
		description: 'A small, curated collection of handbags from Pairlum. Each piece comes in a gift box and is ready to give.',
		image: brand.bag,
		jsonLd: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'The Pairlum Collection' },
		path: '/shop',
	});
}

export default function Shop({ loaderData }: Route.ComponentProps) {
	return <Catalogue {...loaderData} />;
}
