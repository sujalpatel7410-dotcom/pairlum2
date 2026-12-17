import type { Route } from './+types/home';
import { seo } from '@/lib/seo';
import { EcommerceApiError, getProducts } from '@/api/ecommerce-api';
import { brand, foundersSelection } from '@/constants/brand';
import { isAddOnProduct } from '@/lib/addons';
import { Hero } from '@/components/home/hero';
import { CollectionGrid } from '@/components/home/collection-grid';
import { Editorial } from '@/components/home/editorial';
import { ArtOfGifting } from '@/components/home/art-of-gifting';
import { ReviewsCarousel } from '@/components/home/reviews-carousel';
import { OccasionGrid } from '@/components/home/occasion-grid';
import { Unboxing, WhyPairlum, FinalCta } from '@/components/home/brand-sections';
import type { ProductListItem } from '@/api/ecommerce-api';

function matchFounders(products: ProductListItem[]): ProductListItem[] {
	return foundersSelection
		.map(target => {
			const match = products.find(p =>
				target.match.every(kw => p.title.toLowerCase().includes(kw.toLowerCase())),
			);
			return match;
		})
		.filter((p): p is ProductListItem => Boolean(p));
}

export async function loader() {
	try {
		const { products: all } = await getProducts({ limit: 2000, exclude_types: 'subscription', sort_by: 'order', order: 'ASC' });
		const products = all.filter(p => !isAddOnProduct(p));
		return { products, founders: matchFounders(products), error: false };
	} catch (error) {
		if (error instanceof EcommerceApiError && error.status === 404) throw new Response('Not found', { status: 404 });
		return { products: [], founders: [], error: true };
	}
}

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Pairlum — Gift-ready handbags from Ahmedabad',
		description: 'Handbags that arrive in a ribbon-tied gift box, with an optional printed card in your own words. Packed in Ahmedabad and delivered across Gujarat.',
		image: brand.hero,
		jsonLd: [
			{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Pairlum' },
			{ '@context': 'https://schema.org', '@type': 'Organization', name: 'Pairlum', description: 'A gifting brand from Ahmedabad: handbags presented as gifts, now online.' },
		],
	});
}

export default function HomePage({ loaderData }: Route.ComponentProps) {
	return (
		<main>
			<Hero />
			<OccasionGrid products={loaderData.products} />
			<CollectionGrid products={loaderData.products} error={loaderData.error} featuredIds={loaderData.founders.map(p => p.id)} />
			<ArtOfGifting />
			<Unboxing />
			<WhyPairlum />
			<Editorial />
			<ReviewsCarousel />
			<FinalCta />
		</main>
	);
}
