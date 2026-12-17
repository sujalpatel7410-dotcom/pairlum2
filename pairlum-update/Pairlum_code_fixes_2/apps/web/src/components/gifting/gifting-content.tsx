import { Link } from 'react-router';
import { brand, occasions } from '@/constants/brand';
import { GIFT_WRAP_OPTIONS, DELIVERY_OPTIONS } from '@/lib/addons';

export function GiftingContent() {
	const images = [brand.gift, brand.hero, brand.bag, brand.gift];
	const subtitles = ['Another year, a little more love.', 'Make their day, beautifully.', 'For a beautiful new beginning.', 'No occasion. Just you.'];
	return (
		<main className="gifting-page">
			<div className="center-heading" style={{ marginBottom: 0 }}>
				<span className="eyebrow">Pairlum Gift Studio</span>
				<h1>Three ways to present your bag.</h1>
				<p className="lead">Choose a handbag, then choose how it is presented. Essential is free, Signature adds an occasion card, and Personalized adds your own printed message and their name. Every price is shown before you pay.</p>
				<p style={{ marginTop: 18 }}><Link className="button" to="/shop">Shop handbags</Link></p>
			</div>
			<div className="center-heading" style={{ marginTop: 70, marginBottom: 30 }}>
				<span className="eyebrow">Three presentations</span>
				<h2>Choose how it is presented.</h2>
			</div>
			<div className="gifting-steps-page">
				{GIFT_WRAP_OPTIONS.map((option, i) => (
					<div className="gifting-step" key={option.key}>
						{brand.wrapImages[option.key] && <img className="wrap-page-photo" src={brand.wrapImages[option.key]} alt={option.title} width={480} height={360} loading="lazy" />}
						<div className="step-line" />
						<div className="step-num">{`0${i + 1}`}</div>
						<h3>{option.title}</h3>
						<p style={{ color: 'var(--gold-text)', fontSize: 12, margin: '4px auto 10px' }}>{option.priceLabel}</p>
						<p>{(d => d.charAt(0).toUpperCase() + d.slice(1))(option.desc.replace(/^(Free|\+₹\d+),\s*/, ''))}</p>
					</div>
				))}
			</div>
			<div className="center-heading" style={{ marginTop: 70, marginBottom: 30 }}>
				<span className="eyebrow">Four Ways to Arrive</span>
				<h2>Choose how it travels.</h2>
			</div>
			<div className="gifting-steps-page four">
				{DELIVERY_OPTIONS.map((option, i) => (
					<div className="gifting-step" key={option.key}>
						<div className="step-line" />
						<div className="step-num">{`0${i + 1}`}</div>
						<h3>{option.title}</h3>
						<p style={{ color: 'var(--gold-text)', fontSize: 12, margin: '4px auto 10px' }}>{option.priceLabel}</p>
						<p>{option.desc}</p>
					</div>
				))}
			</div>
			<div className="center-heading" style={{ marginTop: 70, marginBottom: 0 }}>
				<span className="eyebrow">Shop by Occasion</span>
				<h2>For every kind of special.</h2>
			</div>
			<div className="occasion-links">
				{occasions.map((occasion, i) => (
					<Link to={`/shop?occasion=${['anniversary', 'birthday', 'special-moments', 'just-because'][i] ?? 'birthday'}`} className="occasion-tile" key={occasion}>
						<img src={images[i]} alt={`${occasion} gifting`} width={500} height={600} loading="lazy" />
						<div><span>{occasion}</span><p>{subtitles[i]}</p></div>
					</Link>
				))}
			</div>
			<div style={{ textAlign: 'center', marginTop: 60 }}>
				<Link className="button" to="/shop">Shop handbags</Link>
			</div>
		</main>
	);
}
