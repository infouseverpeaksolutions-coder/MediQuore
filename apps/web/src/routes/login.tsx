import { redirect } from 'react-router';
import type { Route } from './+types/login';
import { seo } from '@/lib/seo';
import { SITE } from '@/constants/site';
import { AuthForm } from '@/components/auth/auth-form';
import { submitAuth } from '@/lib/auth-form';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo(
		{ matches, location },
		{
			title: 'Doctor & Clinic Login — MediQuore',
			description: 'Sign in with your verified md.mediquore.com credentials.',
			image: SITE.hero,
			noindex: true,
		},
	);
}

export async function clientAction({ request }: Route.ClientActionArgs) {
	const result = await submitAuth(request, 'login');
	if (result.success && result.next) throw redirect(result.next);
	return result;
}

export default function Login() {
	return (
		<main id="main">
			<AuthForm mode="login" />
		</main>
	);
}
