export default function AboutPage() {
    return (
        <div className="bg-background min-h-screen pt-40 pb-32 px-6 w-full relative overflow-hidden">
            {/* Ambient Lighting */}
            <div className="absolute top-0 left-0 w-[1000px] h-[1000px] bg-primary/5 rounded-full blur-[200px] pointer-events-none" />

            <div className="max-w-[1000px] mx-auto space-y-32 relative z-10">
                <div className="text-center space-y-10">
                    <span className="text-primary font-mono text-xs tracking-[0.4em] uppercase">The Concept</span>
                    <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif text-white tracking-wide leading-none">
                        Our Philosophy
                    </h1>
                    <div className="w-[1px] h-16 bg-gradient-to-b from-primary/50 to-transparent mx-auto mt-8" />
                </div>

                <div className="aspect-[21/9] w-full bg-cover bg-center border border-white/5 shadow-2xl relative overflow-hidden group">
                    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors duration-1000 z-10" />
                    <div className="absolute inset-0 bg-cover bg-center transition-transform duration-[3s] group-hover:scale-105" style={{ backgroundImage: "url('/images/hero-bg.jpg')" }} />
                    <div className="absolute bottom-6 right-6 text-white/50 text-xs tracking-[0.2em] font-mono z-20 uppercase">Roppongi, Tokyo</div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-16 lg:gap-24 items-start">
                    <div className="md:col-span-4 md:sticky md:top-32">
                        <h2 className="text-3xl lg:text-4xl font-serif text-white leading-tight">The Eddie Bar Standard</h2>
                        <div className="w-12 h-[1px] bg-primary/40 mt-8 mb-6" />
                        <p className="text-primary font-mono text-xs tracking-widest uppercase">Est. Tokyo</p>
                    </div>
                    <div className="md:col-span-8 space-y-10 text-zinc-400 font-light leading-relaxed text-lg tracking-wide max-w-2xl">
                        <p className="first-letter:text-7xl first-letter:font-serif first-letter:text-primary first-letter:mr-3 first-letter:float-left text-white font-medium">
                            Eddie Bar is a private boutique lounge hidden in plain sight amidst the vibrant energy of Roppongi.
                        </p>
                        <p>
                            We stripped away the noise of the city to create a space that feels entirely yours. Our philosophy is simple: no crowds, no rushed service. Just a curated environment where every detail matters.
                        </p>
                        <p>
                            From our bespoke acoustics to the precise temperature of your glass, we focus on the experience so you can focus on the evening. The design merges minimalist restraint with deep, sensual luxury. Heavy woods, ambient champagne lighting, and perfect acoustic isolation.
                        </p>
                        <p className="text-zinc-200 font-serif italic text-xl pt-6 border-t border-white/5">
                            Everything designed around your comfort.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
