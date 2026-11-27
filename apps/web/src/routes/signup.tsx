import { redirect } from 'react-router';
import type { Route } from './+types/signup';
import { seo } from '@/lib/seo';
import { SITE } from '@/constants/site';
import { AuthForm } from '@/components/auth/auth-form';
import { submitAuth } from '@/lib/auth-form';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo(
		{ matches, location },
		{
			title: 'Create Onboarding Profile — MediQuore',
			description: 'Register for MediQuore clinic onboarding and md.mediquore.com workspace setup.',
			image: SITE.hero,
		},
	);
}

export async function clientAction({ request }: Route.ClientActionArgs) {
	const result = await submitAuth(request, 'signup');
	if (result.success && result.next) throw redirect(result.next);
	return result;
}

export default function Signup() {
	return (
		<main id="main">
			<AuthForm mode="signup" />
		</main>
	);
}
