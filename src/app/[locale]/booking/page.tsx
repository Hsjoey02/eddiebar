import { prisma } from '@/lib/prisma';
import BookingFlow from '@/components/booking/BookingFlow';

export const dynamic = 'force-dynamic';

export default async function BookingPage() {
    const addons = await prisma.upsellOffer.findMany({
        where: { isActive: true, isPublic: true },
        orderBy: { sortOrder: 'asc' }
    });
    
    const serviceWindows = await prisma.serviceWindow.findMany({
        orderBy: { dayOfWeek: 'asc' }
    });

    return <BookingFlow addons={addons} serviceWindows={serviceWindows} />;
}
