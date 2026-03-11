import { CandidateScoreResult } from './types';

/**
 * Generates an elegant, human-readable explanation of why a specific table/slot was chosen.
 * Used for both the guest-facing UI (concierge style) and the Admin breakdown.
 */
export function explainBookingScore(result: CandidateScoreResult, isGuestFacing: boolean): string {

    // For the Admin View: Strict numerical breakdown of why it was chosen
    if (!isGuestFacing) {
        return `
Admin Optimizer Output:
- Table: ${result.table.name} (VIP: ${result.table.isVip})
- Total Score: ${Math.round(result.totalScore)}
- Revenue Driver: Exp Spend ¥${Math.round(result.expectedSpend)} * ShowUp ${(result.showUpProbability * 100).toFixed(1)}%
- Modifiers: Upsell Lift +${(result.upsellLift * 100).toFixed(1)}%
- Penalties: Gap -¥${Math.round(result.gapPenalty)} | Displacement -¥${Math.round(result.displacementCost.finalPenalty || 0)} | Friction -¥${Math.round(result.frictionCost)}
        `.trim();
    }

    // For the Guest View: Elegant concierge language justifying the recommendation parameters
    // We do not show them the negative internal routing logic, only the positive framing.
    let explanation = `We highly recommend securing the ${result.table.name} for your party of ${result.table.maxCap}. `;

    if (result.table.isVip) {
        explanation += "This premium space offers elevated privacy and dedicated service. ";
    } else {
        explanation += "This seating provides excellent proximity to the atmosphere of the room. ";
    }

    if (result.expectedSpend > result.table.minSpendWeekday) {
        // High demand/scarcity implying a minimum spend
        explanation += `Based on typical evenings, a minimum contribution of ¥${result.expectedSpend.toLocaleString()} is expected to reserve this capacity. `;
    }

    return explanation.trim();
}
