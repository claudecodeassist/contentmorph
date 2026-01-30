import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

// Initialize Stripe only when secret key is available
function getStripe(): Stripe | null {
  if (!process.env.STRIPE_SECRET_KEY) {
    return null;
  }
  return new Stripe(process.env.STRIPE_SECRET_KEY);
}

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

export async function POST(request: NextRequest) {
  try {
    const stripe = getStripe();

    const rawBody = await request.text();
    const signature = request.headers.get('stripe-signature');

    if (!signature) {
      console.error('Missing Stripe signature');
      return NextResponse.json(
        { error: 'Missing signature' },
        { status: 400 }
      );
    }

    let event: Stripe.Event;

    try {
      // Verify the webhook signature if secret is configured
      if (webhookSecret && stripe) {
        event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
      } else {
        // In development, parse without verification (not recommended for production)
        console.warn('STRIPE_WEBHOOK_SECRET not configured - parsing webhook without verification');
        event = JSON.parse(rawBody) as Stripe.Event;
      }
    } catch (err) {
      console.error('Webhook signature verification failed:', err);
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 401 }
      );
    }

    console.log(`[Webhook] Received event: ${event.type}`);

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        console.log(`[Webhook] Checkout completed for session ${session.id}`);
        console.log(`[Webhook] Customer email: ${session.customer_email || session.customer_details?.email}`);
        console.log(`[Webhook] Amount: $${(session.amount_total || 0) / 100}`);
        console.log(`[Webhook] Payment status: ${session.payment_status}`);

        // In a production app, you would:
        // 1. Update user's Pro status in database
        // 2. Send confirmation email
        // 3. Create subscription record

        if (session.metadata?.product === 'contentmorph_pro') {
          console.log(`[Webhook] ContentMorph Pro purchase completed!`);
        }
        break;
      }

      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.log(`[Webhook] Payment succeeded: ${paymentIntent.id}`);
        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.log(`[Webhook] Payment failed: ${paymentIntent.id}`);
        console.log(`[Webhook] Failure reason: ${paymentIntent.last_payment_error?.message}`);
        break;
      }

      case 'charge.refunded': {
        const charge = event.data.object as Stripe.Charge;
        console.log(`[Webhook] Charge refunded: ${charge.id}`);
        // Handle refund - revoke Pro access
        break;
      }

      default:
        console.log(`[Webhook] Unhandled event type: ${event.type}`);
    }

    // Always return 200 to acknowledge receipt
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Webhook processing failed' },
      { status: 500 }
    );
  }
}

// Also handle GET requests for testing
export async function GET() {
  return NextResponse.json({
    status: 'Webhook endpoint active',
    message: 'This endpoint accepts POST requests from Stripe webhooks'
  });
}
