import { getSiteSettings } from '@/lib/settings';

export default async function GalleryPage() {
    const siteConfig = await getSiteSettings();
    return (
        <div className="bg-zinc-950 min-h-screen pt-32 pb-24 px-6 w-full">
            <div className="max-w-7xl mx-auto space-y-16">
                <div className="text-center space-y-6">
                    <h1 className="text-4xl md:text-5xl font-serif text-primary">Atmosphere</h1>
                    <p className="text-zinc-400 font-light leading-relaxed">
                        A glimpse into the nights at {siteConfig.name}.
                    </p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                    {siteConfig.images.gallery.map((url: string, i: number) => (
                        <div
                            key={i}
                            className={`bg-zinc-900 group overflow-hidden relative ${i % 5 === 0 ? 'aspect-square md:col-span-2 md:row-span-2' : 'aspect-square'}`}
                        >
                            <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/20 transition-colors duration-500 z-10" />
                            <div
                                className="w-full h-full bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                                style={{ backgroundImage: `url('${url}')` }}
                            />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
