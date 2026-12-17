export const brand = {
	name: 'Pairlum',
	hero: 'https://images.hostinger.com/763416fa-0dcc-4468-9d8e-e815f3183cab/6dc7c6ac-7a73-496a-8b17-f56840758acf.png',
	gift: 'https://images.hostinger.com/763416fa-0dcc-4468-9d8e-e815f3183cab/60698571-f199-4826-a718-280ee459aed7.png',
	bag: 'https://images.hostinger.com/763416fa-0dcc-4468-9d8e-e815f3183cab/b71201bc-1a87-48a1-afb9-dfd561359623.png',
	/**
	 * Gift packaging photos. Paste each image link between the quotes; empty shows the icon instead.
	 */
	wrapImages: { signature: '', celebration: '', velvet: '' } as Record<'signature' | 'celebration' | 'velvet', string>,
	/** Paste the hero video link here (an .mp4 file URL). Leave empty to show the photo. */
	heroVideo: '',
	/** Fill these in so the Contact page shows real details. WhatsApp: full number with country code, e.g. '+91 98765 43210'. */
	email: 'pairlum.co@gmail.com',
	phone: '+91 98291 92137',
	address: 'F-12, Vasupujan Omjayshree Society, Jivraj, Ahmedabad, Gujarat 380051',
	/** WhatsApp number in international format, digits only. */
	whatsapp: '919829192137',
	/** Legal Metrology declarations shown on every product page. Confirm country of origin with your supplier. */
	declarations: {
		genericName: 'Handbag',
		netQuantity: '1 Unit',
		countryOfOrigin: 'India',
		packer: 'Pairlum, F-12, Vasupujan Omjayshree Society, Jivraj, Ahmedabad, Gujarat 380051',
	},
	/** Founder's name, shown next to the "Founder's pick" badge. Fill in so the badge says who the founder is. */
	founderName: '',
	instagram: '',
};

export const occasions = ['Anniversary', 'Birthday', 'Wedding', 'Just Because'];

/** Curated founder's selection — matched against store product titles. Mercer is not in the final range, so it is not listed. */
export const foundersSelection = [
	{ label: 'Seraphina Pleated Bordeaux Satchel', match: ['Seraphina'] },
	{ label: 'Flora Baguette', match: ['Flora'] },
];

export const policies = [
	{ slug: 'shipping', title: 'Shipping & Delivery' },
	{ slug: 'returns', title: 'Returns, Replacements & Refunds' },
	{ slug: 'cancellation', title: 'Order Cancellation' },
	{ slug: 'payments', title: 'Payments' },
	{ slug: 'gift-packaging', title: 'Gift Packaging' },
	{ slug: 'terms', title: 'Terms & Conditions' },
	{ slug: 'privacy', title: 'Privacy Policy' },
	{ slug: 'support', title: 'Customer Support & Grievances' },
	{ slug: 'outside-gujarat', title: 'Delivery Outside Gujarat' },
	{ slug: 'faqs', title: 'Frequently Asked Questions' },
];
