import { Link } from '@/i18n/routing';
import { getSiteSettings } from '@/lib/settings';

export default async function PrivatePartiesPage() {
    const siteConfig = await getSiteSettings();
    return (
        <div className="bg-zinc-950 min-h-screen pt-32 pb-24 px-6 w-full">
            <div className="max-w-4xl mx-auto space-y-24">
                <div className="text-center space-y-6">
                    <h1 className="text-4xl md:text-5xl font-serif text-primary">Private Events</h1>
                    <p className="text-zinc-400 font-light max-w-xl mx-auto leading-relaxed">
                        From corporate receptions to milestone birthdays, {siteConfig.name} provides a sophisticated backdrop for private celebrations.
                    </p>
                </div>

                <div className="aspect-video w-full bg-cover bg-center border border-white/10 shadow-2xl relative overflow-hidden" style={{ backgroundImage: `url('${siteConfig.images.private}')` }}>
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 to-transparent z-10" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div className="space-y-4">
                        <h3 className="text-2xl font-serif text-zinc-200">Full Venue Buyout</h3>
                        <p className="text-zinc-400 text-sm leading-relaxed font-light">
                            Transform {siteConfig.name} into your exclusive private lounge. Ideal for intimate corporate parties, VIP gatherings, and exclusive celebrations.
                        </p>
                        <ul className="text-zinc-500 text-sm space-y-3 mt-6">
                            <li className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-primary" /> Capacity: Up to 40 Guests</li>
                            <li className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-primary" /> Includes all sofa sections and bar counter</li>
                            <li className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-primary" /> Customizable lighting and monitors</li>
                            <li className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-primary" /> Dedicated bar staff and hostess</li>
                        </ul>
                    </div>
                    <div className="space-y-4">
                        <h3 className="text-2xl font-serif text-zinc-200">Semi-Private Lounge Section</h3>
                        <p className="text-zinc-400 text-sm leading-relaxed font-light">
                            Secure our elevated back sofa section for a semi-private night without taking over the whole venue. Perfect for birthdays and small after-parties.
                        </p>
                        <ul className="text-zinc-500 text-sm space-y-3 mt-6">
                            <li className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-primary" /> Capacity: 10-15 Guests</li>
                            <li className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-primary" /> Private hostess</li>
                            <li className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-primary" /> Premium bottle service & Shisha access</li>
                            <li className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-primary" /> Dedicated VIP area ropes</li>
                        </ul>
                    </div>
                </div>

                <div className="bg-zinc-900 border border-white/5 p-8 md:p-12 text-center space-y-8 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
                    <h2 className="text-3xl font-serif text-primary relative z-10">Inquire About Your Event</h2>
                    <p className="text-zinc-400 max-w-lg mx-auto font-light leading-relaxed relative z-10">
                        Please submit an inquiry with your preferred dates and event details. Our events director will contact you within 24 hours.
                    </p>
                    <Link href="/contact" className="inline-block px-10 py-5 bg-primary text-primary-foreground text-sm tracking-widest uppercase hover:bg-amber-600 transition-all shadow-[0_0_20px_rgba(212,175,55,0.2)] relative z-10 font-medium">
                        Submit Inquiry
                    </Link>
                </div>
            </div>
        </div>
    );
}
