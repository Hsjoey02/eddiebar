import { auth } from '@/auth';
import { NextResponse } from 'next/server';
import { promoteWaitlistEntry } from '@/lib/optimizer/waitlist';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
    const session = await auth();
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const { entryId } = body;

        if (!entryId) {
            return NextResponse.json({ error: 'Missing entryId' }, { status: 400 });
        }

        const booking = await promoteWaitlistEntry(entryId);

        return NextResponse.json({ success: true, booking });

    } catch (e: unknown) {
        console.error("Waitlist promotion error", e);
        return NextResponse.json({ error: e instanceof Error ? e.message : 'Unknown error' }, { status: 500 });
    }
}
