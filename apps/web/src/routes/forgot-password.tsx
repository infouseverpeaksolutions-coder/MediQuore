import type { Route } from './+types/forgot-password';
import { seo } from '@/lib/seo';
import { SITE } from '@/constants/site';
import { AuthForm } from '@/components/auth/auth-form';
import { submitAuth } from '@/lib/auth-form';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo(
		{ matches, location },
		{
			title: 'Reset Password — MediQuore',
			description: 'Request a password reset link for your MediQuore workspace profile.',
			image: SITE.hero,
			noindex: true,
		},
	);
}

export async function clientAction({ request }: Route.ClientActionArgs) {
	return submitAuth(request, 'reset');
}

export default function ForgotPassword() {
	return (
		<main id="main">
			<AuthForm mode="reset" />
		</main>
	);
}
