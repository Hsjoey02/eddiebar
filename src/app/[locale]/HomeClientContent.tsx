'use client';

import { Link } from '@/i18n/routing';
import { ArrowRight, MapPin, Clock, Wine, ShieldCheck } from 'lucide-react';
import Image from 'next/image';
import { m, Variants } from 'framer-motion';
import { HeroVideo } from '@/components/hero-video';

// Minimal entrance animation (respects prefers-reduced-motion via LazyMotion strict setting)
const fadeUp: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
};

export interface SiteConfig {
    name: string;
    tagline: string;
    description: string;
    contact: { phone: string; email: string; instagram: string; };
    images: { hero: string; interior: string; vip: string; event1: string; event2: string; private: string; gallery: string[] };
    address: { line1: string; line2: string; instructions: string };
    hours: Array<{ days: string; time: string; italic?: boolean }>;
    policies?: {
        dressCode: string;
        reservations: string;
        age: string;
        isDressCodeVisible: boolean;
        isReservationsVisible: boolean;
        isAgePolicyVisible: boolean;
    };
    liveOperations?: {
        active: boolean;
        text?: string | null;
    };
    amenities?: {
        hasShisha: boolean;
        shishaPricing: string;
        karaoke: {
            enabled: boolean;
            pricingVisible: boolean;
            songPriceWeekday: number | string;
            songPriceWeekend: number | string;
            songPack5Weekday: number | string;
            songPack5Weekend: number | string;
            accessPriceWeekday: number | string;
            accessPriceWeekend: number | string;
            package2hWeekday: number | string;
            package2hWeekend: number | string;
            groupOfferEnabled: boolean;
            groupOfferText: string | null;
            publicPricingSummary: string | null;
        } | null;
    };
    homepageData?: {
        heroHeadline: string | null;
        heroSubheadline: string | null;
        heroMediaPath: string | null;
        sectionElevatedHeadline: string | null;
        sectionElevatedBody: string | null;
        vipTeaserHeadline: string | null;
        vipTeaserBody: string | null;
        menuTeaserHeadline: string | null;
        menuTeaserBody: string | null;
        showHeroMedia: boolean;
        showTonightAtEddie: boolean;
        showKaraokeShishaBlock: boolean;
        showEventsBlock: boolean;
    } | null;
}

