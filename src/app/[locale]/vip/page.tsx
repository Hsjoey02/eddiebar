import { prisma } from '@/lib/prisma';
import { Link } from '@/i18n/routing';
import { Star, Users, GlassWater, ShieldAlert } from 'lucide-react';
import { getSiteSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export default async function VipPage() {
    const siteConfig = await getSiteSettings();

    return (
        <div className="bg-zinc-950 min-h-screen pt-32 pb-24 px-4 sm:px-6 w-full overflow-hidden">
            <div className="max-w-7xl mx-auto space-y-24">

                {/* Header */}
                <div className="text-center space-y-10 max-w-4xl mx-auto">
                    <span className="text-primary font-mono text-xs tracking-[0.4em] uppercase">Reserved Experiences</span>
                    <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif text-white tracking-wide leading-none">
                        Table Service
                    </h1>
                    <div className="w-[1px] h-16 bg-gradient-to-b from-primary/50 to-transparent mx-auto mt-8" />
                    <p className="text-zinc-400 text-base md:text-lg font-light leading-relaxed max-w-2xl mx-auto pt-6">
                        Experience Tokyo&apos;s most intimate nightlife with dedicated hospitality. Secure a private space for your group, complete with guaranteed entry and tailored bottle service.
                    </p>
                </div>

                {/* Categories */}
                <div className="space-y-12">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[
                                { name: "Counter Seat", capacity: "1-2 Guests", ws: "¥5,000", we: "¥8,000", desc: "Classic bar seating right where the action is. Great for solo guests or couples." },
                                { name: "Round Table", capacity: "2-4 Guests", ws: "¥15,000", we: "¥25,000", desc: "Intimate and social seating perfect for small groups sharing drinks and conversation.", recommended: true },
                                { name: "Sofa Table", capacity: "4-8 Guests", ws: "¥50,000", we: "¥80,000", desc: "Our most comfortable group seating, offering a private feel within the lounge atmosphere." }
                            ].map((table: { name: string, capacity: string, ws: string, we: string, desc: string, recommended?: boolean }) => (
                                <div key={table.name} className={`bg-zinc-950/80 backdrop-blur-md relative flex flex-col transition-all duration-700 hover:bg-zinc-900 group ${table.recommended ? 'border-t-2 border-primary shadow-[0_0_50px_rgba(212,175,55,0.05)]' : 'border-t border-white/5'}`}>
                                    <div className="aspect-[4/3] w-full bg-cover bg-center overflow-hidden relative">
                                        <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-700 z-10" />
                                        <div className="absolute inset-0 shadow-[inset_0_-50px_50px_rgba(0,0,0,0.8)] z-20" />
                                        <div className="absolute inset-0 bg-cover bg-center transition-transform duration-[2s] group-hover:scale-105" style={{ backgroundImage: `url('${siteConfig.images.vip}')` }} />
                                    </div>

                                    {table.recommended && <div className="absolute top-6 right-6 bg-primary/90 text-primary-foreground text-xs font-bold px-3 py-1 uppercase tracking-[0.2em] shadow-2xl z-30">Featured</div>}

                                    <div className="p-8 md:p-10 flex-1 flex flex-col relative z-30 -mt-16">
                                        <div className="bg-background/95 backdrop-blur-sm p-6 border border-white/5 shadow-2xl flex-1 flex flex-col">
                                            <h3 className="text-2xl font-serif text-white mb-4 leading-tight">{table.name}</h3>
                                            <div className="flex items-center gap-3 text-primary mb-6 text-[11px] font-medium tracking-[0.2em] uppercase">
                                                <Users size={14} /> {table.capacity}
                                            </div>
                                            <p className="text-zinc-400 text-sm mb-8 leading-relaxed font-light flex-1">{table.desc}</p>

                                            <div className="space-y-3 pt-6 border-t border-white/5">
                                                <div className="flex justify-between items-baseline text-xs">
                                                    <span className="text-zinc-500 uppercase tracking-[0.2em] text-xs">Weekday Min</span>
                                                    <span className="text-zinc-300 font-mono tracking-wider">{table.ws}</span>
                                                </div>
                                                <div className="flex justify-between items-baseline text-xs">
                                                    <span className="text-zinc-500 uppercase tracking-[0.2em] text-xs">Weekend Min</span>
                                                    <span className="text-zinc-300 font-mono tracking-wider">{table.we}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <Link href={`/booking?type=vip&suite=${encodeURIComponent(table.name)}`} className="block w-full text-center py-5 bg-background border-t border-white/5 hover:bg-white/5 transition-colors text-xs uppercase tracking-[0.2em] text-white font-medium">
                                        Inquire Availability
                                    </Link>
                                </div>
                            ))}
                        </div>
                </div>

                {/* Special Packages / Addons */}
                <div className="max-w-5xl mx-auto border-t border-white/5 pt-24 relative overflow-hidden">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
                    <div className="text-center space-y-4 mb-16 relative z-10">
                        <span className="text-primary font-mono text-xs tracking-[0.3em] uppercase">Enhancements</span>
                        <h3 className="text-4xl font-serif text-white">Celebration Add-Ons</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20 relative z-10">
                        <div className="flex gap-8 group">
                            <Star className="text-primary shrink-0 transition-transform group-hover:scale-110 duration-500 opacity-60" size={24} strokeWidth={1} />
                            <div className="space-y-4">
                                <h4 className="text-zinc-200 text-xl font-serif tracking-wide">Dom Pérignon Parade</h4>
                                <p className="text-zinc-400 leading-relaxed font-light text-sm">Sparkler presentation with 3 bottles of vintage champagne. Includes dedicated host introduction and priority service.</p>
                                <span className="block text-primary font-mono text-sm tracking-widest">+¥200,000</span>
                            </div>
                        </div>
                        <div className="flex gap-8 group">
                            <Star className="text-primary shrink-0 transition-transform group-hover:scale-110 duration-500 opacity-60" size={24} strokeWidth={1} />
                            <div className="space-y-4">
                                <h4 className="text-zinc-200 text-xl font-serif tracking-wide">Birthday Execution</h4>
                                <p className="text-zinc-400 leading-relaxed font-light text-sm">Custom balloons, premium cake tailored to your preferences, and a reserved seating presentation upon your party&apos;s arrival.</p>
                                <span className="block text-primary font-mono text-sm tracking-widest">+¥30,000</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Policies */}
                <div className="bg-secondary p-12 md:p-20 relative overflow-hidden mx-auto max-w-[1400px]">
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.02]" />
                    <div className="max-w-5xl mx-auto relative z-10">
                        <div className="text-center space-y-4 mb-16">
                            <span className="text-primary font-mono text-xs tracking-[0.3em] uppercase">Requirements</span>
                            <h2 className="text-3xl md:text-4xl font-serif text-white">House Rules</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-16 text-sm leading-relaxed text-zinc-400 font-light">
                            {siteConfig.policies?.isAgePolicyVisible !== false && (
                                <div className="space-y-6">
                                    <h4 className="text-white font-mono text-xs uppercase tracking-[0.2em] flex items-center gap-4 border-b border-white/10 pb-4"><ShieldAlert className="text-primary" strokeWidth={1.5} size={16} /> Age & ID</h4>
                                    <p>{siteConfig.policies?.age}</p>
                                </div>
                            )}
                            {siteConfig.policies?.isDressCodeVisible !== false && (
                                <div className="space-y-6">
                                    <h4 className="text-white font-mono text-xs uppercase tracking-[0.2em] flex items-center gap-4 border-b border-white/10 pb-4"><Star className="text-primary" strokeWidth={1.5} size={16} /> Dress Code</h4>
                                    <p>{siteConfig.policies?.dressCode}</p>
                                </div>
                            )}
                            {siteConfig.policies?.isReservationsVisible !== false && (
                                <div className="space-y-6">
                                    <h4 className="text-white font-mono text-xs uppercase tracking-[0.2em] flex items-center gap-4 border-b border-white/10 pb-4"><GlassWater className="text-primary" strokeWidth={1.5} size={16} /> Reservations</h4>
                                    <p>{siteConfig.policies?.reservations}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
