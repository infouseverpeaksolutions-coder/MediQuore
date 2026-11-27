import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { activeSubscription, clearSubscriptionPending, getManageSubscriptionUrl, getUserSubscriptions, isSubscriptionPending, waitForActiveSubscription } from '@/api/ecommerce-subscriptions-api';
import type { EcommerceSubscription } from '@/api/ecommerce-subscriptions-api';
export function useMembership({ poll = false, clearPending = false }: { poll?: boolean; clearPending?: boolean } = {}) {
 const { user, isLoading: authLoading } = useAuth();
 const [subscriptions, setSubscriptions] = useState<EcommerceSubscription[]>([]);
 const [loading, setLoading] = useState(true);
 const [activating, setActivating] = useState(false);
 const [processing, setProcessing] = useState(false);
 const [error, setError] = useState('');
 const [retry, setRetry] = useState(0);
 const userId = user?.id;
 useEffect(() => {
  if(authLoading) return;
  let current = true;
  if(clearPending) clearSubscriptionPending();
  if(!userId) {setSubscriptions([]);setLoading(false);return () => {current = false;};}
  setLoading(true);setError('');
  if(poll && isSubscriptionPending()) {
   setActivating(true);
   waitForActiveSubscription({ onUpdate: values => {if(current) setSubscriptions(values);} }).then(({isActivated}) => {if(current) {setProcessing(!isActivated);setLoading(false);setActivating(false);}}).catch(() => {if(current) {setError('We couldn’t check your membership. Please try again.');setLoading(false);setActivating(false);}});
  } else {
   getUserSubscriptions().then(data => {if(current) {setSubscriptions(data.subscriptions);setLoading(false);}}).catch(() => {if(current) {setError('We couldn’t load your membership. Please try again.');setLoading(false);}});
  }
  return () => {current = false;};
 },[authLoading,userId,poll,clearPending,retry]);
 const manage = async () => {
  const active = activeSubscription(subscriptions);
  if(!active) return;
  setError('');
  try {const {url} = await getManageSubscriptionUrl({subscriptionId:active.id,returnUrl:window.location.href});window.location.href=url;}
  catch(e) {setError(e instanceof Error ? e.message : 'We couldn’t open your billing portal. Please try again.');}
 };
 return {subscriptions,active:activeSubscription(subscriptions),loading:authLoading || loading,activating,processing,error,manage,reload:()=>setRetry(n=>n+1)};
}
