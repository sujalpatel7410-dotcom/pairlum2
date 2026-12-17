import type { Route } from './+types/cart';
import { seo } from '@/lib/seo';
import { CartContent } from '@/components/cart/cart-content';
import { brand } from '@/constants/brand';
import { getAddOnProducts } from '@/lib/addons';

export async function loader() {
	try {
		return { addOnProducts: await getAddOnProducts() };
	} catch {
		return { addOnProducts: [] };
	}
}

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Your Bag — Pairlum',
		description: 'Review your gifts, gift presentation and delivery options before continuing to secure checkout with Pairlum.',
		image: brand.gift,
		noindex: true,
	});
}

export default function Cart({ loaderData }: Route.ComponentProps) {
	return <CartContent addOnProducts={loaderData.addOnProducts} />;
}
