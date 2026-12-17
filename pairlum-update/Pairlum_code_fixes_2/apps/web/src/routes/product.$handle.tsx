import type { Route } from './+types/product.$handle';
import { EcommerceApiError, getProductByHandle, toPriceUnits, getProducts } from '@/api/ecommerce-api';
import { seo } from '@/lib/seo';
import { ProductDetails } from '@/components/product/product-details';
import { isAddOnProduct } from '@/lib/addons';

export async function loader({ params }: Route.LoaderArgs) {
	try {
		const product = await getProductByHandle(params.handle);
		const { products } = await getProducts({ limit: 2000, exclude_types: 'subscription', sort_by: 'order', order: 'ASC' });
		const related = products.filter(p => p.url_handle && p.id !== product.id && !isAddOnProduct(p)).slice(0, 4);
		return { product, related };
	} catch (error) {
		if (error instanceof EcommerceApiError && error.status === 404) throw new Response('Not found', { status: 404 });
		throw error;
	}
}

export function meta({ matches, location, loaderData }: Route.MetaArgs) {
	if (!loaderData) return seo({ matches, location }, { title: 'Piece not found — Pairlum', description: 'This piece is no longer available. Browse the Pairlum collection for other gift-ready handbags.', noindex: true });
	const { product: p } = loaderData;
	return seo({ matches, location }, {
		title: p.seo.title,
		description: p.seo.description,
		image: p.seo.image,
		noindex: p.seo.noindex,
		jsonLd: { '@context': 'https://schema.org', '@type': 'Product', name: p.title, description: p.seo.description, ...(p.image ? { image: p.image } : {}), offers: { '@type': 'Offer', price: toPriceUnits(p.price_in_cents, p.currency_info), priceCurrency: p.currency.toUpperCase(), availability: p.purchasable ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' } },
	});
}

export default function Product({ loaderData }: Route.ComponentProps) {
	return <ProductDetails key={loaderData.product.id} product={loaderData.product} related={loaderData.related} />;
}
