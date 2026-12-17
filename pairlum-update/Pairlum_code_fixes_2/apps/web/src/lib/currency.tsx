import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

/**
 * Display currencies. The store charges in Indian Rupees; other currencies are
 * shown as an approximate conversion next to the ₹ price.
 */
export const CURRENCIES = [
	{ code: 'INR', label: '₹ INR' },
	{ code: 'USD', label: '$ USD' },
	{ code: 'GBP', label: '£ GBP' },
	{ code: 'AED', label: 'AED' },
	{ code: 'CAD', label: 'C$ CAD' },
	{ code: 'AUD', label: 'A$ AUD' },
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number]['code'];

/** Fallback rates (1 INR in each currency), used until live rates load or if they fail. */
const FALLBACK_RATES: Record<CurrencyCode, number> = { INR: 1, USD: 0.0118, GBP: 0.0093, AED: 0.0433, CAD: 0.0165, AUD: 0.0182 };
const RATES_TIMEOUT_MS = 4000;
const RATES_URL = 'https://open.er-api.com/v6/latest/INR';
const STORAGE_KEY = 'pairlum-currency';
const RATES_KEY = 'pairlum-rates';
const RATES_MAX_AGE_MS = 12 * 60 * 60 * 1000;

const isCurrency = (value: unknown): value is CurrencyCode => CURRENCIES.some(c => c.code === value);

/** First visit: suggest a currency from the visitor's time zone. */
const detectCurrency = (): CurrencyCode => {
	try {
		const stored = localStorage.getItem(STORAGE_KEY);
		if (isCurrency(stored)) return stored;
	} catch { /* storage unavailable */ }
	const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
	if (zone === 'Asia/Kolkata' || zone === 'Asia/Calcutta') return 'INR';
	if (zone === 'Asia/Dubai' || zone === 'Asia/Muscat' || zone === 'Asia/Qatar' || zone === 'Asia/Bahrain' || zone === 'Asia/Riyadh' || zone === 'Asia/Kuwait') return 'AED';
	if (zone === 'Europe/London') return 'GBP';
	if (/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Regina|St_Johns)/.test(zone)) return 'CAD';
	if (zone.startsWith('Australia/')) return 'AUD';
	if (zone.startsWith('America/')) return 'USD';
	return 'INR';
};

type CurrencyValue = {
	currency: CurrencyCode;
	setCurrency: (code: CurrencyCode) => void;
	/** Approximate amount in the chosen currency, e.g. "≈ $31" — empty when the currency is INR. */
	approx: (inrCents: number) => string;
};

const CurrencyContext = createContext<CurrencyValue | null>(null);

export function CurrencyProvider({ children }: { children: ReactNode }) {
	const [currency, setCurrencyState] = useState<CurrencyCode>('INR');
	const [rates, setRates] = useState<Record<CurrencyCode, number>>(FALLBACK_RATES);

	useEffect(() => { setCurrencyState(detectCurrency()); }, []);

	useEffect(() => {
		if (currency === 'INR') return;
		try {
			const cached = JSON.parse(localStorage.getItem(RATES_KEY) ?? 'null') as { at: number; rates: Record<CurrencyCode, number> } | null;
			if (cached && Date.now() - cached.at < RATES_MAX_AGE_MS) { setRates(cached.rates); return; }
		} catch { /* ignore */ }
		const controller = new AbortController();
		// Do not wait on the rates service: after 4 seconds the built-in rates stay in use.
		const timer = window.setTimeout(() => controller.abort(), RATES_TIMEOUT_MS);
		fetch(RATES_URL, { signal: controller.signal })
			.then(r => (r.ok ? r.json() : null))
			.then((data: { rates?: Record<string, number> } | null) => {
				if (!data?.rates) return;
				const next = { ...FALLBACK_RATES };
				for (const c of CURRENCIES) if (typeof data.rates[c.code] === 'number') next[c.code] = data.rates[c.code];
				setRates(next);
				try { localStorage.setItem(RATES_KEY, JSON.stringify({ at: Date.now(), rates: next })); } catch { /* ignore */ }
			})
			.catch(() => { /* keep fallback rates */ });
		return () => { window.clearTimeout(timer); controller.abort(); };
	}, [currency]);

	const setCurrency = useCallback((code: CurrencyCode) => {
		setCurrencyState(code);
		try { localStorage.setItem(STORAGE_KEY, code); } catch { /* ignore */ }
	}, []);

	const approx = useCallback((inrCents: number) => {
		if (currency === 'INR' || !Number.isFinite(inrCents)) return '';
		const amount = (inrCents / 100) * rates[currency];
		const formatted = new Intl.NumberFormat('en', { style: 'currency', currency, currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 }).format(Math.round(amount));
		return `≈ ${currency === 'AED' ? `AED ${Math.round(amount).toLocaleString('en')}` : formatted}`;
	}, [currency, rates]);

	const value = useMemo(() => ({ currency, setCurrency, approx }), [currency, setCurrency, approx]);
	return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): CurrencyValue {
	const value = useContext(CurrencyContext);
	if (!value) throw new Error('useCurrency() needs <CurrencyProvider> — mount it once in src/root.tsx');
	return value;
}

/** A ₹ price with the approximate converted amount underneath when another currency is chosen. */
export function Price({ formatted, cents, className }: { formatted: string; cents: number; className?: string }) {
	const { approx } = useCurrency();
	const converted = approx(cents);
	return (
		<span className={`price-block${className ? ` ${className}` : ''}`}>
			<span className="price-inr">{formatted}</span>
			{converted && <span className="price-approx">{converted}</span>}
		</span>
	);
}
