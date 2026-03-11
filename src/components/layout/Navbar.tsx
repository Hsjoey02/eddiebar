'use client';
import { useState, useEffect } from 'react';
import { Link, usePathname } from '@/i18n/routing';
import { useLocale } from 'next-intl';
import { Menu, X } from 'lucide-react';

export function Navbar({ siteName = "EDDIE BAR" }: { siteName?: string }) {
    const locale = useLocale();
    const pathname = usePathname();
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    if (pathname.startsWith('/admin')) return null;

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navLinks = [
        { href: '/menu', label: 'Menu' },
        { href: '/about', label: 'About' },
        { href: '/faq', label: 'FAQ' },
        { href: '/gallery', label: 'Gallery' },
    ];

    return (
        <nav className={`fixed top-0 w-full z-50 transition-all duration-700 ${scrolled ? 'bg-background/80 backdrop-blur-2xl border-b border-white/5 py-3 shadow-[0_4px_30px_rgba(0,0,0,0.5)]' : 'bg-transparent py-8'}`}>
            <div className="max-w-[1400px] mx-auto px-6 md:px-12 flex items-center justify-between">
                <Link href="/" className="font-serif text-2xl md:text-3xl tracking-[0.2em] text-zinc-100 hover:text-primary transition-colors drop-shadow-md">
                    {siteName?.toUpperCase()}
                </Link>

                {/* Desktop */}
                <div className="hidden md:flex items-center gap-12">
                    <div className="flex gap-10">
                        {navLinks.map((link) => (
                            <Link key={link.href} href={link.href} className="text-xs tracking-[0.25em] uppercase text-zinc-400 hover:text-white hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.5)] transition-all duration-300 font-medium">
                                {link.label}
                            </Link>
                        ))}
                    </div>

                    <div className="w-[1px] h-4 bg-white/10" />

                    <Link href={locale === 'en' ? '/ja' : '/en'} className="text-xs tracking-widest text-zinc-500 hover:text-white transition-colors">
                        {locale === 'en' ? '日本語' : 'EN'}
                    </Link>

                    <Link href="/booking" className="px-8 py-3 bg-white/[0.03] border border-white/10 text-white text-xs tracking-[0.25em] uppercase transition-all duration-500 hover:bg-primary/90 hover:border-primary hover:shadow-[0_0_20px_rgba(212,175,55,0.2)] backdrop-blur-md">
                        Reserve
                    </Link>
                </div>

                {/* Mobile toggle */}
                <button className="md:hidden text-zinc-200 hover:text-white p-2" onClick={() => setMobileOpen(!mobileOpen)}>
                    {mobileOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
            </div>

            {/* Mobile Menu */}
            {mobileOpen && (
                <div className="md:hidden absolute top-full left-0 w-full bg-zinc-950/95 backdrop-blur-2xl border-b border-white/10 p-8 flex flex-col gap-8 shadow-2xl animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className="flex flex-col gap-6 items-center">
                        {navLinks.map((link) => (
                            <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)} className="text-sm font-mono uppercase tracking-[0.3em] text-zinc-400 hover:text-white transition-colors">
                                {link.label}
                            </Link>
                        ))}
                    </div>

                    <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent w-full" />

                    <div className="flex flex-col gap-6 items-center">
                        <Link href={locale === 'en' ? '/ja' : '/en'} className="text-xs tracking-widest text-zinc-500 hover:text-white uppercase">
                            {locale === 'en' ? '日本語 に切り替え' : 'Switch to English'}
                        </Link>
                        <Link href="/booking" onClick={() => setMobileOpen(false)} className="w-full max-w-xs py-4 bg-primary text-primary-foreground text-center text-xs tracking-widest uppercase font-medium shadow-[0_0_15px_rgba(212,175,55,0.2)]">
                            Reserve
                        </Link>
                    </div>
                </div>
            )}
        </nav>
    );
}
