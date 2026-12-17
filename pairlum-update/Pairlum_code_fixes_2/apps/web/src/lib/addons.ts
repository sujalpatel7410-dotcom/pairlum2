import { getProducts, type ProductListItem } from '@/api/ecommerce-api';

/**
 * Gift presentation tiers. Internal keys are kept stable for saved bags:
 * 'signature' = Essential (free), 'celebration' = Signature (+₹200), 'velvet' = Personalized (+₹300).
 */
export type GiftWrapChoice = 'signature' | 'celebration' | 'velvet';
/** Customer-facing tier names, also used in order notes for the packing team. */
export const GIFT_TIER_NAMES: Record<GiftWrapChoice, string> = { signature: 'Essential', celebration: 'Signature', velvet: 'Personalized' };
export type DeliveryType = 'standard' | 'priority' | 'express' | 'sameday';
export type DeliveryChoice = {
	type: DeliveryType;
	preferredDate?: string;
	timeSlot?: string;
	pincode?: string;
	/** Buyer's mobile number, so each delivery request can be matched to its store order. */
	phone?: string;
};

/** Store product titles for the add-on products the connected store holds. */
export const ADDON_GIFT_WRAP_TITLES: Record<Exclude<GiftWrapChoice, 'signature'>, string> = {
	celebration: 'Gift Wrap – Signature Presentation',
	velvet: 'Gift Wrap – Personalized Keepsake',
};
export const ADDON_DELIVERY_TITLES: Record<Exclude<DeliveryType, 'standard'>, string> = {
	priority: 'Delivery – Priority (3–5 days)',
	express: 'Delivery – Express (1–3 days)',
	sameday: 'Delivery – Scheduled Same-Day (Ahmedabad)',
};

/** Add-on prices in paise (INR smallest unit), for cart totals and display. */
export const GIFT_WRAP_PRICES: Record<GiftWrapChoice, number> = {
	signature: 0,
	celebration: 20000,
	velvet: 30000,
};
export const DELIVERY_PRICES: Record<DeliveryType, number> = {
	standard: 0,
	priority: 20000,
	express: 30000,
	sameday: 40000,
};

/**
 * NAMING TRAP: the internal keys are older than the names shoppers see.
 *   key 'signature'   -> shown as "Essential"    (free)
 *   key 'celebration' -> shown as "Signature"    (+₹200)
 *   key 'velvet'      -> shown as "Personalized" (+₹300)
 * Keys are kept as they are because saved bags and order records use them. Always show GIFT_TIER_NAMES[key], never the key.
 */
export const GIFT_WRAP_OPTIONS = [
	{ key: 'signature' as const, title: 'Essential', priceLabel: 'Free', desc: 'Ivory Pairlum box with satin ribbon and a plain note card.' },
	{ key: 'celebration' as const, title: 'Signature', priceLabel: '+₹200', desc: 'Botanical occasion paper, silk satin bow, dried floral bouquet and a printed occasion card.' },
	{ key: 'velvet' as const, title: 'Personalized', priceLabel: '+₹300', desc: 'Burgundy velvet magnetic chest with a gold PAIRLUM plaque, and a printed card with your own message and their name.' },
];

export const DELIVERY_OPTIONS = [
	{ key: 'standard' as const, title: 'Standard', priceLabel: 'Free', timing: '4–8 business days after dispatch', desc: 'Free, 4–8 business days after dispatch, across Gujarat.' },
	{ key: 'priority' as const, title: 'Priority', priceLabel: '+₹200', timing: '3–5 business days after dispatch', desc: '+₹200, 3–5 business days after dispatch, for eligible pincodes.' },
	{ key: 'express' as const, title: 'Express', priceLabel: '+₹300', timing: '1–3 business days after dispatch', desc: '+₹300, 1–3 business days after dispatch, for eligible pincodes.' },
	{ key: 'sameday' as const, title: 'Scheduled Same-Day — Ahmedabad', priceLabel: '+₹400', timing: 'Same-day, Ahmedabad only', desc: '+₹400, hand-delivered in Ahmedabad on your chosen date and time slot.' },
];

export const GIFT_OCCASIONS = ['Birthday', 'Anniversary', 'Wedding', 'Festive', 'Just Because'] as const;
export const GIFT_MESSAGE_MAX = 150;
export const GIFT_RECIPIENT_MAX = 40;

export const TIME_SLOTS = ['11am–1pm', '1pm–4pm', '4pm–7pm', '7pm–9pm'];
/** Start hour of each slot, used to hide slots that have already begun today. */
const SLOT_START_HOURS = [11, 13, 16, 19];

/** A product is an add-on when its title begins with 'Gift Wrap' or 'Delivery'. */
export const isAddOnProduct = (product: { title: string }): boolean =>
	product.title.startsWith('Gift Wrap') || product.title.startsWith('Delivery');

