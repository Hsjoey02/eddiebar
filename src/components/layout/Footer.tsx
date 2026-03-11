'use client';
import { Link, usePathname } from '@/i18n/routing';

export function Footer({ settings }: { settings?: any }) {
    const pathname = usePathname();
    const siteName = settings?.name || "EDDIE BAR";
    const description = settings?.description || "A hidden luxury destination in Roppongi. For those who know, and those who want to find out.";

    if (pathname.startsWith('/admin')) return null;

    return (
        <footer className="bg-zinc-950 border-t border-white/5 py-32 px-6 relative z-10 overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[1px] bg-gradient-to-r from-transparent via-primary/20 to-transparent" />

            <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-16 lg:gap-24 relative z-10">
                <div className="md:col-span-5 flex flex-col justify-between h-full">
                    <div className="space-y-8">
                        <h3 className="font-serif text-3xl tracking-[0.3em] text-zinc-100 drop-shadow-sm">{siteName?.toUpperCase()}</h3>
                        <p className="text-zinc-400 text-sm font-light max-w-sm leading-loose tracking-wide">
                            {description}
                        </p>
                    </div>

                    <p className="text-zinc-600 text-xs tracking-[0.2em] font-mono uppercase mt-24">
                        © {new Date().getFullYear()} {siteName}. All rights reserved.
                    </p>
                </div>

                <div className="md:col-span-3">
                    <h4 className="text-xs font-mono tracking-[0.3em] uppercase mb-10 text-primary">Explore</h4>
                    <ul className="space-y-5 text-[11px] font-medium text-zinc-400 uppercase tracking-[0.2em]">
                        <li><Link href="/menu" className="hover:text-white transition-all duration-300 hover:tracking-[0.25em]">Menu Collection</Link></li>
                        <li><Link href="/about" className="hover:text-white transition-all duration-300 hover:tracking-[0.25em]">The Experience</Link></li>
                        <li><Link href="/faq" className="hover:text-white transition-all duration-300 hover:tracking-[0.25em]">House Policies</Link></li>
                        <li><Link href="/gallery" className="hover:text-white transition-all duration-300 hover:tracking-[0.25em]">Atmosphere</Link></li>
                    </ul>
                </div>

                <div className="md:col-span-4">
                    <h4 className="text-xs font-mono tracking-[0.3em] uppercase mb-10 text-primary">Connect</h4>
                    <ul className="space-y-5 text-[11px] font-medium text-zinc-400 uppercase tracking-[0.2em]">
                        <li><Link href="/contact" className="hover:text-white transition-all duration-300 hover:tracking-[0.25em]">Location & Access</Link></li>
                        <li><a href={`https://instagram.com/${settings?.contact?.instagram?.replace('@', '') || 'eddiebar_tokyo'}`} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-all duration-300 hover:tracking-[0.25em]">Instagram</a></li>
                        <li><Link href="/booking" className="hover:text-white transition-all duration-300 hover:tracking-[0.25em]">Reservations</Link></li>
                    </ul>
                </div>
            </div>
        </footer>
    );
}
