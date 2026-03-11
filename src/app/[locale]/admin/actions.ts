'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { BookingStatus } from '@prisma/client';

export async function updateBookingStatus(bookingId: string, statusStr: string) {
    try {
        const status = statusStr as BookingStatus;
        await prisma.booking.update({
            where: { id: bookingId },
            data: { status }
        });

        revalidatePath('/[locale]/admin', 'page');
        return { success: true };
    } catch (e: any) {
        console.error(e);
        return { success: false, error: e.message };
    }
}

export async function updateBookingDetails(bookingId: string, data: { status?: string, partySize?: number, notesInternal?: string, tableId?: string | null }) {
    try {
        const updateData: any = {};
        if (data.status) updateData.status = data.status;
        if (data.partySize !== undefined) updateData.partySize = data.partySize;
        if (data.notesInternal !== undefined) updateData.notesInternal = data.notesInternal;
        if (data.tableId !== undefined) updateData.tableId = data.tableId;

        await prisma.booking.update({
            where: { id: bookingId },
            data: updateData
        });

        revalidatePath('/[locale]/admin', 'page');
        return { success: true };
    } catch (e: any) {
        console.error(e);
        return { success: false, error: e.message };
    }
}