export function HomeClientContent({ siteConfig }: { siteConfig: SiteConfig }) {
    const hp = siteConfig.homepageData;

    return (
        <div className="bg-zinc-950 min-h-screen w-full overflow-x-hidden selection:bg-primary/20 selection:text-white">
            {/* Hero Section */}
            <section className="relative h-screen flex items-center justify-center w-full bg-zinc-950">
                <div className="absolute inset-0 z-0 overflow-hidden bg-black">
                    {hp?.showHeroMedia !== false && (
                        <video
                            src={hp?.heroMediaPath || '/videos/hero-desktop.mp4'}
                            autoPlay
                            muted
                            loop
                            playsInline
                            className="object-cover object-center w-full h-full opacity-90"
                        />
                    )}
                    {/* Deep vignette for cinematic emphasis */}
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/10 to-transparent z-10" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(9,9,11,0.5)_100%)] z-10 pointer-events-none" />
                </div>

                <m.div
                    initial="hidden"
                    animate="visible"
                    variants={fadeUp}
                    className="relative z-20 flex flex-col items-center justify-end h-full pb-32 px-6 max-w-5xl mx-auto w-full"
                >
                    <div className="mb-auto mt-40 text-center pointer-events-none flex flex-col items-center">
                        <m.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 1.5, ease: "easeOut" }}
                            className="w-[1px] h-24 bg-gradient-to-b from-transparent via-primary/50 to-transparent mb-12"
                        />
                        <h1 className="text-fluid-h1 font-serif text-zinc-100 mb-8 drop-shadow-2xl">
                            {hp?.heroHeadline || "Nightfall in Tokyo."}
                        </h1>
                        <p className="text-sm md:text-base text-zinc-300 tracking-[0.3em] font-mono uppercase max-w-2xl mx-auto leading-loose drop-shadow-md">
                            {hp?.heroSubheadline || "An Intimate Roppongi Experience"}
                        </p>
                    </div>

                    <div className="flex flex-col items-center gap-12 w-full mt-12">
                        <Link href="/booking" className="relative group overflow-hidden px-14 py-6 bg-transparent border border-white/20 text-white text-sm sm:text-base tracking-widest font-mono uppercase transition-all duration-700 hover:border-primary hover:shadow-[0_0_30px_rgba(212,175,55,0.15)] flex items-center justify-center gap-6 backdrop-blur-sm">
                            <div className="absolute inset-0 bg-primary/10 translate-y-full group-hover:translate-y-0 transition-transform duration-700 ease-in-out" />
                            <span className="relative z-10 text-zinc-100 group-hover:text-white transition-colors duration-500">Request a Table</span>
                            <ArrowRight size={16} className="relative z-10 text-zinc-400 group-hover:text-primary transition-all duration-500 group-hover:translate-x-2" />
                        </Link>

                        {/* Scroll indicator */}
                        <m.div
                            animate={{ y: [0, 10, 0], opacity: [0.3, 1, 0.3] }}
                            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                            className="w-[1px] h-16 bg-gradient-to-b from-primary/50 to-transparent"
                        />
                    </div>
                </m.div>
            </section>

            {/* Tonight at Eddie - Editorial Strip */}
            {hp?.showTonightAtEddie !== false && (
                <section className="bg-background border-b border-white/5 relative z-20 py-8 px-6 overflow-hidden">
                    <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
                        {siteConfig.liveOperations?.active && (
                            <div className="flex items-center gap-4">
                                <div className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_10px_rgba(204,166,119,0.5)]" />
                                <span className="font-mono text-sm uppercase tracking-widest text-zinc-300">{siteConfig.liveOperations.text || "Open Tonight"}</span>
                            </div>
                        )}
                        {!siteConfig.liveOperations?.active && (
                            <div className="flex items-center gap-4">
                                <span className="font-mono text-sm uppercase tracking-widest text-zinc-400">Eddie Bar Roppongi</span>
                            </div>
                        )}
                        <div className="flex flex-wrap justify-center gap-6 md:gap-12 text-center">
                            <div>
                                <span className="block text-sm md:text-base text-zinc-400 uppercase tracking-widest mb-1">Atmosphere</span>
                                <span className="font-serif italic text-fluid-h4 text-zinc-100">Intimate Lounge</span>
                            </div>
                            <div className="hidden sm:block w-[1px] h-10 bg-white/10" />
                            <div>
                                <span className="block text-sm md:text-base text-zinc-400 uppercase tracking-widest mb-1">Dress Code</span>
                                <span className="font-serif italic text-fluid-h4 text-zinc-100">Refined Casual</span>
                            </div>
                            <div className="hidden sm:block w-[1px] h-10 bg-white/10" />
                            <div>
                                <span className="block text-sm md:text-base text-zinc-400 uppercase tracking-widest mb-1">Hours</span>
                                <span className="font-serif italic text-fluid-h4 text-zinc-100">20:00 — Late</span>
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* The Experience */}
            <section className="py-24 md:py-32 px-6 max-w-[1500px] mx-auto bg-zinc-950 relative">
                <div className="flex flex-col lg:flex-row gap-16 lg:gap-24 items-center">
                    <m.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: "-100px" }}
                        variants={{
                            hidden: { opacity: 0, scale: 0.95 },
                            visible: { opacity: 1, scale: 1, transition: { duration: 1.2, ease: "easeOut" } }
                        }}
                        className="lg:w-1/2 relative aspect-square md:aspect-[4/3] w-full overflow-hidden group shadow-2xl"
                    >
                        <Image
                            src={siteConfig.images.interior}
                            alt="Eddie Bar Atmosphere"
                            fill
                            priority
                            className="object-cover object-center transition-all duration-[2s] ease-out hover:scale-105 opacity-90"
                            sizes="(max-width: 1024px) 100vw, 50vw"
                        />
                        <div className="absolute inset-0 bg-gradient-to-tr from-zinc-950/60 via-transparent to-transparent pointer-events-none" />
                    </m.div>

                    <m.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: "-50px" }}
                        variants={fadeUp}
                        className="lg:w-1/2 space-y-12"
                    >
                        <div className="space-y-6">
                            <div className="flex items-center gap-6">
                                <div className="w-12 h-[1px] bg-primary/60 block" />
                                <span className="text-primary font-mono text-sm tracking-widest uppercase">The Atmosphere</span>
                            </div>
                            <h2 className="text-fluid-h2 font-serif text-white whitespace-pre-line">
                                {hp?.sectionElevatedHeadline || "Where Tokyo Slows Down."}
                            </h2>
                        </div>
                        <p className="text-zinc-300 text-fluid-body font-light whitespace-pre-line max-w-xl">
                            {hp?.sectionElevatedBody || siteConfig.description + " A sanctuary hidden from the endless neon, designed for those who appreciate the space between the notes."}
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-10 pt-10 border-t border-white/10">
                            <div className="space-y-3">
                                <h4 className="text-zinc-100 uppercase tracking-widest font-mono text-sm">Curated Sound</h4>
                                <p className="text-zinc-300 text-fluid-body font-light">Bespoke acoustics paired with an expansive library of vinyl and digital tracks.</p>
                            </div>
                            <div className="space-y-3">
                                <h4 className="text-zinc-100 uppercase tracking-widest font-mono text-sm">Intimate Scale</h4>
                                <p className="text-zinc-300 text-fluid-body font-light">Strict capacity controls to ensure every guest receives our undivided attention.</p>
                            </div>
                        </div>
                    </m.div>
                </div>
            </section>

            {/* Premium Reservation Teaser */}
            <section className="py-24 md:py-32 px-6 bg-[#0a0a0c] border-y border-white/5 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(212,175,55,0.03)_0%,transparent_50%)] pointer-events-none" />

                <m.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-100px" }}
                    variants={fadeUp}
                    className="max-w-[1500px] mx-auto flex flex-col items-center md:flex-row gap-12 lg:gap-24 relative z-10"
                >
                    <div className="md:w-5/12 space-y-10 py-10 flex flex-col justify-center">
                        <div className="space-y-6">
                            <div className="flex items-center gap-6">
                                <div className="w-12 h-[1px] bg-primary/60 block" />
                                <span className="text-primary font-mono text-sm tracking-widest uppercase">Private Service</span>
                            </div>
                            <h2 className="text-fluid-h2 font-serif text-zinc-100 leading-[1.1]">{hp?.vipTeaserHeadline || 'Table Reservations'}</h2>
                        </div>
                        <p className="text-zinc-300 text-fluid-body leading-relaxed font-light whitespace-pre-line">
                            {hp?.vipTeaserBody || 'Secure your space for the evening. Our seating requires advance reservation to ensure the highest standard of service and intimacy.'}
                        </p>
                        <div className="pt-6">
                            <Link href="/booking" className="inline-flex items-center gap-6 group text-sm md:text-base uppercase tracking-widest font-mono text-zinc-100 hover:text-white transition-colors border-b border-white/20 pb-4 hover:border-primary">
                                Secure a Booking <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform duration-500 text-primary" />
                            </Link>
                        </div>
                    </div>

                    <div className="md:w-7/12 relative aspect-[4/3] w-full overflow-hidden group shadow-[0_0_50px_rgba(0,0,0,0.5)]">
                        <Image
                            src={siteConfig.images.vip}
                            alt="Eddie Bar Reservation"
                            fill
                            className="object-cover object-center opacity-90 transition-all duration-[2s] group-hover:scale-[1.03] group-hover:opacity-100"
                            sizes="(max-width: 1024px) 100vw, 66vw"
                        />
                        <div className="absolute inset-0 border border-white/10 pointer-events-none" />
                    </div>
                </m.div>
            </section>

            {/* The Drink Program / Menu Teaser */}
            <section className="py-24 md:py-32 px-6 bg-zinc-950 relative overflow-hidden">
                <m.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-100px" }}
                    variants={fadeUp}
                    className="max-w-[1500px] mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24 items-center"
                >
                    <div className="lg:col-span-4 space-y-8">
                        <div className="flex items-center gap-6">
                            <div className="w-12 h-[1px] bg-primary/60 block" />
                            <span className="text-primary font-mono text-sm tracking-widest uppercase">The Collection</span>
                        </div>
                        <h2 className="text-fluid-h2 font-serif text-white leading-[1.1]">
                            {hp?.menuTeaserHeadline || 'Signature & Reserve'}
                        </h2>
                        <p className="text-zinc-300 text-fluid-body font-light whitespace-pre-line leading-relaxed">
                            {hp?.menuTeaserBody || 'A curated selection of Japanese whiskies, rare vintage champagnes, and seasonal cocktails designed to elevate the evening.'}
                        </p>
                        <div className="pt-6">
                            <Link href="/menu" className="inline-flex items-center gap-6 group text-sm md:text-base uppercase tracking-widest font-mono text-zinc-100 hover:text-white transition-colors border-b border-white/20 pb-4 hover:border-primary">
                                Explore the Menu <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform duration-500 text-primary" />
                            </Link>
                        </div>
                    </div>

                    <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-[1px] bg-white/5 border border-white/5 overflow-hidden shadow-2xl">
                        <div className="bg-[#0a0a0c] p-12 hover:bg-zinc-900/80 transition-all duration-700 flex flex-col justify-center min-h-[300px] relative group hover:scale-[1.02] transform origin-center z-10">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-[100px] pointer-events-none transition-colors duration-700 group-hover:bg-primary/10" />
                            <h3 className="text-zinc-100 font-serif text-fluid-h3 mb-6 flex items-center gap-4">
                                <span className="text-primary font-mono text-base">01</span> Vintage Champagne
                            </h3>
                            <p className="text-zinc-400 text-fluid-body leading-loose font-light group-hover:text-zinc-300 transition-colors">
                                A curated selection from elite houses, served at the perfect temperature for your table.
                            </p>
                        </div>
                        <div className="bg-[#0a0a0c] p-12 hover:bg-zinc-900/80 transition-all duration-700 flex flex-col justify-center min-h-[300px] relative group hover:scale-[1.02] transform origin-center z-10">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-[100px] pointer-events-none transition-colors duration-700 group-hover:bg-primary/10" />
                            <h3 className="text-zinc-100 font-serif text-fluid-h3 mb-6 flex items-center gap-4">
                                <span className="text-primary font-mono text-base">02</span> Japanese Whisky
                            </h3>
                            <p className="text-zinc-400 text-fluid-body leading-loose font-light group-hover:text-zinc-300 transition-colors">
                                Rare & discontinued expressions sourced directly for our top-tier clientele.
                            </p>
                        </div>
                        <div className="bg-[#0a0a0c] p-12 hover:bg-zinc-900/80 transition-all duration-700 flex flex-col justify-center min-h-[300px] relative md:col-span-2 group hover:scale-[1.01] transform origin-center z-10">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-bl-[200px] pointer-events-none transition-colors duration-700 group-hover:bg-primary/10" />
                            <h3 className="text-zinc-100 font-serif text-fluid-h3 mb-6 flex items-center gap-4">
                                <span className="text-primary font-mono text-base">03</span> Signature Cocktails
                            </h3>
                            <p className="text-zinc-400 text-fluid-body leading-loose font-light max-w-2xl group-hover:text-zinc-300 transition-colors">
                                Original recipes crafted by our head bartender, blending classic foundations with local Tokyo influences.
                            </p>
                        </div>
                    </div>
                </m.div>
                {/* Background atmospheric gradient */}
                <div className="absolute top-1/2 left-0 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[150px] pointer-events-none mix-blend-screen" />
            </section>

            {/* Karaoke Teaser */}
            {hp?.showKaraokeShishaBlock !== false && siteConfig.amenities?.karaoke?.enabled && (
                <section className="py-24 md:py-32 bg-[#0a0a0c] border-t border-white/5">
                    <m.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        variants={fadeUp}
                        className="max-w-5xl mx-auto px-6 text-center space-y-16"
                    >
                        <div className="space-y-6 flex flex-col items-center">
                            <div className="flex items-center gap-6">
                                <div className="w-8 h-[1px] bg-primary/60 block" />
                                <span className="text-primary font-mono text-sm tracking-widest uppercase">Add-On Experiences</span>
                                <div className="w-8 h-[1px] bg-primary/60 block" />
                            </div>
                            <h2 className="text-fluid-h2 font-serif text-zinc-100 leading-[1.1]">Karaoke & Shisha</h2>
                            <p className="text-zinc-300 text-fluid-body-large font-light max-w-2xl mx-auto leading-relaxed mt-6">
                                Enhance your reservation with state-of-the-art JOYSOUND karaoke systems and expert shisha preparation, available directly at your table for the duration of the evening.
                            </p>
                        </div>

                        {siteConfig.amenities.karaoke.pricingVisible && (
                            <div className="pt-16">
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[1px] bg-white/5 border border-white/5 p-[1px] shadow-2xl">
                                    <div className="bg-zinc-950 p-12 flex flex-col items-center justify-center text-center hover:bg-zinc-900/50 transition-colors">
                                        <div className="text-zinc-300 text-sm tracking-widest font-mono uppercase mb-6">Per Song</div>
                                        <div className="text-fluid-h3 text-white font-serif mb-4 flex items-start justify-center gap-2">
                                            <span className="text-sm text-zinc-400 font-sans tracking-widest uppercase mt-2">from</span>
                                            ¥{siteConfig.amenities.karaoke.songPriceWeekday}
                                        </div>
                                        <div className="text-primary text-sm uppercase font-mono tracking-widest mt-auto pt-8 border-t border-white/5 w-full">A La Carte</div>
                                    </div>

                                    <div className="bg-zinc-900 p-12 flex flex-col items-center justify-center text-center relative overflow-hidden shadow-2xl z-10 scale-[1.02] border border-primary/20">
                                        <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
                                        <div className="text-primary text-sm tracking-widest font-mono uppercase mb-6">Song Packages</div>
                                        <div className="text-fluid-h3 text-white font-serif mb-4 text-shadow-md flex items-start justify-center gap-2">
                                            <span className="text-sm text-zinc-300 font-sans tracking-widest uppercase mt-2">from</span>
                                            ¥{siteConfig.amenities.karaoke.songPack5Weekday}
                                        </div>
                                        <div className="text-primary text-sm uppercase font-mono tracking-widest mt-auto pt-8 border-t border-white/10 w-full">Blocks of 5+ Tracks</div>
                                    </div>

                                    {siteConfig.amenities.karaoke.groupOfferEnabled && (
                                        <div className="bg-zinc-950 p-12 flex flex-col items-center justify-center text-center hover:bg-zinc-900/50 transition-colors">
                                            <div className="text-zinc-300 text-sm tracking-widest font-mono uppercase mb-6">Group Offers</div>
                                            <div className="text-fluid-h3 text-zinc-200 font-serif italic mb-4">Available</div>
                                            <div className="text-zinc-400 text-sm font-mono uppercase mt-auto pt-8 leading-relaxed border-t border-white/5 w-full">{siteConfig.amenities.karaoke.groupOfferText || 'Inquire for bottle service inclusions'}</div>
                                        </div>
                                    )}
                                </div>
                                {siteConfig.amenities.karaoke.publicPricingSummary && (
                                    <p className="text-zinc-300 text-sm md:text-base font-mono tracking-wider uppercase mt-12 max-w-lg mx-auto leading-relaxed">{siteConfig.amenities.karaoke.publicPricingSummary}</p>
                                )}
                            </div>
                        )}

                        {siteConfig.amenities.hasShisha && (
                            <div className="pt-16 mt-16 border-t border-white/5">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-[1px] bg-white/5 border border-white/5 p-[1px] shadow-2xl max-w-4xl mx-auto overflow-hidden">
                                    <div className="relative h-72 md:h-auto bg-zinc-950 overflow-hidden group">
                                        <Image src={siteConfig.images.event1} fill alt="Premium Shisha at Eddie Bar" className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-700" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 to-transparent opacity-80" />
                                        <div className="absolute inset-x-0 bottom-0 p-8">
                                            <span className="text-white font-serif text-fluid-h4 italic shadow-sm drop-shadow-md">Exhale and unwind.</span>
                                        </div>
                                    </div>
                                    <div className="bg-[#0a0a0c] p-10 md:p-14 flex flex-col justify-center relative overflow-hidden z-10 group">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-[100px] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                                        <div className="text-primary text-sm tracking-[0.3em] font-mono uppercase mb-6">Signature Experience</div>
                                        <h3 className="text-fluid-h3 text-zinc-100 font-serif mb-6 leading-[1.1]">
                                            Premium Shisha
                                        </h3>
                                        <p className="text-zinc-300 font-light text-fluid-body leading-relaxed mb-auto pb-8">
                                            Curated flavors and expert preparation brought directly to your table. A perfect pairing with our signature cocktails and the atmosphere of the night.
                                        </p>
                                        <div className="text-primary text-sm uppercase font-mono tracking-[0.2em] pt-6 border-t border-white/5 w-full flex justify-between items-center">
                                            <span>Starting from</span>
                                            <span className="text-lg tracking-widest">{siteConfig.amenities.shishaPricing}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </m.div>
                </section>
            )}

            {/* Location */}
            <section className="py-24 md:py-32 border-t border-white/5 relative bg-zinc-950 overflow-hidden">
                <div className="max-w-[1500px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24 relative z-10 items-center">
                    <m.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: "-50px" }}
                        variants={fadeUp}
                        className="lg:col-span-5 space-y-12"
                    >
                        <div className="space-y-6">
                            <div className="flex items-center gap-6">
                                <div className="w-12 h-[1px] bg-primary/60 block" />
                                <span className="text-primary font-mono text-sm tracking-widest uppercase">Access</span>
                            </div>
                            <h3 className="text-fluid-h2 font-serif text-white leading-[1.1]">Location & Hours</h3>
                        </div>

                        <div className="space-y-16">
                            <div className="flex gap-8 items-start group">
                                <div className="w-12 h-12 rounded-none bg-white/5 flex items-center justify-center shrink-0 border border-white/10 group-hover:bg-primary/10 group-hover:border-primary/30 transition-colors duration-500">
                                    <MapPin className="text-primary" size={18} strokeWidth={1.5} />
                                </div>
                                <div className="space-y-4 pt-1">
                                    <p className="text-fluid-h4 text-zinc-100 font-serif tracking-wide">{siteConfig.address.line1}</p>
                                    <p className="text-base text-zinc-300 font-light tracking-wide">{siteConfig.address.line2}</p>
                                    <p className="text-zinc-400 text-sm mt-6 font-light leading-relaxed max-w-sm">{siteConfig.address.instructions}</p>
                                </div>
                            </div>

                            <div className="w-full h-[1px] bg-white/5" />

                            <div className="flex gap-8 items-start group">
                                <div className="w-12 h-12 rounded-none bg-white/5 flex items-center justify-center shrink-0 border border-white/10 group-hover:bg-primary/20 group-hover:border-primary/50 transition-colors duration-500">
                                    <Clock className="text-primary" size={20} strokeWidth={1.5} />
                                </div>
                                <div className="space-y-6 w-full max-w-sm pt-1">
                                    <ul className="space-y-5 font-light text-fluid-body">
                                        {siteConfig.hours.map((h, i: number) => (
                                            <li key={i} className={`flex justify-between items-center ${h.italic ? 'text-zinc-500 italic pt-2' : 'text-zinc-200 border-b border-white/5 pb-4'}`}>
                                                <span className="tracking-widest font-mono text-sm uppercase text-zinc-300">{h.days}</span>
                                                <span className="font-mono text-zinc-100 text-base tracking-widest">{h.time}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </m.div>

                    <div className="lg:col-span-7 aspect-[4/3] bg-[#0a0a0c] border border-white/10 relative overflow-hidden opacity-90 hover:opacity-100 transition-all duration-1000 shadow-[0_0_50px_rgba(0,0,0,0.8)]">
                        <iframe
                            src={`https://maps.google.com/maps?q=${encodeURIComponent(siteConfig.address.line1 + ' ' + (siteConfig.address.line2 || ''))}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                            width="100%"
                            height="100%"
                            style={{ border: 0 }}
                            allowFullScreen={false}
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                        ></iframe>
                        <div className="absolute inset-0 shadow-[inset_0_0_100px_rgba(0,0,0,0.8)] pointer-events-none" />
                    </div>
                </div>
            </section>
        </div>
    );
}
