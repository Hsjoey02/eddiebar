import { auth } from '@/auth';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { optimizeBooking } from '@/lib/optimizer/booking-optimizer';
import { BookingRequest, DemandContext, PolicyContext, TableCandidate, CandidateSlot } from '@/lib/optimizer/types';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
    const session = await auth();
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const { request, demandOverride, policyOverride, mockBookings } = body;

        // 1. Load real tables from DB (OBSOLETE - VIP Tables Removed)
        const availableTables: TableCandidate[] = [];

        // 2. Generate Candidate Slots based on request time window and duration
        const requestDate = new Date(request.date);

        let reqHour = 21;
        let reqMinute = 0;
        if (request.timeWindowStart && request.timeWindowStart.includes(':')) {
            reqHour = parseInt(request.timeWindowStart.split(':')[0]);
            reqMinute = parseInt(request.timeWindowStart.split(':')[1]);
        }

        const startAt = new Date(requestDate);
        startAt.setHours(reqHour, reqMinute, 0, 0);

        const endAt = new Date(startAt.getTime() + (request.durationMinutes || 120) * 60000);

        const candidateSlots: CandidateSlot[] = [
            { startAt, endAt }
        ];

        // Add a slot 30 mins before, 30 mins after to give exact matches and nearby matches
        const startAtEarly = new Date(startAt.getTime() - 30 * 60000);
        const endAtEarly = new Date(startAtEarly.getTime() + (request.durationMinutes || 120) * 60000);
        candidateSlots.push({ startAt: startAtEarly, endAt: endAtEarly });

        const startAtLate = new Date(startAt.getTime() + 30 * 60000);
        const endAtLate = new Date(startAtLate.getTime() + (request.durationMinutes || 120) * 60000);
        candidateSlots.push({ startAt: startAtLate, endAt: endAtLate });

        // 3. Existing Bookings Context
        // For pure simulation, we assume no bookings unless UI passes mockBookings
        const existingBookingsContext: CandidateSlot[] = mockBookings ? mockBookings.map((b: { startAt: string | Date; endAt: string | Date }) => ({
            startAt: new Date(b.startAt),
            endAt: new Date(b.endAt)
        })) : [];

        // 4. Set Default Demand & Policy if not fully provided
        const defaultDayType = requestDate.getDay() === 5 || requestDate.getDay() === 6 ? 'weekend' : 'weekday';
        const demand: DemandContext = {
            dayType: defaultDayType,
            demandMultiplier: 1.0,
            noShowRiskScore: 0.1,
            scarcityScore: 0.5,
            isEventNight: false,
            ...demandOverride
        };

        const policy: PolicyContext = {
            minLeadMinutes: 0,
            requiresCardHold: false,
            holdAmountJpy: 0,
            requiresDeposit: false,
            depositAmountJpy: 0,
            ...policyOverride
        };

        const typedRequest: BookingRequest = {
            ...request,
            date: requestDate
        };

        // 5. Run Optimizer
        const result = await optimizeBooking(
            typedRequest,
            availableTables,
            candidateSlots,
            existingBookingsContext,
            demand,
            policy
        );

        return NextResponse.json(result);

    } catch (e: unknown) {
        console.error("Simulation error", e);
        return NextResponse.json({ error: e instanceof Error ? e.message : 'Unknown Error' }, { status: 500 });
    }
}
