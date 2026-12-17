import { useCallback, useState } from 'react';
import { type CheckoutCustomer, type ProductListItem, getProductQuantities, initializeCheckout } from '@/api/ecommerce-api';
import { type CartLine, cartLineKey, useCart } from '@/hooks/use-ecommerce-cart';
import { useStateResetOnBack } from '@/hooks/use-state-reset-on-back';
import { ADDON_GIFT_WRAP_TITLES, ADDON_DELIVERY_TITLES, addOnVariantId, isValidAhmedabadPincode, isValidPhone, isValidGujaratPincode, type DeliveryChoice, GIFT_TIER_NAMES } from '@/lib/addons';
import pocketbaseClient from '@/lib/pocketbase-client';

export type CheckoutStatus = 'idle' | 'checking' | 'redirecting' | 'error';

export type StockShortage = {
	line: CartLine;
	available: number;
};

type CheckoutOptions = {
	customer?: CheckoutCustomer;
	locale?: string;
	successPath?: string;
	cancelPath?: string;
	addOnProducts?: ProductListItem[];
};

const ORDER_DETAILS_KEY = 'pairlum-order-details';

const findShortages = async (lines: CartLine[]): Promise<StockShortage[]> => {
	const tracked = lines.filter(line => line.manageInventory);
	if (!tracked.length) return [];
	const { variants } = await getProductQuantities({
		fields: 'inventory_quantity',
		product_ids: [...new Set(tracked.map(line => line.productId))],
	});
	const stock = new Map(variants.map(variant => [variant.id, variant.inventory_quantity ?? 0]));
	return tracked
		.map(line => ({ line, available: Math.max(0, stock.get(line.variantId) ?? 0) }))
		.filter(({ line, available }) => line.quantity > available);
};

/** Builds the add-on checkout items (gift wrap + delivery) from the cart choices. */
const buildAddOnItems = (lines: CartLine[], delivery: DeliveryChoice, addOns: ProductListItem[]) => {
	const items: { variant_id: string; quantity: number }[] = [];

	const wrapQuantities: Record<string, number> = {};
	for (const line of lines) {
		const wrap = line.giftWrap ?? 'signature';
		if (wrap === 'signature') continue;
		const title = ADDON_GIFT_WRAP_TITLES[wrap];
		wrapQuantities[title] = (wrapQuantities[title] ?? 0) + line.quantity;
	}
	for (const [title, quantity] of Object.entries(wrapQuantities)) {
		const variantId = addOnVariantId(addOns, title);
		if (variantId) items.push({ variant_id: variantId, quantity });
	}

	if (delivery.type !== 'standard') {
		const title = ADDON_DELIVERY_TITLES[delivery.type];
		const variantId = addOnVariantId(addOns, title);
		if (variantId) items.push({ variant_id: variantId, quantity: 1 });
	}

	return items;
};

export function useEcommerceCheckout() {
	const { lines, delivery, setQuantity, removeLine } = useCart();
	const [status, setStatus] = useStateResetOnBack<CheckoutStatus>('idle');
	const [shortages, setShortages] = useState<StockShortage[]>([]);
	const [error, setError] = useState<unknown>(null);

	const start = useCallback(async ({
		customer,
		locale,
		successPath = '/checkout/success',
		cancelPath = '/checkout/cancelled',
		addOnProducts = [],
	}: CheckoutOptions = {}) => {
		if (!lines.length) return;

		// A mobile number is required so the delivery request can be matched to the store order.
		if (!isValidPhone(delivery.phone ?? '') || !isValidGujaratPincode(delivery.pincode ?? '')) {
			setError(new Error('contact-incomplete'));
			setStatus('error');
			return;
		}

		// Same-day delivery requires a valid Ahmedabad pincode, date and slot.
		if (delivery.type === 'sameday') {
			if (!delivery.preferredDate || !delivery.timeSlot || !isValidAhmedabadPincode(delivery.pincode ?? '')) {
				setError(new Error('same-day-incomplete'));
				setStatus('error');
				return;
			}
		}

		setStatus('checking');
		setShortages([]);
		setError(null);

		try {
			const found = await findShortages(lines);
			if (found.length) {
				setShortages(found);
				setStatus('error');
				return;
			}

			const addOnItems = buildAddOnItems(lines, delivery, addOnProducts);
			const orderItems = [
				...lines.map(line => ({
					variant_id: line.variantId,
					quantity: line.quantity,
					...(line.customFieldValues?.length ? { custom_field_values: line.customFieldValues } : {}),
					...(line.donationAmountInCents ? { donation_amount: line.donationAmountInCents } : {}),
				})),
				...addOnItems,
			];

			// Persist the order details for the success-page summary and for the owner.
			const orderDetails = {
				delivery,
				items: lines.map(line => ({
					title: line.title,
					quantity: line.quantity,
					giftWrap: GIFT_TIER_NAMES[line.giftWrap ?? 'signature'],
					giftOccasion: (line.giftWrap ?? 'signature') === 'signature' ? '' : line.giftOccasion ?? '',
					giftRecipient: line.giftWrap === 'velvet' ? line.giftRecipient ?? '' : '',
					giftNote: line.giftWrap === 'velvet' ? line.giftNote ?? '' : '',
				})),
			};
			try {
				localStorage.setItem(ORDER_DETAILS_KEY, JSON.stringify(orderDetails));
				await pocketbaseClient.collection('order_requests').create({
					delivery_type: delivery.type,
					preferred_date: delivery.preferredDate ?? '',
					time_slot: delivery.timeSlot ?? '',
					pincode: delivery.pincode ?? '',
					items: orderDetails.items,
					notes: `STATUS: awaiting payment (confirm in Razorpay before packing)\nMobile: ${delivery.phone ?? ''}\n` + orderDetails.items.map(i => `${i.title} ×${i.quantity} — ${i.giftWrap}${i.giftOccasion ? `; occasion card: ${i.giftOccasion}` : ''}${i.giftRecipient ? `; recipient name: ${i.giftRecipient}` : ''}${i.giftNote ? `; printed message: ${i.giftNote}` : ''}`).join('\n'),
				});
			} catch {
				// Order-request persistence is best-effort; checkout must still proceed.
			}

			const { url } = await initializeCheckout({
				items: orderItems,
				successUrl: `${window.location.origin}${successPath}`,
				cancelUrl: `${window.location.origin}${cancelPath}`,
				locale,
				customer,
			});

			setStatus('redirecting');
			window.location.href = url;
		} catch (checkoutError) {
			setError(checkoutError);
			setStatus('error');
		}
	}, [lines, delivery]);

	const applyAvailableStock = useCallback(() => {
		shortages.forEach(({ line, available }) => {
			if (available > 0) setQuantity(cartLineKey(line), available);
			else removeLine(cartLineKey(line));
		});
		setShortages([]);
		setStatus('idle');
	}, [shortages, setQuantity, removeLine]);

	return {
		start,
		status,
		isBusy: status === 'checking' || status === 'redirecting',
		shortages,
		error,
		applyAvailableStock,
	};
}
