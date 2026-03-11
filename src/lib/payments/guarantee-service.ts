import { GuaranteeStatus, GuaranteeType, PaymentGuarantee } from '@prisma/client';
import { stripe } from './stripe';

// Determine the maximum authorization validity window (in days) based on provider rules.
// E.g., Stripe generally allows 7 days for Visa/MC to capture, but Japan/JCB might vary.
// We configure this to 7 days by default but expose an override.
const DEFAULT_AUTH_EXPIRY_DAYS = 7;

/**
 * Creates a Stripe PaymentIntent ensuring it is only 'manual' capture for holds.
 */
export async function createAuthorizationHold(
    bookingId: string,
    amountJpy: number,
    metadata: Record<string, string> = {}
): Promise<{ clientSecret: string, guaranteeId: string }> {

    // JPY does not use decimals in Stripe
    const amount = Math.floor(amountJpy);

    const paymentIntent = await stripe.paymentIntents.create({
        amount,
        currency: 'jpy',
        capture_method: 'manual', // Enforce that we only HOLD the funds, DO NOT CAPTURE immediately
        metadata: {
            ...metadata,
            bookingId
        }
    });

    // In a real database write, we would save this to the `PaymentGuarantee` table:
    // const newGuarantee = await db.paymentGuarantee.create({ ... })

    // Calculate safe capture-before date
    const captureBefore = new Date();
    captureBefore.setDate(captureBefore.getDate() + DEFAULT_AUTH_EXPIRY_DAYS);

    return {
        clientSecret: paymentIntent.client_secret as string,
        guaranteeId: 'guar_temp_id_replace_with_db'
    };
}

/**
 * Manually captures an authorized hold. 
 * E.g., if a guest no-shows, or if we want to confirm the deposit as non-refundable.
 */
export async function manualCapture(guaranteeId: string, paymentIntentId: string): Promise<PaymentGuarantee> {
    const paymentIntent = await stripe.paymentIntents.capture(paymentIntentId);

    // Return a mock updated guarantee object (normally a db operation)
    return {
        id: guaranteeId,
        bookingId: paymentIntent.metadata.bookingId,
        provider: 'stripe',
        type: GuaranteeType.CARD_HOLD,
        amountJpy: paymentIntent.amount_received || paymentIntent.amount,
        status: GuaranteeStatus.CAPTURED,
        providerRef: paymentIntentId,
        captureBefore: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
    };
}

/**
 * Releases/cancels a hold if the guest showed up successfully or the booking was politely cancelled.
 */
export async function releaseAuthorization(guaranteeId: string, paymentIntentId: string): Promise<PaymentGuarantee> {
    const paymentIntent = await stripe.paymentIntents.cancel(paymentIntentId);

    return {
        id: guaranteeId,
        bookingId: paymentIntent.metadata.bookingId,
        provider: 'stripe',
        type: GuaranteeType.CARD_HOLD,
        amountJpy: paymentIntent.amount,
        status: GuaranteeStatus.RELEASED,
        providerRef: paymentIntentId,
        captureBefore: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
    };
}

/**
 * Checks a guarantee against its expiry window and safely downgrades or handles the state.
 * Useful for a cron job or when an admin opens a booking detail view.
 */
export async function handleExpiryFallback(guarantee: PaymentGuarantee): Promise<PaymentGuarantee> {
    if (guarantee.status !== GuaranteeStatus.AUTHORIZED) return guarantee;

    if (guarantee.captureBefore && new Date() > guarantee.captureBefore) {
        // The authorization has lapsed and funds are naturally released by the provider.
        // We must update our state to reflect the diminished protection.

        // await db.paymentGuarantee.update({ where: { id: guarantee.id }, data: { status: 'EXPIRED' }})

        return {
            ...guarantee,
            status: GuaranteeStatus.EXPIRED,
            updatedAt: new Date()
        };
    }

    return guarantee;
}
