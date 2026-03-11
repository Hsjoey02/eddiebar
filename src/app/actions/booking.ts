'use server';
import { prisma } from '@/lib/prisma';
import { bookingSchema } from '@/lib/validations/booking';
import { z } from 'zod';

export async function createBooking(data: unknown) {
    const result = bookingSchema.safeParse(data);
    if (!result.success) {
        const firstError = result.error.issues[0]?.message || "Validation failed. Please check your inputs.";
        return { success: false, error: firstError, fieldErrors: result.error.flatten().fieldErrors };
    }

    const validData = result.data;

    try {
        // Fetch selected upsells to ensure prices are locked in securely
        let requestedUpsells: any[] = [];
        let upsellsSubtotal = 0;

        if (validData.upsellIds && validData.upsellIds.length > 0) {
            requestedUpsells = await prisma.upsellOffer.findMany({
                where: { id: { in: validData.upsellIds } }
            });
            upsellsSubtotal = requestedUpsells.reduce((sum, u) => sum + u.priceJpy, 0);
        }

        const booking = await prisma.booking.create({
            data: {
                referenceCode: `EB-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
                name: validData.name,
                email: validData.email || '',
                phone: validData.phone || '',
                preferredContactMethod: (validData.preferredContact as string).toUpperCase() as 'EMAIL' | 'PHONE' | 'WHATSAPP' | 'LINE',
                partySize: validData.partySize,
                startAt: new Date(`${validData.date}T${validData.time}:00`),
                endAt: new Date(new Date(`${validData.date}T${validData.time}:00`).getTime() + 120 * 60000), // Default 2 hours duration
                // @ts-ignore - Prisma type caching issue in IDE
                seatingPreference: validData.seatingPreference || 'ANY',
                specialRequests: validData.specialRequests,
                celebrationType: validData.celebrationType,
                paymentChoice: validData.paymentChoice || undefined,
                subtotalJpy: upsellsSubtotal + (validData.partySize * 4000), // Base cover charge
                status: 'PENDING',
                upsells: {
                    create: requestedUpsells.map(u => ({
                        offerId: u.id,
                        qty: 1,
                        priceJpy: u.priceJpy
                    }))
                }
            }
        });

        return { success: true, reference: booking.referenceCode };
    } catch (error: any) {
        console.error("Booking Creation Error:", error);
        return { success: false, error: error?.message || "Failed to save booking. Please try again." };
    }
}

export async function joinWaitlist(data: any) {
    try {
        const entry = await prisma.waitlistEntry.create({
            data: {
                name: data.name,
                contact: data.email || data.phone || '',
                preferredContactMethod: (data.preferredContact as string || 'EMAIL').toUpperCase() as 'EMAIL' | 'PHONE' | 'WHATSAPP' | 'LINE',
                desiredDate: new Date(`${data.date}T${data.timeWindowStart || '21:00'}:00`),
                timeWindow: data.timeWindowStart || null,
                partySize: data.partySize,
                notes: data.specialRequests,
                status: 'ACTIVE',
                priority: (data.tableId ? 10 : 0) + (data.partySize > 4 ? 5 : 0) // Basic priority scoring
            }
        });
        return { success: true, waitlistId: entry.id };
    } catch (error) {
        console.error(error);
        return { success: false, error: "Failed to join waitlist. Please try again." };
    }
}
