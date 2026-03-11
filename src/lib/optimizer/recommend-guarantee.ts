import { DemandContext, GuaranteeRecommendation, PolicyContext, TableCandidate } from './types';

/**
 * Recommends the appropriate guarantee requirement (None, Card Hold, Deposit)
 * based on the night's demand, table class, and booking policies.
 */
export function recommendGuarantee(
    table: TableCandidate,
    demand: DemandContext,
    policy: PolicyContext
): GuaranteeRecommendation {

    // 1. Hard Policy Overrides
    if (policy.requiresDeposit) {
        return {
            type: 'DEPOSIT',
            amountJpy: policy.depositAmountJpy > 0 ? policy.depositAmountJpy : (table.isVip ? table.depositAmount : 5000),
            reasoning: "A strict deposit policy is currently active for this window."
        };
    }

    // 2. VIP Tables
    if (table.isVip) {
        if (demand.isEventNight || demand.dayType === 'weekend') {
            return {
                type: 'DEPOSIT',
                amountJpy: table.depositAmount > 0 ? table.depositAmount : 30000,
                reasoning: "Premium tables on high-demand nights require a full deposit to secure."
            };
        } else {
            return {
                type: 'CARD_HOLD',
                amountJpy: 10000,
                reasoning: "VIP table reservations require a card authorization hold."
            };
        }
    }

    // 3. Standard Tables + Night Pressure
    // If the no-show risk is historically high, or it's an event night, enforce a hold on standard tables.
    if (demand.isEventNight || demand.noShowRiskScore > 0.6) {
        const holdAmount = policy.requiresCardHold && policy.holdAmountJpy > 0 ? policy.holdAmountJpy : 5000;
        return {
            type: 'CARD_HOLD',
            amountJpy: holdAmount,
            reasoning: "Due to high demand and limited capacity, a card hold is required to secure your reservation."
        };
    }

    // 4. Low/Standard Demand
    return {
        type: 'NONE',
        amountJpy: 0,
        reasoning: "No guarantee required for this booking window."
    };
}
