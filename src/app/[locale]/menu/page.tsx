import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function MenuPage() {
    // Fetch live menu items
    const dbItems = await prisma.menuItem.findMany({
        where: { isAvailable: true, needsConfirmation: false },
        include: { category: true },
        orderBy: [{ category: { sortOrder: 'asc' } }, { sortOrder: 'asc' }]
    });

    // Group categories dynamically mapping safely over the relation
    const categories = Array.from(new Set(dbItems.map((item: any) => item.category?.name || 'Uncategorized')));

    return (
        <div className="bg-background min-h-screen pt-40 pb-32 px-6 w-full relative overflow-hidden">
            {/* Cinematic atmospheric glow */}
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[150px] pointer-events-none" />

            <div className="max-w-[1200px] mx-auto space-y-32 relative z-10">
                <div className="text-center space-y-10">
                    <span className="text-primary font-mono text-sm tracking-[0.4em] uppercase">The Collection</span>
                    <h1 className="text-fluid-h1 font-serif text-white tracking-wide leading-none">
                        Our Menu
                    </h1>
                    <div className="w-[1px] h-16 bg-gradient-to-b from-primary/50 to-transparent mx-auto mt-8" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 lg:gap-32">
                    {categories.map((category: any) => (
                        <section key={category} className="space-y-16">
                            <div className="space-y-4">
                                <h2 className="text-fluid-h2 font-serif text-white uppercase tracking-widest text-shadow-sm">{category}</h2>
                                <div className="w-12 h-[1px] bg-primary/40 block" />
                            </div>
                            <div className="flex flex-col gap-10">
                                {dbItems.filter((item: any) => (item.category?.name || 'Uncategorized') === category).map((item: any) => (
                                    <div key={item.id} className="group cursor-default relative pl-6 border-l border-white/5 hover:border-primary/50 transition-colors duration-500">
                                        <div className="flex justify-between items-baseline mb-3 gap-6">
                                            <h3 className="text-fluid-h4 font-serif text-zinc-200 group-hover:text-white transition-colors">{item.name}</h3>
                                            <div className="flex-1 border-b border-dashed border-white/10 opacity-30 hidden sm:block" />
                                            <span className="font-mono text-primary text-base tracking-widest whitespace-nowrap">¥{Number(item.price).toLocaleString()}</span>
                                        </div>
                                        {item.description && (
                                            <p className="text-fluid-body text-zinc-400 font-light leading-relaxed max-w-sm">{item.description}</p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </section>
                    ))}
                </div>
            </div>
        </div>
    );
}
