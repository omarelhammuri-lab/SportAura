import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import Stripe from 'https://esm.sh/stripe@13.11.0?target=deno';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, {
  apiVersion: '2023-10-16',
});

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

serve(async (req) => {
  try {
    const { amount, currency = 'aed', bookingData } = await req.json();

    // Get authenticated user
    const authHeader = req.headers.get('Authorization')!;
    const token = authHeader.replace('Bearer ', '');
    const {
      data: { user },
    } = await supabase.auth.getUser(token);

    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
      });
    }

    // Create Stripe PaymentIntent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to fils
      currency,
      metadata: {
        user_id: user.id,
        court_id: bookingData.court_id,
        booking_date: bookingData.booking_date,
      },
    });

    // Create pending booking
    const qrCode = crypto.randomUUID();
    const { data: booking, error } = await supabase
      .from('bookings')
      .insert({
        ...bookingData,
        user_id: user.id,
        status: 'pending',
        payment_status: 'unpaid',
        stripe_payment_id: paymentIntent.id,
        qr_code: qrCode,
      })
      .select('id')
      .single();

    if (error) throw error;

    return new Response(
      JSON.stringify({
        clientSecret: paymentIntent.client_secret,
        bookingId: booking.id,
        ephemeralKey: paymentIntent.client_secret,
      }),
      { headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
