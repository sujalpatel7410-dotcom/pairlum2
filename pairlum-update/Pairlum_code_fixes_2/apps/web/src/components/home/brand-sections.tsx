import { Link } from 'react-router';
import { Gift, Ribbon, Package, Check } from 'lucide-react';
import { GIFT_WRAP_OPTIONS, type GiftWrapChoice } from '@/lib/addons';
import { brand } from '@/constants/brand';
import { useI18n, type MessageKey } from '@/lib/i18n';

const ICONS: Record<GiftWrapChoice, typeof Gift> = { signature: Gift, celebration: Ribbon, velvet: Package };

/** What actually arrives: the standard protective packing, then the three presentations. */
export function Unboxing() {
	const { t } = useI18n();
	return (
		<section className="section unboxing-section">
			<div className="center-heading">
				<span className="eyebrow">{t('unbox.eyebrow')}</span>
				<h2>{t('unbox.title')}</h2>
				<p>{t('unbox.why')}</p>
				<p>{t('unbox.always')}</p>
				<p className="unbox-then">{t('unbox.optional')}</p>
			</div>
			<div className="unbox-grid">
				{GIFT_WRAP_OPTIONS.map(option => {
					const Icon = ICONS[option.key];
					return (
						<article key={option.key} className={`unbox-card wrap-${option.key}`}>
							{brand.wrapImages[option.key]
								? <img src={brand.wrapImages[option.key]} alt="" width={600} height={450} loading="lazy" />
								: <span className="unbox-icon" aria-hidden="true"><Icon size={28} strokeWidth={1.25} /></span>}
							<h3>{t(`wrap.${option.key}.title` as MessageKey)} <span>{option.key === 'signature' ? t('price.complimentary') : option.priceLabel}</span></h3>
							<p>{t(`wrap.${option.key}.desc` as MessageKey)}</p>
						</article>
					);
				})}
			</div>
		</section>
	);
}

export function WhyPairlum() {
	const { t } = useI18n();
	const items: MessageKey[] = ['why.1', 'why.2', 'why.3', 'why.4', 'why.5'];
	return (
		<section className="why-section">
			<span className="eyebrow">{t('why.eyebrow')}</span>
			<ul>
				{items.map(k => <li key={k}><Check size={16} aria-hidden="true" /> {t(k)}</li>)}
			</ul>
		</section>
	);
}

export function FinalCta() {
	const { t } = useI18n();
	return (
		<section className="final-cta">
			<h2>{t('final.title')}</h2>
			<p>{t('final.text')}</p>
			<Link to="/shop" className="button">{t('final.cta')}</Link>
		</section>
	);
}
