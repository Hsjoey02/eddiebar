import { prisma } from '../prisma';
import { BookingRequest, DemandContext, WaitlistRecommendation } from './types';

const WAITLIST_VIP_BOOST = 100;
const WAITLIST_REPEAT_GUEST_BOOST = 50;
const WAITLIST_MAX_DAYS_OUT = 30;

/**
 * Ranks and scores whether a request should be offered waitlist promotion.
 */
export function computeWaitlistOptions(
    request: BookingRequest,
    demand: DemandContext
): WaitlistRecommendation {

    const now = new Date();
    const daysOut = (request.date.getTime() - now.getTime()) / (1000 * 3600 * 24);

    if (daysOut < 0 || daysOut > WAITLIST_MAX_DAYS_OUT) {
        return {
            canWaitlist: false,
            priorityScore: 0,
            explanation: `Waitlist is only available for dates up to ${WAITLIST_MAX_DAYS_OUT} days in advance.`,
            rankingDetails: { baseScore: 0, vipBoost: 0, repeatGuestBoost: 0, demandMultiplierPenalty: 0 }
        };
    }

    // Priority base score
    const baseScore = 0;
    const vipBoost = 0; // Removed tableId boost as VIP tables no longer exist in this capacity
    const repeatGuestBoost = request.isRepeatGuest ? WAITLIST_REPEAT_GUEST_BOOST : 0;
    let demandMultiplierPenalty = 0;

    let priorityScore = baseScore + vipBoost + repeatGuestBoost;

    // If demand multiplier is very high, waitlists are extremely likely to fill -> high priority needed to guarantee
    if (demand.demandMultiplier > 1.5 && priorityScore < 50) {
        demandMultiplierPenalty = 20; // Example penalty
        priorityScore -= demandMultiplierPenalty;
        return {
            canWaitlist: true,
            priorityScore,
            explanation: "Given high demand, waitlist entry is recorded but requires cancellations to clear.",
            rankingDetails: { baseScore, vipBoost, repeatGuestBoost, demandMultiplierPenalty }
        };
    }

    return {
        canWaitlist: true,
        priorityScore,
        explanation: "Waitlist entry added. You will be notified automatically if inventory clears.",
        rankingDetails: { baseScore, vipBoost, repeatGuestBoost, demandMultiplierPenalty }
    };
}

/**
 * Manually promotes a waitlist entry to a pending booking.
 */
export async function promoteWaitlistEntry(entryId: string) {
    const entry = await prisma.waitlistEntry.findUnique({ where: { id: entryId } });
    if (!entry) throw new Error("Waitlist entry not found");
    if (entry.status !== 'ACTIVE') throw new Error("Entry is not active");

    // Determine start/end time. Since waitlist might just have a date, we use 21:00 as default if we can't parse timeWindow.
    let startHour = 21;
    let startMinute = 0;
    if (entry.timeWindow) {
        const timePart = entry.timeWindow.split('-')[0];
        if (timePart && timePart.includes(':')) {
            startHour = parseInt(timePart.split(':')[0]);
            startMinute = parseInt(timePart.split(':')[1]);
        }
    }

    const startAt = new Date(entry.desiredDate);
    startAt.setHours(startHour, startMinute, 0, 0);

    const endAt = new Date(startAt.getTime() + 2 * 3600000); // Default 2 hours

    const booking = await prisma.booking.create({
        data: {
            referenceCode: `EBB-WL-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
            name: entry.name,
            email: entry.preferredContactMethod === 'EMAIL' ? entry.contact : `${entry.contact}@placeholder.local`,
            phone: entry.preferredContactMethod === 'PHONE' ? entry.contact : "",
            partySize: entry.partySize,
            startAt,
            endAt,
            status: 'PENDING',
            // @ts-ignore - Prisma type caching issue in IDE
            seatingPreference: 'ANY', // Default to ANY since table selection was removed
            source: 'WAITLIST_PROMOTION'
        }
    });

    await prisma.waitlistEntry.update({
        where: { id: entryId },
        data: { status: 'PROMOTED' }
    });

    return booking;
}
