import type { Route } from './+types/checkout.success';
import { seo } from '@/lib/seo';
import { SITE } from '@/constants/site';
import { CheckoutReturn } from '@/components/checkout/checkout-return';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo(
		{ matches, location },
		{
			title: 'Payment Confirmed & Manual Handover — MediQuore',
			description:
				'Your MediQuore subscription payment reference is confirmed. Your md.mediquore.com credentials will be sent via WhatsApp and email within 2–4 business hours.',
			image: SITE.hero,
			noindex: true,
		},
	);
}

export default function Success() {
	return (
		<main id="main" className="page-main">
			<CheckoutReturn success />
		</main>
	);
}
