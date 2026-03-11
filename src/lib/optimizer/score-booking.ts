import { BookingRequest, CandidateSlot, DemandContext, DisplacementCostBreakdown, PolicyContext, ScoreBreakdown, TableCandidate } from './types';

/**
 * Deterministically computes the expected contribution score of a given table/slot candidate.
 * 
 * Formula:
 * ExpectedContribution = (ExpectedSpend * ShowUpProbability * (1 + UpsellLift)) 
 *                      - (GapPenalty + DisplacementCost + FrictionCost)
 */
export function scoreBookingCandidate(
    request: BookingRequest,
    table: TableCandidate,
    slot: CandidateSlot,
    demand: DemandContext,
    policy: PolicyContext,
    gapPenaltyValue: number,
    displacementCostValue: DisplacementCostBreakdown,
    frictionCostValue: number
): ScoreBreakdown {

    // 1. Estimate Expected Spend
    const expectedSpend = estimateExpectedSpend(request, table, demand);

    // 2. Estimate Show-Up Probability (0.0 to 1.0)
    const showUpProbability = estimateShowUpProbability(request, demand, table);

    // 3. Estimate Upsell Lift (0.0 to 1.0)
    const upsellLift = estimateUpsellLift(request, table, demand);

    // Calculate Base Contribution
    const baseContribution = expectedSpend * showUpProbability * (1 + upsellLift);

    // Apply Penalties
    const totalScore = baseContribution - gapPenaltyValue - displacementCostValue.finalPenalty - frictionCostValue;

    return {
        expectedSpend,
        showUpProbability,
        upsellLift,
        gapPenalty: gapPenaltyValue,
        displacementCost: displacementCostValue,
        frictionCost: frictionCostValue,
        totalScore
    };
}

function estimateExpectedSpend(request: BookingRequest, table: TableCandidate, demand: DemandContext): number {
    // Base assumption: 10,000 JPY per person for standard, 15,000 JPY for VIP
    const perPersonBase = table.isVip ? 15000 : 10000;

    // High demand nights inflate expected spend per person
    const spend = (perPersonBase * request.partySize) * demand.demandMultiplier;

    // Apply table minimums if they exceed the calculated spend
    const tableMin = demand.dayType === 'weekday' ? table.minSpendWeekday : table.minSpendWeekend;

    // If it's an event night, min spend is multiplied
    const effectiveTableMin = demand.isEventNight ? tableMin * 1.5 : tableMin;

    return Math.max(spend, effectiveTableMin);
}

function estimateShowUpProbability(request: BookingRequest, demand: DemandContext, table: TableCandidate): number {
    let prob = 0.85; // Base probability

    if (request.isRepeatGuest) {
        prob += 0.10;
    }

    if (table.isVip) {
        prob += 0.05; // VIPs tend to show up more reliably when invested
    }

    // Adjust downward based on the night's calculated risk score
    prob -= (demand.noShowRiskScore * 0.2); // max 20% penalty

    // Time-to-booking penalty: if booking very far out, chance of no-show rises slightly
    const daysOut = (request.date.getTime() - new Date().getTime()) / (1000 * 3600 * 24);
    if (daysOut > 14) prob -= 0.05;

    return Math.max(0.1, Math.min(1.0, prob)); // Clamp to 0.1 - 1.0
}

function estimateUpsellLift(request: BookingRequest, table: TableCandidate, demand: DemandContext): number {
    let lift = 0.0;

    if (request.celebrationType && request.celebrationType.length > 0) {
        lift += 0.15; // Celebrations have higher upsell affinity
    }

    if (table.isVip) {
        lift += 0.10; // VIP tables buy more bottles
    }

    if (demand.isEventNight) {
        lift += 0.05; // Event nights drive spending excitement
    }

    return lift;
}
