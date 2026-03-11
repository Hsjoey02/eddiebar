import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { Link } from '@/i18n/routing';
import { LogOut } from 'lucide-react';
import { AdminControlCenter } from './AdminControlCenter';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
    const session = await auth();
    if (!session) redirect('/admin/login');

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const bookings = await prisma.booking.findMany({
        where: {
            startAt: { gte: todayStart }
        },
        orderBy: { startAt: 'asc' },
        include: {
            scoreLog: true,
            upsells: { include: { offer: true } }
        }
    });

    const waitlist = await prisma.waitlistEntry.findMany({
        where: { status: 'ACTIVE' },
        orderBy: [{ priority: 'desc' }, { createdAt: 'asc' }]
    });

    return (
        <div className="min-h-screen bg-background text-zinc-300 w-full z-50 absolute top-0 left-0">
            {/* Sticky Admin Header */}
            <div className="bg-zinc-950 border-b border-white/5 sticky top-0 z-40 px-6 py-3 flex justify-between items-center bg-background/95 backdrop-blur">
                <div className="flex items-center gap-8">
                    <h1 className="text-xl font-serif text-white flex items-center gap-3">
                        EDDIE BAR <span className="text-primary text-xs font-mono tracking-[0.3em] uppercase mt-1">Optimizer</span>
                    </h1>
                    <nav className="hidden md:flex items-center gap-6 text-xs uppercase font-mono tracking-[0.2em] text-zinc-500">
                        <Link href="/admin/cms/home" className="hover:text-primary transition-colors">Home</Link>
                        <Link href="/admin/cms/menu" className="hover:text-primary transition-colors">Menu</Link>
                        <Link href="/admin/cms/addons" className="hover:text-primary transition-colors">Add-ons</Link>
                        <Link href="/admin/cms/pages" className="hover:text-primary transition-colors">Pages</Link>
                        <Link href="/admin/settings" className="hover:text-primary transition-colors">Settings</Link>
                    </nav>
                </div>
                <form action="/api/auth/signout" method="POST">
                    <button className="flex items-center gap-2 text-xs uppercase font-mono tracking-[0.2em] text-zinc-500 hover:text-white transition-colors">
                        <LogOut size={14} /> Sign Out
                    </button>
                </form>
            </div>

            <div className="max-w-[1600px] mx-auto p-6 space-y-6">
                <AdminControlCenter
                    initialBookings={bookings.map((b: any) => ({
                        ...b,
                        scoreLog: b.scoreLog ? {
                            totalScore: b.scoreLog.totalScore,
                            displacementCost: b.scoreLog.displacementCost
                        } : undefined,
                        upsells: b.upsells.map((u: any) => ({ qty: u.qty, offer: { name: u.offer.name, type: u.offer.type, priceJpy: u.offer.priceJpy } }))
                    }))}
                    initialWaitlist={waitlist.map((w: any) => ({
                        ...w,
                        timeWindow: w.timeWindow ?? undefined
                    }))}
                    tables={[]}
                />
            </div>
        </div>
    );
}
