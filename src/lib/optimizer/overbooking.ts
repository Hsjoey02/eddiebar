import { DemandContext } from './types';

/**
 * Calculates the operational risk boundary for overbooking a specific night/time.
 * Returns the maximum number of overbooked covers allowed.
 */
export function calculateOverbookingLimit(
    totalCapacity: number,
    demand: DemandContext
): number {
    // If no-show risk is low, we do not overbook.
    if (demand.noShowRiskScore < 0.3) return 0;

    // Base allowable overbook factor is 5% natively, up to 15% if no-show risk is aggressively high.
    const riskFactor = Math.min(0.15, demand.noShowRiskScore * 0.2);

    // Convert to strict integer covers
    const allowedCovers = Math.floor(totalCapacity * riskFactor);

    // Never overbook on true VIP tables; only standard standing/bar areas.
    // (This logic would be narrowed down by zone/table class in higher level services).

    return allowedCovers;
}
