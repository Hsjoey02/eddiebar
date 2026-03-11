'use client';

import { useState, useMemo } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, CheckCircle2, Plus, ChevronRight, ChevronLeft, Mail } from 'lucide-react';
import { format, addDays, isSameDay, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, addMonths, subMonths, isBefore, startOfDay, isSameMonth, isToday, parseISO, getDay } from 'date-fns';

import { createBooking } from '@/app/actions/booking';

type Step = 'LOGISTICS' | 'UPSELLS' | 'GUEST' | 'REVIEW' | 'CONFIRM';

export interface BookingData {
    date?: string;
    timeWindowStart?: string;
    partySize?: number;
    selectedAddonIds?: string[];
    name?: string;
    email?: string;
    phone?: string;
    preferredContact?: string;
    specialRequests?: string;
    paymentChoice?: 'PAY_NOW' | 'HOLD' | 'PAY_LATER';
}

export interface ServiceWindowData {
    id: string;
    dayOfWeek: number;
    openTime: string;
    closeTime: string;
    isActive: boolean;
}

export default function BookingFlow({ addons, serviceWindows }: { addons: any[], serviceWindows?: ServiceWindowData[] }) {
    const [step, setStep] = useState<Step>('LOGISTICS');
    const [loading, setLoading] = useState(false);
    const [bookingData, setBookingData] = useState<BookingData>({
        selectedAddonIds: [],
        paymentChoice: 'PAY_LATER'
    });
    const [currentMonth, setCurrentMonth] = useState(startOfMonth(new Date()));
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [referenceCode, setReferenceCode] = useState<string>('');

    const handleNext = async (nextStep: Step, data?: Partial<BookingData>) => {
        const newData = { ...bookingData, ...data };
        setBookingData(newData);
        setStep(nextStep);
    };

    const handleConfirm = async () => {
        setLoading(true);
        setSubmitError(null);
        try {
            const payload = {
                date: bookingData.date,
                time: bookingData.timeWindowStart || '21:00',
                partySize: bookingData.partySize,
                upsellIds: bookingData.selectedAddonIds,
                paymentChoice: bookingData.paymentChoice,
                name: bookingData.name,
                email: bookingData.email,
                phone: bookingData.phone,
                preferredContact: bookingData.preferredContact?.toLowerCase() || 'email',
                celebrationType: 'none',
                specialRequests: bookingData.specialRequests
            };
            const res = await createBooking(payload);
            if (res.success && res.reference) {
                setReferenceCode(res.reference);
                setStep('CONFIRM');
            } else {
                setSubmitError(res.error || "Failed to confirm booking. Please try again.");
            }
        } catch (e) {
            setSubmitError("Network error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleBack = (prevStep: Step) => setStep(prevStep);

    const toggleAddon = (id: string) => {
        const current = bookingData.selectedAddonIds || [];
        const next = current.includes(id) ? current.filter(x => x !== id) : [...current, id];
        setBookingData({ ...bookingData, selectedAddonIds: next });
    };

    const addonsSubtotal = useMemo(() => {
        return (bookingData.selectedAddonIds || []).reduce((sum, id) => {
            const addon = addons.find(a => a.id === id);
            return sum + (addon?.priceJpy || 0);
        }, 0);
    }, [bookingData.selectedAddonIds, addons]);

    const calendarDays = useMemo(() => {
        const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 1 });
        const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 1 });
        return eachDayOfInterval({ start, end });
    }, [currentMonth]);

    // Use default strict hours if no dynamic windows provided
    const defaultWindows: ServiceWindowData[] = [
        { id: "0", dayOfWeek: 0, openTime: "21:00", closeTime: "04:00", isActive: false }, // Sun
        { id: "1", dayOfWeek: 1, openTime: "21:00", closeTime: "04:00", isActive: false }, // Mon
        { id: "2", dayOfWeek: 2, openTime: "21:00", closeTime: "04:00", isActive: true },  // Tue
        { id: "3", dayOfWeek: 3, openTime: "21:00", closeTime: "04:00", isActive: true },  // Wed
        { id: "4", dayOfWeek: 4, openTime: "21:00", closeTime: "04:00", isActive: true },  // Thu
        { id: "5", dayOfWeek: 5, openTime: "21:00", closeTime: "05:00", isActive: true },  // Fri
        { id: "6", dayOfWeek: 6, openTime: "21:00", closeTime: "05:00", isActive: true },  // Sat
    ];

    const windows = serviceWindows?.length ? serviceWindows : defaultWindows;
    const selectedDateObj = bookingData.date ? parseISO(bookingData.date) : null;
    const dayOfWeek = selectedDateObj ? getDay(selectedDateObj) : null;
    const activeWindow = dayOfWeek !== null ? windows.find(w => w.dayOfWeek === dayOfWeek) : null;
    
    const isClosed = activeWindow ? !activeWindow.isActive : true;

    // Generate times based on activeWindow
    const availableTimes = useMemo(() => {
        if (!activeWindow || !activeWindow.isActive) return [];
        
        const times = [];
        let [currentH, currentM] = activeWindow.openTime.split(':').map(Number);
        const [closeH, closeM] = activeWindow.closeTime.split(':').map(Number);

        // Simple loop handling overnight periods (e.g. 21:00 to 04:00)
        let totalMinutes = currentH * 60 + currentM;
        const endMinutes = closeH * 60 + closeM + (closeH < currentH ? 24 * 60 : 0);

        while (totalMinutes <= endMinutes) {
            const h = Math.floor(totalMinutes / 60) % 24;
            const m = totalMinutes % 60;
            times.push(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`);
            totalMinutes += 30; // 30 min intervals
        }
        return times;
    }, [activeWindow]);

    return (
        <div className="min-h-screen bg-background pt-32 pb-24 px-6 relative overflow-hidden text-zinc-300">
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[150px] pointer-events-none" />
            <div className="max-w-2xl mx-auto relative z-10">

                {/* Progress Header */}
                <div className="mb-12 flex justify-between items-center border-b border-white/5 pb-6">
                    <h1 className="text-xl md:text-2xl font-serif text-white uppercase tracking-[0.2em]">Eddie Bar Reservation</h1>
                    <span className="text-primary font-mono text-xs tracking-[0.3em] uppercase">{step}</span>
                </div>

                <AnimatePresence mode="wait">

                    {/* STEP 1: LOGISTICS */}
                    {step === 'LOGISTICS' && (
                        <m.div key="logistics" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-12">
                            <div>
                                <h2 className="text-fluid-h2 font-serif text-white mb-4 tracking-wide leading-tight">Plan your evening.</h2>
                                <p className="text-zinc-400 text-fluid-body font-light leading-relaxed max-w-xl">Select your preferred date, time, and party size.</p>
                            </div>

                            <div className="space-y-4 pt-8 pb-12">
                                {/* Date Selection */}
                                <div className="space-y-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-8 h-[1px] bg-primary/40 block" />
                                        <h3 className="text-sm font-mono uppercase tracking-[0.4em] text-primary">1. Select Date</h3>
                                    </div>
                                    <div className="bg-zinc-950/30 border border-white/5 py-8 px-4 md:px-8">
                                        <div className="flex items-center justify-between mb-8 px-2">
                                            <h4 className="text-fluid-h3 font-serif text-white tracking-wide">{format(currentMonth, 'MMMM yyyy')}</h4>
                                            <div className="flex gap-2">
                                                <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} disabled={isBefore(currentMonth, startOfMonth(new Date()))} className="p-3 hover:bg-white/5 border border-white/10 transition-colors disabled:opacity-20 text-zinc-400 group relative overflow-hidden">
                                                    <div className="absolute inset-0 bg-primary/5 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-in-out" />
                                                    <ChevronLeft size={16} className="relative z-10" />
                                                </button>
                                                <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="p-3 hover:bg-white/5 border border-white/10 transition-colors text-zinc-400 group relative overflow-hidden">
                                                    <div className="absolute inset-0 bg-primary/5 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-in-out" />
                                                    <ChevronRight size={16} className="relative z-10" />
                                                </button>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-7 mb-2">
                                            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                                                <div key={day} className="text-center text-xs font-mono uppercase tracking-[0.2em] text-zinc-500 pb-4">{day}</div>
                                            ))}
                                            {calendarDays.map((day, i) => {
                                                const dateStr = format(day, 'yyyy-MM-dd');
                                                const isSelected = bookingData.date === dateStr;
                                                const isPast = isBefore(day, startOfDay(new Date()));
                                                const isCurrentMonth = isSameMonth(day, currentMonth);

                                                return (
                                                    <button
                                                        key={`${dateStr}-${i}`}
                                                        onClick={() => !isPast && setBookingData({ ...bookingData, date: dateStr })}
                                                        disabled={isPast}
                                                        className={`relative h-16 flex flex-col items-center justify-center transition-all duration-500 group border border-transparent 
                                                            ${!isCurrentMonth ? 'opacity-30' : ''} 
                                                            ${isPast ? 'opacity-20 cursor-not-allowed' : 'hover:border-white/20 hover:bg-zinc-900/30 cursor-pointer'}
                                                            ${isSelected ? 'text-white z-10' : 'text-zinc-400'}
                                                        `}
                                                    >
                                                        {isSelected && (
                                                            <m.div
                                                                layoutId="activeDate"
                                                                className="absolute inset-0 bg-primary/10 border border-primary/50"
                                                                initial={false}
                                                                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                                            />
                                                        )}
                                                        <span className={`relative z-10 text-xl font-serif tracking-wide ${isToday(day) && !isSelected && !isPast ? 'text-primary' : ''}`}>{format(day, 'd')}</span>
                                                        <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                                    </button>
                                                )
                                            })}
                                        </div>
                                    </div>
                                </div>

                                {/* Time Selection & Closed States */}
                                <AnimatePresence>
                                    {bookingData.date && isClosed && (
                                        <m.div
                                            initial={{ opacity: 0, height: 0, y: 20 }}
                                            animate={{ opacity: 1, height: 'auto', y: 0 }}
                                            className="space-y-6 overflow-hidden pt-6"
                                        >
                                            <div className="p-12 border border-white/5 bg-zinc-950/50 text-center space-y-6 relative overflow-hidden group">
                                                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-[100px] pointer-events-none" />
                                                <div className="w-12 h-12 mx-auto border border-primary/30 flex items-center justify-center rounded-full bg-primary/5">
                                                    <span className="text-primary font-serif italic text-lg">E</span>
                                                </div>
                                                <h3 className="text-fluid-h3 font-serif text-white tracking-wide">Standard Service Unavailable</h3>
                                                <p className="text-zinc-400 font-light text-fluid-body max-w-lg mx-auto leading-relaxed">
                                                    Eddie Bar is closed for standard reservations on Sundays and Mondays. For private event inquiries or special requests, please connect with our concierge.
                                                </p>
                                                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                                                    <a href="mailto:concierge@eddiebar.com" className="flex items-center gap-3 text-xs font-mono uppercase tracking-[0.2em] text-primary hover:text-zinc-950 transition-all duration-500 border border-primary/30 hover:bg-primary px-8 py-4 bg-primary/5">
                                                        <Mail size={14} /> Contact Concierge
                                                    </a>
                                                </div>
                                            </div>
                                        </m.div>
                                    )}

                                    {bookingData.date && !isClosed && (
                                        <m.div
                                            initial={{ opacity: 0, height: 0, y: 20 }}
                                            animate={{ opacity: 1, height: 'auto', y: 0 }}
                                            className="space-y-6 overflow-hidden pt-6"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="w-8 h-[1px] bg-primary/40 block" />
                                                <h3 className="text-sm font-mono uppercase tracking-[0.4em] text-primary">2. Arrival Time</h3>
                                            </div>
                                            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                                                {availableTimes.map(t => {
                                                    const isSelected = bookingData.timeWindowStart === t;
                                                    return (
                                                        <button
                                                            key={t}
                                                            onClick={() => setBookingData({ ...bookingData, timeWindowStart: t })}
                                                            className={`relative py-5 border transition-all duration-500 font-mono text-sm tracking-widest overflow-hidden group ${isSelected ? 'border-primary/50 text-white shadow-[0_0_15px_rgba(212,175,55,0.15)]' : 'border-white/5 bg-zinc-950/30 text-zinc-500 hover:border-white/20 hover:text-white hover:bg-zinc-900/30'}`}
                                                        >
                                                            {isSelected && (
                                                                <m.div
                                                                    layoutId="activeTime"
                                                                    className="absolute inset-0 bg-primary/10 border border-primary/50"
                                                                    initial={false}
                                                                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                                                />
                                                            )}
                                                            <span className="relative z-10">{t}</span>
                                                        </button>
                                                    )
                                                })}
                                            </div>
                                            <div className="flex justify-center pt-6">
                                                <p className="text-xs font-mono text-zinc-600 uppercase tracking-widest flex items-center gap-2">
                                                    Requesting alternate timing? <a href="mailto:concierge@eddiebar.com" className="text-primary hover:text-white transition-colors underline underline-offset-4 decoration-primary/30">Contact Concierge</a>
                                                </p>
                                            </div>
                                        </m.div>
                                    )}
                                </AnimatePresence>

                                {/* Party Size Selection */}
                                <AnimatePresence>
                                    {bookingData.timeWindowStart && (
                                        <m.div
                                            initial={{ opacity: 0, height: 0, y: 20 }}
                                            animate={{ opacity: 1, height: 'auto', y: 0 }}
                                            className="space-y-6 overflow-hidden pt-6"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="w-8 h-[1px] bg-primary/40 block" />
                                                <h3 className="text-sm font-mono uppercase tracking-[0.4em] text-primary">3. Party Size</h3>
                                            </div>
                                            <div className="relative">
                                                <div className="absolute left-0 top-0 bottom-4 w-12 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none hidden md:block" />
                                                <div className="absolute right-0 top-0 bottom-4 w-12 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none hidden md:block" />
                                                <div className="flex gap-4 overflow-x-auto pb-6 scrollbar-hide snap-x px-2 md:px-12">
                                                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, '11+'].map(n => {
                                                        const isSelected = bookingData.partySize === (typeof n === 'number' ? n : 12);
                                                        return (
                                                            <button
                                                                key={n}
                                                                onClick={() => setBookingData({ ...bookingData, partySize: typeof n === 'number' ? n : 12 })}
                                                                className={`relative snap-center shrink-0 w-[72px] h-[72px] rounded-full border flex items-center justify-center transition-all duration-500 font-serif text-2xl overflow-hidden group ${isSelected ? 'border-primary/50 text-white shadow-[0_0_20px_rgba(212,175,55,0.1)]' : 'border-white/5 bg-zinc-950/30 text-zinc-500 hover:border-white/20 hover:text-white hover:bg-zinc-900/30'}`}
                                                            >
                                                                {isSelected && (
                                                                    <m.div
                                                                        layoutId="activeParty"
                                                                        className="absolute inset-0 bg-primary/10 border border-primary/50 rounded-full"
                                                                        initial={false}
                                                                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                                                    />
                                                                )}
                                                                <span className="relative z-10">{n}</span>
                                                            </button>
                                                        )
                                                    })}
                                                </div>
                                            </div>
                                            {bookingData.partySize === 12 && (
                                                <m.p initial={{opacity: 0}} animate={{opacity: 1}} className="text-sm font-mono text-amber-500/80 tracking-widest uppercase mt-4 border border-amber-500/20 bg-amber-500/5 p-4 md:mx-0">
                                                    For parties larger than 10, a concierge will contact you to confirm seating arrangements.
                                                </m.p>
                                            )}
                                        </m.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            <button
                                onClick={() => handleNext('UPSELLS')}
                                disabled={!bookingData.date || !bookingData.timeWindowStart || !bookingData.partySize}
                                className="w-full py-5 bg-transparent border border-white/10 hover:border-primary text-zinc-300 hover:text-white font-medium uppercase tracking-[0.3em] text-sm transition-all duration-500 disabled:opacity-20 disabled:hover:border-white/10 disabled:hover:text-zinc-300 mt-12 flex justify-center items-center gap-4 relative overflow-hidden group">
                                <div className="absolute inset-0 bg-primary/10 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-in-out" />
                                <span className="relative z-10">Continue to Experiences</span> <ArrowRight size={16} className="relative z-10 group-hover:translate-x-1 transition-transform" />
                            </button>
                        </m.div>
                    )}

                    {/* STEP 2: UPSELLS */}
                    {step === 'UPSELLS' && (
                        <m.div key="upsells" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-12">
                            <button onClick={() => handleBack('LOGISTICS')} className="text-zinc-400 hover:text-white uppercase tracking-[0.2em] text-sm flex items-center gap-2 mb-4 transition-colors">
                                <ArrowLeft size={16} /> Back to Date & Time
                            </button>

                            <div>
                                <h2 className="text-fluid-h2 font-serif text-white mb-4 tracking-wide leading-tight">Enhance your evening.</h2>
                                <p className="text-zinc-400 text-fluid-body font-light leading-relaxed max-w-xl">Curate your experience with exclusive service additions and packages.</p>
                            </div>

                            <div className="space-y-6 pt-4">
                                {addons.map((addon) => {
                                    const isSelected = (bookingData.selectedAddonIds || []).includes(addon.id);
                                    return (
                                        <div key={addon.id} onClick={() => toggleAddon(addon.id)} className={`p-8 border cursor-pointer transition-all duration-500 group relative overflow-hidden ${isSelected ? 'border-primary bg-primary/5' : 'border-white/5 bg-zinc-950/40 hover:bg-zinc-900/60 hover:border-white/20'}`}>
                                            {isSelected && <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-bl-[100px] pointer-events-none" />}
                                            <div className="flex justify-between items-start md:items-center flex-col md:flex-row gap-6 relative z-10">
                                                <div>
                                                    <p className="text-sm text-zinc-400 font-mono tracking-[0.3em] mb-3 uppercase">{addon.type.replace('_', ' ')}</p>
                                                    <h4 className={`font-serif text-fluid-h4 tracking-wide ${isSelected ? 'text-primary' : 'text-zinc-100 group-hover:text-white transition-colors'}`}>{addon.name}</h4>
                                                </div>
                                                <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
                                                    <span className="font-mono text-zinc-300 text-lg">¥{addon.priceJpy.toLocaleString()}</span>
                                                    <div className={`w-12 h-12 rounded-none border flex items-center justify-center transition-all duration-500 ${isSelected ? 'border-primary bg-primary text-zinc-950' : 'border-white/20 text-zinc-400 group-hover:border-white/50 group-hover:text-white'}`}>
                                                        {isSelected ? <CheckCircle2 size={24} strokeWidth={1.5} /> : <Plus size={24} strokeWidth={1.5} />}
                                                    </div>
                                                </div>
                                            </div>
                                            {addon.description && (
                                                <div className="mt-8 text-fluid-body text-zinc-400 font-light leading-relaxed border-t border-white/5 pt-6 relative z-10 max-w-2xl">
                                                    {addon.description}
                                                </div>
                                            )}
                                        </div>
                                    )
                                })}
                                {addons.length === 0 && <p className="text-zinc-500 italic font-light p-8 border border-white/5 text-center">No add-ons available at this time.</p>}
                            </div>

                            <button onClick={() => handleNext('GUEST')} className="w-full py-5 bg-transparent border border-white/10 hover:border-primary text-zinc-300 hover:text-white font-medium uppercase tracking-[0.3em] text-sm transition-all duration-500 mt-12 flex justify-center items-center gap-4 relative overflow-hidden group">
                                <div className="absolute inset-0 bg-primary/10 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-in-out" />
                                <span className="relative z-10">Continue to Guest Details</span> <ArrowRight size={16} className="relative z-10 group-hover:translate-x-1 transition-transform" />
                            </button>
                        </m.div>
                    )}

                    {/* STEP 3: GUEST */}
                    {step === 'GUEST' && (
                        <m.div key="guest" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-12">
                            <button onClick={() => handleBack('UPSELLS')} className="text-zinc-400 hover:text-white uppercase tracking-[0.2em] text-sm flex items-center gap-2 mb-4 transition-colors">
                                <ArrowLeft size={16} /> Back
                            </button>

                            <div>
                                <h2 className="text-fluid-h2 font-serif text-white mb-4 tracking-wide leading-tight">Guest Information.</h2>
                                <p className="text-zinc-400 text-fluid-body font-light leading-relaxed max-w-xl">Provide your details to complete the reservation.</p>
                            </div>

                            <div className="space-y-10 pt-4">
                                <div className="space-y-2 group">
                                    <label className="text-sm uppercase tracking-[0.3em] text-zinc-500 font-medium group-focus-within:text-primary transition-colors">Full Name <span className="text-primary">*</span></label>
                                    <input type="text" value={bookingData.name || ''} onChange={e => setBookingData({ ...bookingData, name: e.target.value })} className="w-full text-lg bg-transparent border-b border-white/10 px-0 py-3 text-zinc-200 focus:border-primary outline-none transition-colors hover:border-white/30 placeholder:text-zinc-700 placeholder:font-light" placeholder="As it appears on ID" />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                    <div className="space-y-2 group">
                                        <label className="text-sm uppercase tracking-[0.3em] text-zinc-500 font-medium group-focus-within:text-primary transition-colors">Email Address <span className="text-primary">*</span></label>
                                        <input type="email" value={bookingData.email || ''} onChange={e => setBookingData({ ...bookingData, email: e.target.value })} className="w-full text-lg bg-transparent border-b border-white/10 px-0 py-3 text-zinc-200 focus:border-primary outline-none transition-colors hover:border-white/30" />
                                    </div>
                                    <div className="space-y-2 group">
                                        <label className="text-sm uppercase tracking-[0.3em] text-zinc-500 font-medium group-focus-within:text-primary transition-colors">Phone Number</label>
                                        <input type="tel" value={bookingData.phone || ''} onChange={e => setBookingData({ ...bookingData, phone: e.target.value })} className="w-full text-lg bg-transparent border-b border-white/10 px-0 py-3 text-zinc-200 focus:border-primary outline-none transition-colors hover:border-white/30" />
                                    </div>
                                </div>
                                <div className="space-y-2 group pt-2">
                                    <label className="text-sm uppercase tracking-[0.3em] text-zinc-500 font-medium group-focus-within:text-primary transition-colors">Preferred Contact Method</label>
                                    <select value={bookingData.preferredContact || 'EMAIL'} onChange={e => setBookingData({ ...bookingData, preferredContact: e.target.value })} className="w-full text-lg bg-zinc-950 border-b border-white/10 px-0 py-4 text-zinc-200 focus:border-primary outline-none transition-colors font-mono appearance-none hover:border-white/30 cursor-pointer">
                                        <option value="EMAIL">Email</option>
                                        <option value="PHONE">Phone</option>
                                        <option value="WHATSAPP">WhatsApp</option>
                                        <option value="LINE">LINE</option>
                                    </select>
                                </div>
                                <div className="space-y-2 group pt-2">
                                    <label className="text-sm uppercase tracking-[0.3em] text-zinc-500 font-medium group-focus-within:text-primary transition-colors">Special Requests (Optional)</label>
                                    <textarea value={bookingData.specialRequests || ''} onChange={e => setBookingData({ ...bookingData, specialRequests: e.target.value })} className="w-full text-lg bg-transparent border-b border-white/10 px-0 py-3 text-zinc-200 h-24 resize-none focus:border-primary outline-none transition-colors hover:border-white/30 placeholder:text-zinc-700 placeholder:font-light" placeholder="Let us know if you are celebrating a special occasion..." />
                                </div>
                            </div>

                            <button onClick={() => handleNext('REVIEW')} disabled={!bookingData.name || (!bookingData.email && !bookingData.phone)} className="w-full py-5 bg-transparent border border-white/10 hover:border-primary text-zinc-300 hover:text-white font-medium uppercase tracking-[0.3em] text-sm transition-all duration-500 disabled:opacity-20 disabled:hover:border-white/10 disabled:hover:text-zinc-300 mt-12 flex justify-center items-center gap-4 relative overflow-hidden group">
                                <div className="absolute inset-0 bg-primary/10 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-in-out" />
                                <span className="relative z-10">Continue to Review</span> <ArrowRight size={16} className="relative z-10 group-hover:translate-x-1 transition-transform" />
                            </button>
                        </m.div>
                    )}

                    {/* STEP 4: REVIEW & PAY */}
                    {step === 'REVIEW' && (
                        <m.div key="review" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-12">
                            <button onClick={() => handleBack('GUEST')} className="text-zinc-400 hover:text-white uppercase tracking-[0.2em] text-sm flex items-center gap-2 mb-4 transition-colors">
                                <ArrowLeft size={16} /> Edit Details
                            </button>

                            <h2 className="text-fluid-h2 font-serif text-white mb-8 tracking-wide leading-tight">Review & Finalize.</h2>

                            <div className="space-y-12">
                                {/* Order Summary */}
                                <div className="bg-zinc-950 border border-white/5 p-8 md:p-10 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-bl-[200px] pointer-events-none" />
                                    <h3 className="flex items-center gap-4 text-sm uppercase tracking-[0.4em] font-mono text-primary mb-8">
                                        <div className="w-8 h-[1px] bg-primary/40 block" />
                                        Reservation Summary
                                    </h3>

                                    <div className="flex flex-col md:flex-row justify-between md:items-baseline gap-2 mb-8 border-b border-white/5 pb-8">
                                        <span className="text-fluid-h4 font-serif text-white tracking-wide">Eddie Bar Reservation</span>
                                        <span className="text-zinc-400 font-mono text-sm uppercase tracking-widest">{bookingData.date} @ {bookingData.timeWindowStart} <span className="mx-2 text-white/20">|</span> {bookingData.partySize} Guests</span>
                                    </div>

                                    <div className="space-y-4">
                                        {(bookingData.selectedAddonIds || []).map(id => {
                                            const addon = addons.find(a => a.id === id);
                                            return (
                                                <div key={id} className="flex justify-between items-end pb-4 border-b border-white/5 border-dashed">
                                                    <div className="space-y-1">
                                                        <span className="text-sm uppercase tracking-[0.3em] font-mono text-zinc-500">{addon?.type.replace('_', ' ')}</span>
                                                        <p className="text-zinc-300 font-serif text-lg tracking-wide">{addon?.name}</p>
                                                    </div>
                                                    <span className="text-zinc-300 font-mono text-base tracking-wider">¥{addon?.priceJpy.toLocaleString()}</span>
                                                </div>
                                            )
                                        })}
                                    </div>

                                    <div className="pt-8 flex justify-between items-baseline mt-4 border-b border-white/5 pb-4">
                                        <span className="text-zinc-500 text-sm uppercase tracking-[0.4em] font-mono">Cover Charge ({bookingData.partySize} Guests)</span>
                                        <span className="text-zinc-400 font-mono text-base tracking-wider">¥{((bookingData.partySize || 1) * 4000).toLocaleString()}</span>
                                    </div>

                                    <div className="pt-4 flex justify-between items-baseline mt-4 border-b border-white/5 pb-4">
                                        <span className="text-zinc-500 text-sm uppercase tracking-[0.4em] font-mono">Experiences Subtotal</span>
                                        <span className="text-zinc-400 font-mono text-base tracking-wider">¥{addonsSubtotal.toLocaleString()}</span>
                                    </div>

                                    <div className="pt-4 flex justify-between items-baseline mt-4 mb-4">
                                        <span className="text-zinc-500 text-sm uppercase tracking-[0.4em] font-mono">Estimated Total</span>
                                        <span className="text-primary font-mono text-3xl tracking-wider">¥{((bookingData.partySize || 1) * 4000 + addonsSubtotal).toLocaleString()}</span>
                                    </div>
                                </div>

                                {/* Payment Selector */}
                                <div className="space-y-6">
                                    <h3 className="flex items-center gap-4 text-sm uppercase tracking-[0.4em] font-mono text-primary mb-8 pt-4">
                                        <div className="w-8 h-[1px] bg-primary/40 block" />
                                        Payment Method
                                    </h3>
                                    <div className="grid grid-cols-1 gap-6">
                                        <label className={`p-8 border cursor-pointer transition-all duration-500 flex items-start gap-6 group ${bookingData.paymentChoice === 'PAY_NOW' ? 'border-primary bg-primary/5' : 'border-white/5 bg-zinc-950 hover:border-white/20 hover:bg-zinc-900/50'}`}>
                                            <div className={`mt-1 flex-shrink-0 w-6 h-6 rounded-full border flex items-center justify-center transition-colors ${bookingData.paymentChoice === 'PAY_NOW' ? 'border-primary' : 'border-white/30 group-hover:border-white/60'}`}>
                                                {bookingData.paymentChoice === 'PAY_NOW' && <div className="w-3 h-3 rounded-full bg-primary" />}
                                            </div>
                                            <div>
                                                <div className="font-serif text-xl text-white tracking-wide mb-2">Pay Subtotal Now</div>
                                                <div className="text-base text-zinc-400 font-light leading-relaxed">Secure your reservation & experiences instantly via secure credit card checkout.</div>
                                            </div>
                                        </label>
                                        <label className={`p-8 border cursor-pointer transition-all duration-500 flex items-start gap-6 group ${bookingData.paymentChoice === 'HOLD' ? 'border-primary bg-primary/5' : 'border-white/5 bg-zinc-950 hover:border-white/20 hover:bg-zinc-900/50'}`}>
                                            <div className={`mt-1 flex-shrink-0 w-6 h-6 rounded-full border flex items-center justify-center transition-colors ${bookingData.paymentChoice === 'HOLD' ? 'border-primary' : 'border-white/30 group-hover:border-white/60'}`}>
                                                {bookingData.paymentChoice === 'HOLD' && <div className="w-3 h-3 rounded-full bg-primary" />}
                                            </div>
                                            <div>
                                                <div className="font-serif text-xl text-white tracking-wide mb-2">Card Authorization Hold</div>
                                                <div className="text-base text-zinc-400 font-light leading-relaxed">Hold your card without charging to guarantee your table. Settle the bill in person.</div>
                                            </div>
                                        </label>
                                        <label className={`p-8 border cursor-pointer transition-all duration-500 flex items-start gap-6 group ${bookingData.paymentChoice === 'PAY_LATER' ? 'border-primary bg-primary/5' : 'border-white/5 bg-zinc-950 hover:border-white/20 hover:bg-zinc-900/50'}`}>
                                            <div className={`mt-1 flex-shrink-0 w-6 h-6 rounded-full border flex items-center justify-center transition-colors ${bookingData.paymentChoice === 'PAY_LATER' ? 'border-primary' : 'border-white/30 group-hover:border-white/60'}`}>
                                                {bookingData.paymentChoice === 'PAY_LATER' && <div className="w-3 h-3 rounded-full bg-primary" />}
                                            </div>
                                            <div>
                                                <div className="font-serif text-xl text-white tracking-wide mb-2">Concierge Contact</div>
                                                <div className="text-base text-zinc-400 font-light leading-relaxed">Request your table and we will reach out to confirm via your preferred contact method.</div>
                                            </div>
                                        </label>
                                    </div>
                                </div>
                            </div>

                            {submitError && (
                                <div className="p-6 border border-red-500/20 bg-red-500/5 text-red-400 text-base font-light text-center backdrop-blur-sm">
                                    {submitError}
                                </div>
                            )}

                            <div className="pt-12">
                                <p className="text-zinc-500 text-sm uppercase tracking-[0.3em] text-center mb-8 leading-relaxed max-w-lg mx-auto">By confirming, you agree to Eddie Bar's entry policies and cancellation fees.</p>
                                <button onClick={handleConfirm} disabled={loading} className="w-full py-6 bg-primary text-zinc-950 font-medium uppercase tracking-[0.3em] text-sm hover:bg-white transition-all duration-500 disabled:opacity-50 font-bold overflow-hidden relative group">
                                    <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                                    <span className="relative z-10">{loading ? 'Processing Securely...' : 'Confirm Reservation'}</span>
                                </button>
                            </div>
                        </m.div>
                    )}

                    {/* STEP 5: CONFIRM */}
                    {step === 'CONFIRM' && (
                        <m.div key="confirm" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-24 px-6 md:px-12 space-y-12 bg-zinc-950/80 border border-white/5 shadow-2xl backdrop-blur-md relative overflow-hidden">
                            <div className="absolute top-0 inset-x-0 h-[100px] bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
                            <div className="w-24 h-24 bg-primary/5 rounded-full flex items-center justify-center mx-auto border border-primary/20 relative z-10">
                                <CheckCircle2 className="text-primary" size={40} strokeWidth={1} />
                            </div>
                            <div className="relative z-10">
                                <span className="text-sm uppercase tracking-[0.4em] font-mono text-primary mb-6 block">Confirmed</span>
                                <h2 className="text-fluid-h2 font-serif text-white tracking-wide mb-8">Reservation Secure.</h2>
                                <p className="text-zinc-400 font-light leading-loose max-w-md mx-auto text-fluid-body-large">
                                    Your reference code is <br /><span className="text-white font-mono tracking-widest text-2xl mt-4 block bg-white/5 py-4 border border-white/10">{referenceCode}</span>
                                </p>
                            </div>

                            <div className="w-16 h-[1px] bg-primary/30 mx-auto relative z-10" />

                            <p className="text-zinc-500 text-base font-light leading-relaxed max-w-sm mx-auto relative z-10">
                                A secure confirmation has been dispatched to your email. We eagerly anticipate hosting your evening.
                            </p>
                        </m.div>
                    )}

                </AnimatePresence>
            </div>
        </div>
    );
}
