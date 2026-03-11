import { getSiteSettings } from '@/lib/settings';
import { MapPin, Clock, Phone, Mail, Instagram } from 'lucide-react';

export default async function ContactPage() {
    const siteConfig = await getSiteSettings();
    return (
        <div className="bg-background min-h-screen pt-40 pb-32 px-6 w-full relative">
            <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[150px] pointer-events-none" />
            <div className="max-w-5xl mx-auto space-y-24 relative z-10">
                <div className="text-center space-y-10">
                    <span className="text-primary font-mono text-xs tracking-[0.4em] uppercase">Connect</span>
                    <h1 className="text-5xl md:text-6xl font-serif text-white tracking-wide">Access & Contact</h1>
                    <div className="w-[1px] h-12 bg-gradient-to-b from-primary/50 to-transparent mx-auto mt-8" />
                    <p className="text-zinc-400 font-light max-w-xl mx-auto leading-relaxed mt-8">
                        Find your way to Roppongi&apos;s finest. For immediate assistance regarding tonight&apos;s reservations, please call us directly.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
                    <div className="space-y-12">
                        <div>
                            <h3 className="text-xl font-serif text-zinc-200 mb-6 flex items-center gap-3"><MapPin className="text-primary" /> Location</h3>
                            <p className="text-zinc-400 leading-relaxed font-light">
                                {siteConfig.name}<br />
                                {siteConfig.address.line1}
                                {siteConfig.address.line2 && <><br />{siteConfig.address.line2}</>}
                            </p>
                            <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-light">
                                {siteConfig.address.instructions}
                            </p>
                        </div>
                        <div>
                            <h3 className="text-xl font-serif text-zinc-200 mb-6 flex items-center gap-3"><Clock className="text-primary" /> Hours</h3>
                            <ul className="text-zinc-400 space-y-3 font-light">
                                {siteConfig.hours.map((h, i) => (
                                    <li key={i} className={`flex justify-between ${h.italic ? 'text-zinc-500 italic mt-4' : 'border-b border-white/5 pb-2'}`}>
                                        <span>{h.days}</span>
                                        <span>{h.time}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <h3 className="text-xl font-serif text-zinc-200 mb-6 flex items-center gap-3"><Phone className="text-primary" /> Contact</h3>
                            <ul className="text-zinc-400 space-y-4 font-light">
                                <li><a href={`tel:${siteConfig.contact.phone}`} className="hover:text-primary transition-colors text-lg">{siteConfig.contact.phone}</a></li>
                                <li className="flex gap-6 mt-6">
                                    <a href={`mailto:${siteConfig.contact.email}`} className="flex items-center gap-3 hover:text-primary transition-colors hover:-translate-y-1 duration-300"><Mail size={18} /> Email</a>
                                    <a href={`https://instagram.com/${siteConfig.contact.instagram.replace('@', '')}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 hover:text-primary transition-colors hover:-translate-y-1 duration-300"><Instagram size={18} /> {siteConfig.contact.instagram}</a>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div className="relative w-full h-[400px] md:h-auto border border-white/10 overflow-hidden shadow-2xl">
                        <iframe
                            src={`https://maps.google.com/maps?q=${encodeURIComponent(siteConfig.address.line1 + ' ' + (siteConfig.address.line2 || ''))}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                            width="100%"
                            height="100%"
                            style={{ border: 0, filter: 'invert(90%) hue-rotate(180deg) contrast(100%)' }}
                            allowFullScreen={false}
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                        />
                    </div>
                </div>

                <div className="border-t border-white/5 pt-24 text-center">
                    <span className="text-primary font-mono text-xs tracking-[0.4em] uppercase block mb-6">Inquiries</span>
                    <h2 className="text-3xl font-serif text-white mb-6">General Messages</h2>
                    <p className="text-zinc-400 mb-12 max-w-lg mx-auto font-light leading-relaxed">For lost and found, press, or recruitment, please use the contact form below.</p>
                    <form className="max-w-lg mx-auto space-y-8 text-left">
                        <div className="space-y-2 group">
                            <label className="text-xs uppercase tracking-[0.3em] text-zinc-500 font-medium group-focus-within:text-primary transition-colors">Name</label>
                            <input type="text" className="w-full bg-transparent border-b border-white/10 h-10 px-0 text-zinc-200 font-light focus:border-primary outline-none transition-colors hover:border-white/30" />
                        </div>
                        <div className="space-y-2 group">
                            <label className="text-xs uppercase tracking-[0.3em] text-zinc-500 font-medium group-focus-within:text-primary transition-colors">Email</label>
                            <input type="email" className="w-full bg-transparent border-b border-white/10 h-10 px-0 text-zinc-200 font-light focus:border-primary outline-none transition-colors hover:border-white/30" />
                        </div>
                        <div className="space-y-2 group">
                            <label className="text-xs uppercase tracking-[0.3em] text-zinc-500 font-medium group-focus-within:text-primary transition-colors">Message</label>
                            <textarea className="w-full bg-transparent border-b border-white/10 h-24 py-2 px-0 text-zinc-200 resize-none font-light focus:border-primary outline-none transition-colors hover:border-white/30" />
                        </div>
                        <button type="button" className="w-full mt-12 py-5 bg-transparent border border-white/10 hover:border-primary text-zinc-300 hover:text-white font-medium uppercase tracking-[0.3em] text-xs transition-all duration-500 flex justify-center items-center gap-4 relative overflow-hidden group">
                            <div className="absolute inset-0 bg-primary/10 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-in-out" />
                            <span className="relative z-10">Send Message</span>
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
