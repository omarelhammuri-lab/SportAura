import { STRIPE_CONFIG } from '@/constants';

export const stripeConfig = {
  publishableKey: STRIPE_CONFIG.PUBLISHABLE_KEY,
  merchantIdentifier: 'merchant.ae.sportaura',
};

// Demo mode check — when Stripe keys aren't configured
export const isStripeConfigured = (): boolean =>
  stripeConfig.publishableKey.length > 0 &&
  stripeConfig.publishableKey.startsWith('pk_');
