import { CandidateSlot, DemandContext, DisplacementCostBreakdown, TableCandidate } from './types';

/**
 * Computes the cost of displacing future (potentially higher-value) demand by accepting a booking now.
 * 
 * E.g., Letting a standard 2-person party book a 6-person VIP table at 23:00 on a high-demand Friday
 * has a massive displacement cost, because you are very likely to get a 6-person VIP inquiry later.
 */
export function computeDisplacementCost(
    table: TableCandidate,
    proposedSlot: CandidateSlot,
    partySize: number,
    demand: DemandContext
): DisplacementCostBreakdown {
    let baseRisk = 0;

    // 1. Under-utilization of capacity
    // If a 2 person party takes a 6 person table, the 4 empty seats have an opportunity cost.
    const emptySeats = Math.max(0, table.maxCap - partySize);

    if (emptySeats > 0) {
        const lostRevenuePerSeat = table.isVip ? 15000 : 8000;
        baseRisk += emptySeats * lostRevenuePerSeat;
    }

    const nightPressureMultiplier = demand.scarcityScore;

    // 2. Prime time reservation penalty
    const startHour = proposedSlot.startAt.getHours(); // 0-23
    const isPrimeTime = (startHour >= 22 || startHour < 2); // 22:00 to 02:00

    let vipProtectionEffect = 0;
    if (isPrimeTime && table.isVip) {
        // Displacing a VIP table during prime time has a flat premium cost
        vipProtectionEffect = 20000;
    }

    // 3. Lead time factor
    // If we are booking this 20 days out, displacement cost is HIGHER because we have plenty of time
    // to find a perfect fit. If we are booking this 2 hours out, displacement cost is negligible.
    const daysOut = (proposedSlot.startAt.getTime() - new Date().getTime()) / (1000 * 3600 * 24);
    const futureDemandProtectionEffect = Math.max(0, Math.min(1, daysOut / 14)); // peaks at 14 days out

    const finalPenalty = (baseRisk * nightPressureMultiplier + vipProtectionEffect * nightPressureMultiplier) * futureDemandProtectionEffect;

    return {
        baseRisk,
        nightPressureMultiplier,
        vipProtectionEffect: vipProtectionEffect * nightPressureMultiplier, // Show effective protection
        futureDemandProtectionEffect,
        finalPenalty
    };
}
