import { CandidateSlot, DemandContext, TableCandidate } from './types';

// Minimum duration considered "usable" for a booking gap
const MIN_USABLE_GAP_MINUTES = 60;

/**
 * Computes a penalty cost when placing a booking creates 'unusable' gaps of time.
 * If a booking leaves a 30-minute hole before the next booking, that 30 min is lost revenue.
 */
export function computeGapPenalty(
    table: TableCandidate,
    proposedSlot: CandidateSlot,
    existingBookings: CandidateSlot[],
    demand: DemandContext
): number {
    let penalty = 0;

    // Sort all slots by start time to find adjacent gaps
    const allSlots = [...existingBookings, proposedSlot].sort((a, b) => a.startAt.getTime() - b.startAt.getTime());
    const proposedIndex = allSlots.findIndex(s => s === proposedSlot);

    const prevSlot = proposedIndex > 0 ? allSlots[proposedIndex - 1] : null;
    const nextSlot = proposedIndex < allSlots.length - 1 ? allSlots[proposedIndex + 1] : null;

    // 1. Gap before proposed slot
    if (prevSlot) {
        const gapBeforeMinutes = Math.floor((proposedSlot.startAt.getTime() - prevSlot.endAt.getTime()) / 60000);
        if (gapBeforeMinutes > 0 && gapBeforeMinutes < MIN_USABLE_GAP_MINUTES) {
            penalty += penalizeUnusableGap(gapBeforeMinutes, table.isVip, demand);
        }
    } else {
        // Gap from start of service
        const serviceStart = getServiceWindowStart(proposedSlot.startAt);
        const gapBeforeMinutes = Math.floor((proposedSlot.startAt.getTime() - serviceStart.getTime()) / 60000);
        if (gapBeforeMinutes > 0 && gapBeforeMinutes < MIN_USABLE_GAP_MINUTES) {
            penalty += penalizeUnusableGap(gapBeforeMinutes, table.isVip, demand);
        }
    }

    // 2. Gap after proposed slot
    if (nextSlot) {
        const gapAfterMinutes = Math.floor((nextSlot.startAt.getTime() - proposedSlot.endAt.getTime()) / 60000);
        if (gapAfterMinutes > 0 && gapAfterMinutes < MIN_USABLE_GAP_MINUTES) {
            penalty += penalizeUnusableGap(gapAfterMinutes, table.isVip, demand);
        }
    } else {
        // Gap until end of service
        const serviceEnd = getServiceWindowEnd(proposedSlot.startAt);
        const gapAfterMinutes = Math.floor((serviceEnd.getTime() - proposedSlot.endAt.getTime()) / 60000);
        if (gapAfterMinutes > 0 && gapAfterMinutes < MIN_USABLE_GAP_MINUTES) {
            penalty += penalizeUnusableGap(gapAfterMinutes, table.isVip, demand);
        }
    }

    return penalty;
}

function penalizeUnusableGap(gapMinutes: number, isVip: boolean, demand: DemandContext): number {
    // A completely lost gap of X minutes should cost a fraction of the table's baseline value.
    // We assume a base value of 10,000 JPY per 60 mins for standard, 30,000 for VIP.
    const baseValuePerHour = isVip ? 30000 : 10000;

    // The cost of the gap is the lost value * the demand multiplier for that night
    const cost = (gapMinutes / 60) * baseValuePerHour * demand.demandMultiplier;

    // If the gap is completely unusable (e.g. 15 minutes), the penalty is the full cost.
    // If it's borderline (e.g. 50 minutes), maybe someone drops in for a quick drink, penalty is reduced.
    const unusableFactor = Math.max(0, (MIN_USABLE_GAP_MINUTES - gapMinutes) / MIN_USABLE_GAP_MINUTES);

    return cost * unusableFactor;
}

function getServiceWindowStart(date: Date): Date {
    const start = new Date(date);
    // If the hour is after midnight but before service end, it belongs to the *previous* day's service window
    if (start.getHours() < 12) {
        start.setDate(start.getDate() - 1);
    }
    start.setHours(20, 0, 0, 0); // 20:00
    return start;
}

function getServiceWindowEnd(date: Date): Date {
    const end = new Date(date);
    if (end.getHours() > 12) {
        end.setDate(end.getDate() + 1);
    }
    end.setHours(5, 0, 0, 0); // 05:00
    return end;
}