/** Removes add-on products from a list, for every storefront listing. */
export const filterOutAddOns = <T extends { title: string }>(products: T[]): T[] =>
	products.filter(product => !isAddOnProduct(product));

/** Fetches every add-on product in the store (gift wrap + delivery). */
export async function getAddOnProducts(): Promise<ProductListItem[]> {
	const { products } = await getProducts({ limit: 2000, exclude_types: 'subscription' });
	return products.filter(isAddOnProduct);
}

export const findAddOnByTitle = (addons: ProductListItem[], title: string): ProductListItem | undefined =>
	addons.find(addon => addon.title === title);

/** The variant id of an add-on product (single-variant add-ons). */
export const addOnVariantId = (addons: ProductListItem[], title: string): string | null =>
	findAddOnByTitle(addons, title)?.variants[0]?.id ?? null;

/** Current date (YYYY-MM-DD) and hour/minute in Asia/Kolkata. Browser only. */
export const kolkataNow = (): { dateStr: string; hour: number; minute: number } => {
	const now = new Date();
	const fmt = new Intl.DateTimeFormat('en-CA', {
		timeZone: 'Asia/Kolkata',
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
		hour: '2-digit',
		minute: '2-digit',
		hour12: false,
	});
	const parts = Object.fromEntries(fmt.formatToParts(now).map(p => [p.type, p.value]));
	return {
		dateStr: `${parts.year}-${parts.month}-${parts.day}`,
		hour: Number(parts.hour === '24' ? '0' : parts.hour),
		minute: Number(parts.minute),
	};
};

/** Adds days to a YYYY-MM-DD date string, returning a YYYY-MM-DD string. */
export const addDays = (dateStr: string, days: number): string => {
	const d = new Date(`${dateStr}T00:00:00`);
	d.setDate(d.getDate() + days);
	return d.toLocaleDateString('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' });
};

/** Earliest preferred dates, allowing 1–2 business days of processing before dispatch (Kolkata). */
export const earliestStandardDate = (): string => addDays(kolkataNow().dateStr, 6);
export const earliestPriorityDate = (): string => addDays(kolkataNow().dateStr, 5);
export const earliestExpressDate = (): string => addDays(kolkataNow().dateStr, 3);
/**
 * Earliest same-day date: today if before 2pm Kolkata, otherwise tomorrow.
 * Same-day is only offered in Ahmedabad.
 */
export const earliestSameDayDate = (): string => {
	const { dateStr, hour, minute } = kolkataNow();
	return hour * 60 + minute >= 14 * 60 ? addDays(dateStr, 1) : dateStr;
};

/** Whether a time slot has already started (or ended) for the given Kolkata now. */
export const slotHasStarted = (slotIndex: number, dateStr: string): boolean => {
	const now = kolkataNow();
	if (now.dateStr !== dateStr) return false;
	const startMinutes = SLOT_START_HOURS[slotIndex] * 60;
	return now.hour * 60 + now.minute >= startMinutes;
};

/** Union-territory pincodes inside the 36–39 range that are NOT Gujarat (Daman, Diu, Dadra & Nagar Haveli). */
const NON_GUJARAT_PINS = new Set(['396210', '396215', '396220', '396230', '396235', '396240', '362520', '362540', '362570']);

/** Validates a Gujarat pincode: 6 digits starting 36, 37, 38 or 39 (excluding Daman, Diu and Dadra & Nagar Haveli). */
export const isValidGujaratPincode = (pincode: string): boolean =>
	/^3[6-9]\d{4}$/.test(pincode) && !NON_GUJARAT_PINS.has(pincode);

/** Validates an Ahmedabad pincode: 6 digits starting with 380 or 382. */
export const isValidAhmedabadPincode = (pincode: string): boolean =>
	/^\d{6}$/.test(pincode) && (pincode.startsWith('380') || pincode.startsWith('382'));

/** Validates an Indian mobile number: 10 digits starting 6–9 (an optional +91 or 0 prefix is ignored). */
export const isValidIndianMobile = (phone: string): boolean => /^[6-9]\d{9}$/.test(phone.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, ''));

/** Any mobile number: an Indian number, or an international number written with + and country code (8–15 digits). */
export const isValidPhone = (phone: string): boolean =>
	isValidIndianMobile(phone) || (/^\s*\+/.test(phone) && /^\d{8,15}$/.test(phone.replace(/\D/g, '')));

/** A 6-digit Indian pincode (cannot start with 0). */
export const isValidIndianPincode = (pincode: string): boolean => /^[1-9]\d{5}$/.test(pincode);

/** Formats a YYYY-MM-DD date as a readable string, in the visitor's locale. */
export const formatPreferredDate = (dateStr: string | undefined): string => {
	if (!dateStr) return '';
	const d = new Date(`${dateStr}T00:00:00`);
	return d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
};
