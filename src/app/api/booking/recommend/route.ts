import { NextRequest, NextResponse } from "next/server";
import { optimizeBooking } from "@/lib/optimizer/booking-optimizer";
import { BookingRequest, CandidateSlot, DemandContext, PolicyContext, TableCandidate } from "@/lib/optimizer/types";

// In a real app, these come from the Prisma database query.
// For this endpoint, we mock the database fetch layer to prove the algorithm works deterministically.
const MOCK_TABLES: TableCandidate[] = [
    { id: 't1', name: 'Bar Standing', isVip: false, minCap: 1, maxCap: 2, minSpendWeekday: 0, minSpendWeekend: 0, depositAmount: 0, priority: 5 },
    { id: 't2', name: 'Standard Booth', isVip: false, minCap: 2, maxCap: 4, minSpendWeekday: 20000, minSpendWeekend: 30000, depositAmount: 0, priority: 3 },
    { id: 'v1', name: 'Crystal VIP Table', isVip: true, minCap: 4, maxCap: 8, minSpendWeekday: 80000, minSpendWeekend: 150000, depositAmount: 50000, priority: 1 },
];

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();

        // Example Payload Expected:
        // { 
        //   date: "2026-04-10", timeWindowStart: "22:00", durationMinutes: 120, 
        //   partySize: 4, bookingType: "STANDARD", celebrationType: "birthday" 
        // }

        const request: BookingRequest = {
            date: new Date(body.date),
            timeWindowStart: body.timeWindowStart,
            durationMinutes: body.durationMinutes || 120,
            partySize: body.partySize,
            celebrationType: body.celebrationType,
            isRepeatGuest: body.isRepeatGuest || false
        };

        // Simulated Context fetch from DB (Demand + Policy)
        const dayOfWeek = request.date.getDay();
        const isWeekend = dayOfWeek === 5 || dayOfWeek === 6; // Friday / Saturday

        const demand: DemandContext = {
            dayType: isWeekend ? 'weekend' : 'weekday',
            demandMultiplier: body.demandMultiplierOverride || (isWeekend ? 1.5 : 0.8),
            noShowRiskScore: isWeekend ? 0.3 : 0.1,
            scarcityScore: isWeekend ? 0.8 : 0.2,
            isEventNight: body.isEventNight || false
        };

        const policy: PolicyContext = {
            minLeadMinutes: 60,
            requiresCardHold: isWeekend, // Require hold on weekends
            holdAmountJpy: 10000,
            requiresDeposit: false,
            depositAmountJpy: 0
        };

        // Construct a single candidate slot representing their requested time exactly
        const start = new Date(request.date);
        const [hours, mins] = request.timeWindowStart.split(':').map(Number);
        if (hours < 12) start.setDate(start.getDate() + 1); // e.g., 01:00 is next day functionally
        start.setHours(hours, mins, 0, 0);

        const end = new Date(start);
        end.setMinutes(end.getMinutes() + request.durationMinutes);

        const requestedSlot: CandidateSlot = { startAt: start, endAt: end };
        const candidateSlots = [requestedSlot]; // The optimizer can take multiple alternatives

        // Calculate recommendations
        const result = await optimizeBooking(
            request,
            MOCK_TABLES,
            candidateSlots,
            [], // Mock empty existing bookings
            demand,
            policy
        );

        return NextResponse.json(result);

    } catch (error) {
        console.error("Booking Recommend Error:", error);
        return NextResponse.json({ error: "Failed to generate recommendations" }, { status: 500 });
    }
}
