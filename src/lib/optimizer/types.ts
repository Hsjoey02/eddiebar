export interface BookingRequest {
    date: Date;
    timeWindowStart: string; // HH:mm format, e.g. "21:00"
    durationMinutes: number;
    partySize: number;
    requestedTableId?: string; // If they specifically requested a VIP table
    celebrationType?: string;
    isRepeatGuest?: boolean; // In a real app, resolved from a CRM lookup
}

export interface CandidateSlot {
    startAt: Date;
    endAt: Date;
}

export interface TableCandidate {
    id: string;
    name: string;
    isVip: boolean;
    minCap: number;
    maxCap: number;
    minSpendWeekday: number;
    minSpendWeekend: number;
    depositAmount: number;
    priority: number;
}

export interface DemandContext {
    dayType: 'weekday' | 'weekend' | 'event';
    demandMultiplier: number;
    noShowRiskScore: number; // 0.0 to 1.0 (where 1.0 is highest risk)
    scarcityScore: number;
    isEventNight: boolean;
}

export interface PolicyContext {
    minLeadMinutes: number;
    requiresCardHold: boolean;
    holdAmountJpy: number;
    requiresDeposit: boolean;
    depositAmountJpy: number;
}

export interface DisplacementCostBreakdown {
    baseRisk: number;
    nightPressureMultiplier: number;
    vipProtectionEffect: number;
    futureDemandProtectionEffect: number;
    finalPenalty: number;
}

export interface ScoreBreakdown {
    expectedSpend: number;
    showUpProbability: number;
    upsellLift: number;
    gapPenalty: number;
    displacementCost: DisplacementCostBreakdown;
    frictionCost: number;
    totalScore: number;
}

export interface CandidateScoreResult extends ScoreBreakdown {
    table: TableCandidate;
    slot: CandidateSlot;
}

export interface GuaranteeRecommendation {
    type: 'NONE' | 'CARD_HOLD' | 'DEPOSIT';
    amountJpy: number;
    reasoning: string;
}

export interface MinSpendRecommendation {
    amountJpy: number;
    reasoning: string;
}

export interface OptimizerRecommendation {
    tableId: string;
    tableName: string;
    startAt: Date;
    endAt: Date;
    scoreBreakdown: ScoreBreakdown;
    guarantee: GuaranteeRecommendation;
    minSpend: MinSpendRecommendation;
    explanation: string;
}

export interface WaitlistExplanationPayload {
    baseScore: number;
    vipBoost: number;
    repeatGuestBoost: number;
    demandMultiplierPenalty: number;
}

export interface WaitlistRecommendation {
    canWaitlist: boolean;
    priorityScore: number;
    explanation: string;
    rankingDetails: WaitlistExplanationPayload;
}
