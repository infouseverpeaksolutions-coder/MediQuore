import type { Route } from './+types/checkout.cancelled';
import { seo } from '@/lib/seo';
import { SITE } from '@/constants/site';
import { CheckoutReturn } from '@/components/checkout/checkout-return';

export function headers() {
	return { 'Cache-Control': 'private, no-store' };
}

export function meta({ matches, location }: Route.MetaArgs) {
	return seo(
		{ matches, location },
		{
			title: 'Checkout Cancelled — MediQuore',
			description: 'Your MediQuore plan checkout was cancelled and no payment was taken.',
			image: SITE.hero,
			noindex: true,
		},
	);
}

export default function Cancelled() {
	return (
		<main id="main" className="page-main">
			<CheckoutReturn success={false} />
		</main>
	);
}
