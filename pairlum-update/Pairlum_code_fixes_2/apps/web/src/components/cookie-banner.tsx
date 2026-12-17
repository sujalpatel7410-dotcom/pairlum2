import { useCookieBanner } from '@/hooks/use-cookie-banner';
import { useI18n } from '@/lib/i18n';

export function CookieBanner() {
	const b = useCookieBanner();
	const { t } = useI18n();
	if (!b.isOpen) return null;
	const options = [
		['analytics', t('cookie.analytics'), t('cookie.analyticsDesc')],
		['marketing', t('cookie.marketing'), t('cookie.marketingDesc')],
		['platformAnalytics', t('cookie.platform'), t('cookie.platformDesc')],
	] as const;
	return (
		<section className="cookie-banner" aria-label={t('cookie.label')}>
			<div>
				<h2>{t('cookie.title')}</h2>
				<p>{t('cookie.text')}</p>
				{b.isCustomizing && (
					<div className="cookie-choices">
						{options.map(([key, label, description]) => (
							<label key={key}>
								<input type="checkbox" checked={b.choices[key]} onChange={e => b.setChoice(key, e.target.checked)} />
								<span>{label}<small>{description}</small></span>
							</label>
						))}
					</div>
				)}
			</div>
			<div className="cookie-actions">
				<button className="button" onClick={b.acceptAll}>{t('cookie.acceptAll')}</button>
				<button className="button secondary" onClick={b.rejectOptional}>{t('cookie.essential')}</button>
				<button className="text-link" onClick={b.isCustomizing ? b.saveChoices : b.customize}>{b.isCustomizing ? t('cookie.save') : t('cookie.choose')}</button>
			</div>
		</section>
	);
}
