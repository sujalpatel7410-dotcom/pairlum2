import type { Route } from './+types/gifting';
import { seo } from '@/lib/seo';
import { GiftingContent } from '@/components/gifting/gifting-content';
import { brand } from '@/constants/brand';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Gifting — Pairlum',
		description: 'Three ways to present a Pairlum handbag, from a free ivory box to a velvet chest with your own printed message. Prices and delivery options shown before you pay.',
		image: brand.gift,
	});
}

export default function Gifting() {
	return <GiftingContent />;
}
