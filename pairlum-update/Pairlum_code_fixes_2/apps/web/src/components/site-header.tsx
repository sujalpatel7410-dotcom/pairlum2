import { Link, NavLink } from 'react-router';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useCart } from '@/hooks/use-ecommerce-cart';
import { useI18n } from '@/lib/i18n';
import { LocaleSwitcher } from '@/components/locale-switcher';

export function SiteHeader() {
	const { lines, isLoading } = useCart();
	const { t } = useI18n();
	const [open, setOpen] = useState(false);
	useEffect(() => {
		if (!open) return;
		const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
		document.addEventListener('keydown', onKey);
		return () => document.removeEventListener('keydown', onKey);
	}, [open]);
	const nav = [['/shop', t('nav.collection')], ['/#occasions', t('nav.occasions')], ['/about', t('nav.maison')], ['/contact', t('nav.contact')]];
	return (
		<>
			<div className="announcement">{t('announce')}</div>
			<header className="site-header">
				<button className="mobile-menu" aria-label={open ? t('nav.menuClose') : t('nav.menuOpen')} aria-expanded={open} onClick={() => setOpen(!open)}>
					{open ? <X size={20} /> : <Menu size={20} />}
				</button>
				<nav aria-label="Main navigation" className={open ? 'header-nav open' : 'header-nav'}>
					<button type="button" className="menu-close" onClick={() => setOpen(false)} aria-label={t('nav.menuClose')}><X size={20} aria-hidden="true" /></button>
					{nav.map(([to, label]) => (
						to.includes('#') ? <Link key={to} to={to} onClick={() => setOpen(false)}>{label}</Link> : <NavLink key={to} to={to} onClick={() => setOpen(false)}>{label}</NavLink>
					))}
				</nav>
				<Link to="/" className="wordmark" onClick={() => setOpen(false)}>Pairlum</Link>
				<div className="header-right">
					<LocaleSwitcher />
					<Link to="/gifting" className="header-cta hide-sm">{t('nav.findGift')}</Link>
					<Link to="/cart" className="header-icon" aria-label={`${t('nav.bag')}${isLoading ? '' : `, ${lines.length}`}`}>
						<ShoppingBag size={19} />
						{!isLoading && lines.length > 0 && <span className="bag-count">{lines.length}</span>}
					</Link>
				</div>
			</header>
		</>
	);
}
