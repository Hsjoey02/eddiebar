import { prisma } from '@/lib/prisma';
import { Link } from '@/i18n/routing';
import { ArrowLeft } from 'lucide-react';
import { FaqEditorClient } from './FaqEditorClient';

export const dynamic = 'force-dynamic';

export default async function PagesCMS() {
    const rawFaqs = await prisma.faqItem.findMany({
        orderBy: { sortOrder: 'asc' }
    });

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-300 w-full">
            <div className="max-w-6xl mx-auto p-6 md:p-12 space-y-8">
                <div className="border-b border-zinc-800 pb-6 flex flex-col items-start gap-4">
                    <Link href="/admin" className="inline-flex items-center gap-2 text-primary hover:text-white transition-colors text-xs uppercase font-mono tracking-[0.2em] mb-4">
                        <ArrowLeft size={14} /> Back to Dashboard
                    </Link>
                    <div>
                        <h1 className="text-3xl font-serif text-white tracking-wide">Pages & Content</h1>
                        <p className="text-xs font-mono uppercase tracking-[0.2em] text-zinc-500 mt-2">Manage Frequently Asked Questions.</p>
                    </div>
                </div>

                <FaqEditorClient initialItems={rawFaqs} />
            </div>
        </div>
    );
}
