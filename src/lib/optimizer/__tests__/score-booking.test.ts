import { describe, it, expect } from 'vitest';
import { scoreBookingCandidate } from '../score-booking';
import { BookingRequest, CandidateSlot, DemandContext, PolicyContext, TableCandidate } from '../types';

describe('scoreBookingCandidate', () => {
    const defaultDemand: DemandContext = {
        dayType: 'weekday',
        demandMultiplier: 1.0,
        noShowRiskScore: 0.1,
        scarcityScore: 0.2,
        isEventNight: false
    };

    const defaultPolicy: PolicyContext = {
        minLeadMinutes: 0,
        requiresCardHold: false,
        holdAmountJpy: 0,
        requiresDeposit: false,
        depositAmountJpy: 0
    };

    const defaultSlot: CandidateSlot = {
        startAt: new Date(),
        endAt: new Date()
    };

    it('calculates proper base contribution for standard table on low demand', () => {
        const request: BookingRequest = {
            date: new Date(),
            timeWindowStart: '21:00',
            durationMinutes: 120,
            partySize: 2,
            isRepeatGuest: false
        };

        const table: TableCandidate = {
            id: 't1',
            name: 'Standard 1',
            isVip: false,
            minCap: 1,
            maxCap: 4,
            minSpendWeekday: 0,
            minSpendWeekend: 0,
            depositAmount: 0,
            priority: 0
        };

        const result = scoreBookingCandidate(
            request,
            table,
            defaultSlot,
            defaultDemand,
            defaultPolicy,
            0, // gapPenalty
            { baseRisk: 0, nightPressureMultiplier: 0, vipProtectionEffect: 0, futureDemandProtectionEffect: 0, finalPenalty: 0 }, // displacementCost
            0  // frictionCost
        );

        // Exp Spend = 2 * 10,000 = 20,000
        // Show Up Prob: 0.85 base - (0.1 risk * 0.2) = 0.83
        // Upsell Lift = 0.0

        expect(result.expectedSpend).toBe(20000);
        expect(result.showUpProbability).toBeCloseTo(0.83, 2);
        expect(result.upsellLift).toBe(0.0);

        const expectedBaseScore = 20000 * 0.83 * 1.0;
        expect(result.totalScore).toBeCloseTo(expectedBaseScore, 0);
    });

    it('boosts upsell lift for VIP tables and celebrations', () => {
        const request: BookingRequest = {
            date: new Date(),
            timeWindowStart: '21:00',
            durationMinutes: 120,
            partySize: 4,
            celebrationType: 'birthday',
            isRepeatGuest: true
        };

        const table: TableCandidate = {
            id: 'v1',
            name: 'VIP 1',
            isVip: true,
            minCap: 2,
            maxCap: 6,
            minSpendWeekday: 50000,
            minSpendWeekend: 100000,
            depositAmount: 30000,
            priority: 0
        };

        const result = scoreBookingCandidate(
            request,
            table,
            defaultSlot,
            defaultDemand,
            defaultPolicy,
            0,
            { baseRisk: 0, nightPressureMultiplier: 0, vipProtectionEffect: 0, futureDemandProtectionEffect: 0, finalPenalty: 0 },
            0
        );

        // Exp Spend = max(4 * 15,000 = 60,000, 50,000) = 60,000
        // VIP lift (0.10) + Celebration lift (0.15) = 0.25
        expect(result.expectedSpend).toBe(60000);
        expect(result.upsellLift).toBeCloseTo(0.25, 2);
    });
});
