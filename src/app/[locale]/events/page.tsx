import { Link } from '@/i18n/routing';
import { getSiteSettings } from '@/lib/settings';

export default async function EventsPage() {
    const siteConfig = await getSiteSettings();
    return (
        <div className="bg-zinc-950 min-h-screen pt-32 pb-24 px-6 w-full">
            <div className="max-w-6xl mx-auto space-y-24">
                <div className="text-center space-y-6 max-w-2xl mx-auto">
                    <h1 className="text-4xl md:text-5xl font-serif text-primary">Nights at {siteConfig.name}</h1>
                    <p className="text-zinc-400 font-light leading-relaxed">
                        Our signature weekly programming and exclusive upcoming events. Experience diverse atmospheres curated by Tokyo&apos;s leading talent.
                    </p>
                </div>

                {/* Featured Events */}
                <section>
                    <h2 className="text-2xl font-serif text-zinc-200 mb-8 border-b border-white/5 pb-4">Special Events</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Event Card */}
                        <div className="group block bg-zinc-900 border border-white/5 overflow-hidden transition-all duration-500 hover:border-primary/30">
                            <div className="aspect-[16/9] bg-cover bg-center relative" style={{ backgroundImage: `url('${siteConfig.images.event1}')` }}>
                                <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 to-transparent" />
                                <div className="absolute top-4 left-4 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 uppercase tracking-widest shadow-lg">
                                    Dec 31
                                </div>
                            </div>
                            <div className="p-8 space-y-4">
                                <h3 className="text-2xl font-serif text-zinc-100 group-hover:text-primary transition-colors">Midnight in Roppongi</h3>
                                <p className="text-zinc-400 text-sm leading-relaxed font-light">
                                    Our signature New Year&apos;s Eve black-tie celebration. Featuring an extended 4-hour open bar, premium pass-around canapés, and a midnight champagne toast.
                                </p>
                                <Link href="/booking" className="inline-block mt-4 text-xs tracking-widest uppercase text-primary border-b border-primary/50 pb-1 hover:border-primary transition-colors font-medium">
                                    Reserve Waitlist
                                </Link>
                            </div>
                        </div>

                        {/* Event Card */}
                        <div className="group block bg-zinc-900 border border-white/5 overflow-hidden transition-all duration-500 hover:border-primary/30">
                            <div className="aspect-[16/9] bg-cover bg-center relative" style={{ backgroundImage: `url('${siteConfig.images.event2}')` }}>
                                <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 to-transparent" />
                                <div className="absolute top-4 left-4 bg-zinc-800 text-zinc-100 text-xs font-bold px-3 py-1 uppercase tracking-widest shadow-lg">
                                    Jan 15
                                </div>
                            </div>
                            <div className="p-8 space-y-4">
                                <h3 className="text-2xl font-serif text-zinc-100 group-hover:text-primary transition-colors">1st Year Anniversary</h3>
                                <p className="text-zinc-400 text-sm leading-relaxed font-light">
                                    Celebrating one year of {siteConfig.name}. We are hosting an invite-only reception early in the evening, opening to the public at midnight with secret guest performances.
                                </p>
                                <Link href="/booking" className="inline-block mt-4 text-xs tracking-widest uppercase text-primary border-b border-primary/50 pb-1 hover:border-primary transition-colors font-medium">
                                    Book VIP Table
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Weekly Nights */}
                <section>
                    <h2 className="text-2xl font-serif text-zinc-200 mb-8 border-b border-white/5 pb-4">Weekly Programming</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[
                            { day: "Thursdays", title: "Noir", desc: "Deep House & Tech. An industry favorite night bridging the gap between underground and luxury." },
                            { day: "Fridays", title: "Curation", desc: "Open Format & R&B. High energy, sophisticated selections. A perfect start to the Roppongi weekend." },
                            { day: "Saturdays", title: "The Signature", desc: "Hip-Hop & Classics. Our flagship night. Expect high-energy VIP service and a packed dancefloor." },
                        ].map(night => (
                            <div key={night.day} className="p-8 border border-white/5 bg-zinc-950/50 hover:bg-zinc-900 transition-colors">
                                <p className="text-primary text-xs uppercase tracking-widest font-bold mb-4">{night.day}</p>
                                <h3 className="text-xl font-serif text-zinc-100 mb-3">{night.title}</h3>
                                <p className="text-zinc-500 text-sm leading-relaxed font-light">{night.desc}</p>
                            </div>
                        ))}
                    </div>
                </section>

            </div>
        </div>
    );
}
