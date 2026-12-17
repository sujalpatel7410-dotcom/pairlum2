import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

type GalleryImage = { url: string };

/**
 * Product photos at full resolution: swipe on phones, arrows and thumbnails on larger screens,
 * and a full-screen zoom view so buyers can see material and hardware up close.
 */
export function ProductGallery({ images, alt }: { images: GalleryImage[]; alt: string }) {
	const { t } = useI18n();
	const [index, setIndex] = useState(0);
	const triggerRef = useRef<HTMLButtonElement>(null);
	const lightboxRef = useRef<HTMLDivElement>(null);
	const [zoomed, setZoomed] = useState(false);
	const touchX = useRef<number | null>(null);
	const count = images.length;
	const go = (step: number) => setIndex(i => (i + step + count) % count);

	const imageKey = images.map(i => i.url).join('|');
	useEffect(() => { setIndex(0); }, [imageKey]);
	useEffect(() => {
		if (!zoomed) return;
		const box = lightboxRef.current;
		const focusable = () => Array.from(box?.querySelectorAll<HTMLElement>('button') ?? []);
		focusable()[0]?.focus();
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') setZoomed(false);
			if (e.key === 'ArrowRight') go(1);
			if (e.key === 'ArrowLeft') go(-1);
			if (e.key === 'Tab') {
				// Keep keyboard focus inside the zoom view.
				const items = focusable();
				if (!items.length) return;
				const first = items[0];
				const last = items[items.length - 1];
				if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
				else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
			}
		};
		document.addEventListener('keydown', onKey);
		document.body.style.overflow = 'hidden';
		const trigger = triggerRef.current;
		return () => {
			document.removeEventListener('keydown', onKey);
			document.body.style.overflow = '';
			// Hand focus back to the photo the visitor opened.
			trigger?.focus();
		};
	// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [zoomed, count]);

	if (!count) return <div className="product-gallery"><div className="gallery-main"><div className="no-image">Pairlum</div></div></div>;
	const current = images[Math.min(index, count - 1)];
	const swipe = {
		onTouchStart: (e: React.TouchEvent) => { touchX.current = e.touches[0].clientX; },
		onTouchEnd: (e: React.TouchEvent) => {
			if (touchX.current === null || count < 2) return;
			const dx = e.changedTouches[0].clientX - touchX.current;
			if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
			touchX.current = null;
		},
	};

	return (
		<div className="product-gallery">
			<div className="gallery-main" {...swipe}>
				<button ref={triggerRef} type="button" className="gallery-zoom-trigger" onClick={() => setZoomed(true)} aria-label={t('gallery.zoom')}>
					<img src={current.url} srcSet={`${current.url}?width=640 640w, ${current.url}?width=1200 1200w`} sizes="(max-width: 900px) 100vw, 50vw" alt={`${alt}, ${t('gallery.count', { n: index + 1, total: count })}`} width={1200} height={1500} fetchPriority={index === 0 ? 'high' : 'auto'} decoding="async" />
					<span className="gallery-zoom-hint" aria-hidden="true"><ZoomIn size={16} /></span>
				</button>
				{count > 1 && (
					<>
						<button type="button" className="gallery-arrow prev" onClick={() => go(-1)} aria-label={t('gallery.prev')}><ChevronLeft size={20} /></button>
						<button type="button" className="gallery-arrow next" onClick={() => go(1)} aria-label={t('gallery.next')}><ChevronRight size={20} /></button>
						<div className="gallery-dots" aria-hidden="true">{images.map((img, i) => <span key={img.url} className={i === index ? 'active' : ''} />)}</div>
					</>
				)}
			</div>
			{count > 1 && (
				<div className="gallery-thumbnails">
					{images.map((image, i) => (
						<button type="button" key={image.url} aria-label={t('gallery.view', { n: i + 1 })} aria-pressed={i === index} onClick={() => setIndex(i)}>
							<img src={image.url} alt="" width={120} height={150} loading="lazy" decoding="async" />
						</button>
					))}
				</div>
			)}
			{zoomed && (
				<div ref={lightboxRef} className="gallery-lightbox" role="dialog" aria-modal="true" aria-label={alt} onClick={() => setZoomed(false)} {...swipe}>
					<img src={current.url} alt={`${alt}, ${t('gallery.count', { n: index + 1, total: count })}`} onClick={e => e.stopPropagation()} />
					<button type="button" className="lightbox-close" onClick={() => setZoomed(false)} aria-label={t('gallery.close')}><X size={22} /></button>
					{count > 1 && (
						<>
							<button type="button" className="gallery-arrow prev" onClick={e => { e.stopPropagation(); go(-1); }} aria-label={t('gallery.prev')}><ChevronLeft size={24} /></button>
							<button type="button" className="gallery-arrow next" onClick={e => { e.stopPropagation(); go(1); }} aria-label={t('gallery.next')}><ChevronRight size={24} /></button>
							<span className="lightbox-count">{index + 1} / {count}</span>
						</>
					)}
				</div>
			)}
		</div>
	);
}
