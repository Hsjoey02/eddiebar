import { prisma } from '@/lib/prisma';
import { Link } from '@/i18n/routing';
import { ArrowLeft } from 'lucide-react';
import { SettingsForm } from './SettingsForm';
import { OperatingHoursForm } from './OperatingHoursForm';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
    const settings = await prisma.businessSettings.findFirst({
        include: { karaokeSettings: true }
    });
    const homepageSettings = await prisma.homepageSettings.findFirst();
    const serviceWindows = await prisma.serviceWindow.findMany({
        orderBy: { dayOfWeek: 'asc' }
    });

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-300 w-full">
            <div className="max-w-4xl mx-auto p-6 md:p-12 space-y-8">
                <div className="border-b border-zinc-800 pb-6">
                    <Link href="/admin" className="inline-flex items-center gap-2 text-primary hover:text-white transition-colors text-xs uppercase font-mono tracking-[0.2em] mb-8">
                        <ArrowLeft size={14} /> Back to Dashboard
                    </Link>
                    <h1 className="text-3xl font-serif text-white">Site Settings</h1>
                    <p className="text-zinc-400 mt-2 text-sm">Manage the contact information, policies, and text appearing across the site.</p>
                </div>

                <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6 md:p-8 space-y-12">
                    <OperatingHoursForm initialData={serviceWindows} />
                    <SettingsForm initialData={settings} homeData={homepageSettings} />
                </div>
            </div>
        </div>
    );
}
