import { Link, useSearchParams } from 'react-router';
import { useEffect, useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import { useCart } from '@/hooks/use-ecommerce-cart';
import { formatPreferredDate, type DeliveryChoice } from '@/lib/addons';
import { useI18n } from '@/lib/i18n';
import { brand } from '@/constants/brand';

type OrderDetails = {
	delivery: DeliveryChoice;
	items: { title: string; quantity: number; giftWrap: string; giftNote: string; giftOccasion?: string; giftRecipient?: string }[];
};

/** Written by the checkout hook just before the visitor is sent to pay. Its absence means this page was opened without a checkout. */
const ORDER_DETAILS_KEY = 'pairlum-order-details';

const arrivalSummary = (delivery: DeliveryChoice): string => {
	if (delivery.type === 'sameday' && delivery.preferredDate && delivery.timeSlot) {
		return `Once payment is confirmed, your gift arrives on ${formatPreferredDate(delivery.preferredDate)} between ${delivery.timeSlot}.`;
	}
	const timing = delivery.type === 'express' ? '1–3' : delivery.type === 'priority' ? '3–5' : '4–8';
	return `We dispatch within 1–2 business days of confirmed payment; it then arrives ${timing} business days later${delivery.preferredDate ? `, close to ${formatPreferredDate(delivery.preferredDate)}` : ''}.`;
};

export function ReturnContent({ success }: { success: boolean }) {
	const { isLoading, clear } = useCart();
	const { t } = useI18n();
	const [params] = useSearchParams();
	const booking = params.has('booking');
	const [details, setDetails] = useState<OrderDetails | null>(null);
	// 'unknown' until the browser has been checked; a success address alone is not proof of a checkout.
	const [verified, setVerified] = useState<'unknown' | 'yes' | 'no'>('unknown');

	useEffect(() => {
		if (!success || isLoading) return;
		if (booking) { setVerified('yes'); return; }
		try {
			const raw = localStorage.getItem(ORDER_DETAILS_KEY);
			if (raw) {
				setDetails(JSON.parse(raw) as OrderDetails);
				localStorage.removeItem(ORDER_DETAILS_KEY);
				setVerified('yes');
				clear();
				return;
			}
		} catch { /* ignore */ }
		setVerified('no');
	}, [success, isLoading, booking, clear]);

	const confirmed = success && verified === 'yes';
	const noCheckout = success && verified === 'no';
	const whatsappHref = brand.whatsapp ? `https://wa.me/${brand.whatsapp}` : undefined;

	return (
		<main className="section return-page">
			{confirmed ? <Check size={38} strokeWidth={1} aria-hidden="true" /> : <ShoppingBag size={38} strokeWidth={1} aria-hidden="true" />}
			{success ? <span className="eyebrow">{t('return.eyebrow')}</span> : <span className="eyebrow">Checkout cancelled</span>}
			<h1>{!success ? 'Your bag is right here.' : booking ? 'Your moment is booked.' : noCheckout ? 'We could not find a recent checkout.' : t('return.title')}</h1>
			<p>{!success
				? 'Checkout was cancelled and nothing was charged. The pieces you chose are still in your bag.'
				: booking ? 'Your booking confirmation and time will arrive by email.'
				: noCheckout ? t('return.none')
				: t('return.text')}</p>
			{confirmed && !booking && <p>{t('return.next')}</p>}
			{confirmed && !booking && details && (
				<div className="order-summary return-summary">
					<h2>{t('return.gift')}</h2>
					{details.items.map((item, i) => (
						<div key={i} className="return-line">
							<span>{item.title} ×{item.quantity}</span>
							<span>{item.giftWrap}</span>
							{item.giftOccasion && <small>{t('return.occasion')}: {item.giftOccasion}</small>}
							{item.giftRecipient && <small>{t('return.recipient')}: {item.giftRecipient}</small>}
							{item.giftNote && <small>{t('return.note')}: “{item.giftNote}”</small>}
						</div>
					))}
					<p className="return-arrival">{arrivalSummary(details.delivery)}</p>
				</div>
			)}
			<div className="return-actions">
				<Link className="button" to={success ? '/shop' : '/cart'}>{success ? t('return.back') : 'Return to your bag'}</Link>
				{success && whatsappHref && <a className="text-link" href={whatsappHref} target="_blank" rel="noopener noreferrer">{t('return.whatsapp')}</a>}
			</div>
		</main>
	);
}
