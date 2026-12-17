import type { Route } from './+types/about';
import { seo } from '@/lib/seo';
import { BrandStory } from '@/components/about/brand-story';
import { brand } from '@/constants/brand';
export function meta({matches,location}:Route.MetaArgs){return seo({matches,location},{title:'Our Story — Pairlum',description:'Meet Pairlum, a gifting brand from Ahmedabad. Discover our belief in beautiful handbags, personal details and gifts that stay with you.',image:brand.hero});}
export default function About(){return <BrandStory/>;}
