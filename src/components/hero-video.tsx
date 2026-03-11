'use client';

import { useReducedMotion } from 'framer-motion';
import Image from 'next/image';
import { useEffect, useState } from 'react';

// Configuration object for easy replacement of video assets
export const HERO_MEDIA_CONFIG = {
    desktopWebm: '/videos/hero-desktop.webm',
    desktopMp4: '/videos/hero-desktop.mp4',
    mobileWebm: '/videos/hero-mobile.webm',
    mobileMp4: '/videos/hero-mobile.mp4',
    poster: '/images/hero-poster.jpg',
};

export function HeroVideo() {
    const shouldReduceMotion = useReducedMotion();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        const req = requestAnimationFrame(() => setMounted(true));
        return () => cancelAnimationFrame(req);
    }, []);

    // Server rendering state or explicit user preference for reduced motion:
    // Fall back to a cinematic still image to avoid CLS and respect accessibility.
    if (!mounted || shouldReduceMotion) {
        return (
            <div className="absolute inset-0 w-full h-full overflow-hidden bg-zinc-950 z-0">
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/50 to-zinc-950/20 z-10 pointer-events-none" />
                <div className="absolute inset-0 bg-black/40 z-10 pointer-events-none" />
                <Image
                    src={HERO_MEDIA_CONFIG.poster}
                    alt="" // Empty alt for decorative background
                    fill
                    priority
                    className="object-cover object-center opacity-70"
                    sizes="100vw"
                />
            </div>
        );
    }

    return (
        <div className="absolute inset-0 w-full h-full overflow-hidden bg-zinc-950 z-0">
            {/* Gradients and overlays to preserve luxury mood and text contrast */}
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/50 to-zinc-950/20 z-10 pointer-events-none" />
            <div className="absolute inset-0 bg-black/40 z-10 pointer-events-none" />

            <video
                autoPlay
                muted
                loop
                playsInline
                poster={HERO_MEDIA_CONFIG.poster}
                className="absolute inset-0 w-full h-full object-cover object-center opacity-70 z-0"
                aria-hidden="true" // Decorative video
            >
                {/* Dynamically render correct source natively to save bandwidth */}
                <source src={HERO_MEDIA_CONFIG.mobileWebm} type="video/webm" media="(max-width: 767px)" />
                <source src={HERO_MEDIA_CONFIG.mobileMp4} type="video/mp4" media="(max-width: 767px)" />

                <source src={HERO_MEDIA_CONFIG.desktopWebm} type="video/webm" media="(min-width: 768px)" />
                <source src={HERO_MEDIA_CONFIG.desktopMp4} type="video/mp4" media="(min-width: 768px)" />
            </video>
        </div>
    );
}
