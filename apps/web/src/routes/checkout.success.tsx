import type { Route } from './+types/checkout.success';
import { seo } from '@/lib/seo';
import { SITE } from '@/constants/site';
import { fetchCashfreeOrder, isCashfreeConfigured } from '@/lib/cashfree.server';
import logger from '@/lib/logger.server';
import { syncCashfreeOrderReturnStatus } from '@/services/portal.server';
import { CheckoutReturn } from '@/components/checkout/checkout-return';

export function headers() {
	return { 'Cache-Control': 'private, no-store' };
}

export function meta({ matches, location }: Route.MetaArgs) {
	return seo(
		{ matches, location },
		{
			title: 'Payment Confirmed & Manual Handover — MediQuore',
			description:
				'Your MediQuore subscription payment via Cashfree Payments is confirmed. Your md.mediquore.com credentials will be sent via WhatsApp and email within 2–4 business hours.',
			image: SITE.hero,
			noindex: true,
		},
	);
}

export async function loader({ request }: Route.LoaderArgs) {
	const url = new URL(request.url);
	const orderId = url.searchParams.get('order_id')?.trim();
	if (!orderId || !isCashfreeConfigured()) {
		return { orderStatus: null as string | null, verifiedOrderId: orderId ?? null, verifiedAmount: null as number | null };
	}

	try {
		const order = await fetchCashfreeOrder(orderId);
		if (!order) {
			return { orderStatus: null as string | null, verifiedOrderId: orderId, verifiedAmount: null as number | null };
		}

		await syncCashfreeOrderReturnStatus({
			orderId: order.orderId,
			orderStatus: order.orderStatus,
			cfOrderId: order.cfOrderId,
			orderAmount: order.orderAmount,
		});

		return {
			orderStatus: order.orderStatus,
			verifiedOrderId: order.orderId,
			verifiedAmount: Number.isFinite(order.orderAmount) && order.orderAmount > 0 ? order.orderAmount : null,
		};
	} catch (error) {
		logger.warn('[checkout.success] Cashfree order verification error', error instanceof Error ? error.message : error);
		return { orderStatus: null as string | null, verifiedOrderId: orderId, verifiedAmount: null as number | null };
	}
}

export default function Success({ loaderData }: Route.ComponentProps) {
	return (
		<main id="main" className="page-main">
			<CheckoutReturn
				success
				orderStatus={loaderData?.orderStatus ?? null}
				verifiedOrderId={loaderData?.verifiedOrderId ?? null}
				verifiedAmount={loaderData?.verifiedAmount ?? null}
			/>
		</main>
	);
}
