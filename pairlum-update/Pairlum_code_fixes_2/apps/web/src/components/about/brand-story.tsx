import { Link } from 'react-router';
import { brand } from '@/constants/brand';

export function BrandStory() {
	return (
		<main>
			<section className="maison-intro">
				<span className="eyebrow">Our Story</span>
				<h1>Pairlum</h1>
				<p>Make every gift feel personal. A small collection of handbags, presented as gifts and sent from Ahmedabad.</p>
			</section>
			<div className="maison-image">
				<img src={brand.hero} alt="A Pairlum handbag and gift box in soft afternoon light" width={1344} height={768} loading="lazy" />
			</div>
			<section className="maison-story">
				<span className="eyebrow">How we started</span>
				<p>Pairlum started offline in Ahmedabad. Our first customers bought these pieces in person, and we wrapped each one as a gift before it left us.</p>
				<p>From the start, we kept the collection deliberately small. A few pieces rather than a shelf full, so each one can be described properly. A gift should feel considered, and that starts with what we choose to offer.</p>
				<p>Now we are opening online, so the same care can reach anyone in Gujarat, with more states to follow. Each piece is still picked by us, still wrapped by hand, and still sent with your own message if you wish.</p>
			</section>
			<section className="maison-promise">
				<span className="eyebrow">Our Promise</span>
				<h2>Few bags, described properly.</h2>
				<p>Packed and wrapped by our team in Ahmedabad, and sent with your own message if you wish.</p>
				<Link className="text-link" to="/shop" style={{ marginTop: 24 }}>Shop handbags</Link>
			</section>
		</main>
	);
}
