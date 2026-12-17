import { Link } from 'react-router';
import { ArrowUpRight } from 'lucide-react';
import type { ProductListItem } from '@/api/ecommerce-api';
import { splitProductName } from '@/lib/product-name';
import { Price } from '@/lib/currency';
import { useI18n } from '@/lib/i18n';
import { brand } from '@/constants/brand';

export function ProductGrid({ products, featuredIds = [] }: { products: ProductListItem[]; featuredIds?: string[] }) {
	const { t } = useI18n();
	return (
		<div className="product-grid">
			{products.filter(p => p.url_handle).map((p, i) => {
				const images = [...p.images].sort((a, b) => a.order - b.order);
				const primary = images[0]?.url || p.image;
				const secondary = images[1]?.url;
				const { name, line } = splitProductName(p.title);
				return (
					<article className="product-card" key={p.id}>
						<Link to={`/product/${p.url_handle}`} className="product-image">
							{primary ? <img src={primary} srcSet={`${primary}?width=400 400w, ${primary}?width=800 800w`} sizes="(max-width: 640px) 50vw, (max-width: 1100px) 33vw, 25vw" alt={p.title} width={800} height={1000} loading={i < 2 ? 'eager' : 'lazy'} decoding="async" /> : <div className="no-image">Pairlum</div>}
							{secondary && <img className="img-secondary" src={secondary} alt="" aria-hidden="true" width={800} height={1000} loading="lazy" decoding="async" />}
							{(p.ribbon_text || featuredIds.includes(p.id)) && <span className="product-ribbon" title={!p.ribbon_text && brand.founderName ? `Picked by ${brand.founderName}, founder of Pairlum` : undefined}>{p.ribbon_text || t('founders.eyebrow')}</span>}
							<span className="product-arrow" aria-hidden="true"><ArrowUpRight size={18} /></span>
						</Link>
						<div className="product-card-info">
							<Link to={`/product/${p.url_handle}`}><h3>{name}</h3>{line && <span className="product-line">{line}</span>}</Link>
							<span className="price"><Price formatted={p.price_formatted} cents={p.price_in_cents} /></span>
						</div>
					</article>
				);
			})}
		</div>
	);
}
