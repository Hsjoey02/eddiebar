import { prisma } from '@/lib/prisma';
import { Link } from '@/i18n/routing';

export const dynamic = 'force-dynamic';

export default async function FaqPage() {
    const dbFaqs = await prisma.faqItem.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' }
    });

    const isDbEmpty = dbFaqs.length === 0;

    return (
        <div className="bg-background min-h-screen pt-40 pb-32 px-6 w-full relative">
            {/* Cinematic Gradient */}
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[150px] pointer-events-none" />

            <div className="max-w-[800px] mx-auto space-y-24 relative z-10">
                <div className="text-center space-y-10">
                    <span className="text-primary font-mono text-xs tracking-[0.4em] uppercase">Need to know</span>
                    <h1 className="text-5xl md:text-6xl font-serif text-white tracking-wide">
                        Inquiries & Protocol
                    </h1>
                    <div className="w-[1px] h-12 bg-gradient-to-b from-primary/50 to-transparent mx-auto mt-8" />
                </div>

                <div className="space-y-12">
                    <div className="grid gap-8">
                        {dbFaqs.length > 0 ? dbFaqs.map((faq: { id: string, question: string, answer: string }) => (
                            <div key={faq.id} className="border-b border-white/5 pb-8 group hover:border-primary/40 transition-colors duration-500">
                                <h3 className="text-lg md:text-xl font-serif text-zinc-200 mb-4 group-hover:text-white transition-colors tracking-wide">{faq.question}</h3>
                                <p className="text-zinc-500 font-light leading-relaxed text-sm max-w-2xl">{faq.answer}</p>
                            </div>
                        )) : (
                            <p className="text-zinc-500 italic">No FAQs available yet.</p>
                        )}
                    </div>
                </div>

                <div className="bg-[#0a0a0c] border border-white/5 p-10 md:p-16 text-center space-y-8 mt-12 shadow-2xl relative overflow-hidden">
                    <div className="absolute inset-0 bg-primary/5 opacity-0 hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
                    <h4 className="text-white font-serif text-3xl tracking-wide">Still have questions?</h4>
                    <p className="text-zinc-500 text-sm font-light">Our concierge team is available to assist you directly.</p>
                    <Link href="/contact" className="inline-block mt-4 px-10 py-4 bg-white/5 border border-white/10 text-white text-xs tracking-[0.2em] uppercase hover:bg-white/10 hover:border-primary/50 hover:text-primary transition-all duration-500">
                        Contact Concierge
                    </Link>
                </div>
            </div>
        </div>
    );
}
