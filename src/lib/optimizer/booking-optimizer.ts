import { computeDisplacementCost } from './compute-displacement-cost';
import { computeGapPenalty } from './compute-gap-penalty';
import { explainBookingScore } from './explain-booking-score';
import { recommendGuarantee } from './recommend-guarantee';

import { scoreBookingCandidate } from './score-booking';
import {
    BookingRequest,
    CandidateScoreResult,
    CandidateSlot,
    DemandContext,
    OptimizerRecommendation,
    PolicyContext,
    TableCandidate,
    WaitlistRecommendation
} from './types';
import { computeWaitlistOptions } from './waitlist';

export interface OptimizerResponse {
    recommendations: OptimizerRecommendation[];
    rejectedCandidates: CandidateScoreResult[];
    waitlistFallback: WaitlistRecommendation | null;
}

/**
 * Main orchestrator for generating intelligent booking recommendations.
 */
export async function optimizeBooking(
    request: BookingRequest,
    availableTables: TableCandidate[],
    candidateSlots: CandidateSlot[],
    existingBookingsContext: CandidateSlot[], // All bookings for requested tables today
    demand: DemandContext,
    policy: PolicyContext
): Promise<OptimizerResponse> {

    const validCandidates: CandidateScoreResult[] = [];
    const rejectedCandidates: CandidateScoreResult[] = [];

    // 1. Evaluate every slot against every available table
    for (const table of availableTables) {
        // Hard constraint: Does party fit the table?
        if (request.partySize > table.maxCap || request.partySize < table.minCap) continue;

        // Hard constraint: Specific table requested
        if (request.requestedTableId && request.requestedTableId !== table.id) continue;

        for (const slot of candidateSlots) {

            // Generate penalties
            const gapPenalty = computeGapPenalty(table, slot, existingBookingsContext, demand);
            const displacementCost = computeDisplacementCost(table, slot, request.partySize, demand);

            // Friction penalty represents the UX risk of enforcing deposits for a user.
            let frictionCost = 0;
            if (policy.requiresCardHold && demand.demandMultiplier < 1.0) {
                // If demand is low, charging a deposit is risky/high friction.
                frictionCost = 5000;
            }

            // Score candidate
            const scoreBreakdown = scoreBookingCandidate(
                request,
                table,
                slot,
                demand,
                policy,
                gapPenalty,
                displacementCost,
                frictionCost
            );

            // We only keep candidates with positive expected contribution
            if (scoreBreakdown.totalScore > 0) {
                validCandidates.push({ table, slot, ...scoreBreakdown });
            } else {
                rejectedCandidates.push({ table, slot, ...scoreBreakdown });
            }
        }
    }

    // 2. Rank candidates primarily by total expected contribution
    validCandidates.sort((a, b) => b.totalScore - a.totalScore);

    // 3. Take the top 3 recommendations
    const topCandidates = validCandidates.slice(0, 3);

    // Add remaining positive candidates to rejected array
    rejectedCandidates.push(...validCandidates.slice(3));
    // Sort rejected candidates for better admin visibility
    rejectedCandidates.sort((a, b) => b.totalScore - a.totalScore);

    // 4. Map them to final user-facing/admin-facing objects
    const recommendations: OptimizerRecommendation[] = topCandidates.map(candidate => {
        const guarantee = recommendGuarantee(candidate.table, demand, policy);
        const minSpendRec = {
            amountJpy: Math.round(candidate.expectedSpend),
            reasoning: candidate.table.isVip ? "Dynamic minimum spend based on VIP Table class and high-demand." : "Standard table minimum."
        };

        return {
            tableId: candidate.table.id,
            tableName: candidate.table.name,
            startAt: candidate.slot.startAt,
            endAt: candidate.slot.endAt,
            scoreBreakdown: {
                expectedSpend: candidate.expectedSpend,
                showUpProbability: candidate.showUpProbability,
                upsellLift: candidate.upsellLift,
                gapPenalty: candidate.gapPenalty,
                displacementCost: candidate.displacementCost,
                frictionCost: candidate.frictionCost,
                totalScore: candidate.totalScore
            },
            guarantee,
            minSpend: minSpendRec,
            explanation: explainBookingScore(candidate, true)
        };
    });

    let waitlistFallback = null;
    if (recommendations.length === 0) {
        waitlistFallback = computeWaitlistOptions(request, demand);
    }

    return { recommendations, rejectedCandidates, waitlistFallback };
}
