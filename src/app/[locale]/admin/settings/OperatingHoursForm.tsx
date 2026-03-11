'use client';

import { useTransition, useState } from 'react';
import { updateServiceWindows } from './actions';
import { toast } from 'sonner';

type ServiceWindowRaw = {
    id: string;
    dayOfWeek: number;
    openTime: string;
    closeTime: string;
    isActive: boolean;
};

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const TIMES = [
    "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30",
    "22:00", "22:30", "23:00", "23:30", "00:00", "00:30", "01:00", "01:30",
    "02:00", "02:30", "03:00", "03:30", "04:00", "04:30", "05:00", "05:30", "06:00"
];

export function OperatingHoursForm({ initialData }: { initialData: ServiceWindowRaw[] }) {
    const [isPending, startTransition] = useTransition();

    // Ensure we have 7 days even if the DB is empty
    const [windows, setWindows] = useState<ServiceWindowRaw[]>(() => {
        const result = [];
        for (let i = 0; i < 7; i++) {
            const existing = initialData.find(w => w.dayOfWeek === i);
            result.push(existing || {
                id: `new-${i}`,
                dayOfWeek: i,
                openTime: '21:00',
                closeTime: '04:00',
                isActive: false
            });
        }
        return result;
    });

    const handleToggle = (dayIndex: number) => {
        const next = [...windows];
        next[dayIndex].isActive = !next[dayIndex].isActive;
        setWindows(next);
    };

    const handleTimeChange = (dayIndex: number, field: 'openTime' | 'closeTime', value: string) => {
        const next = [...windows];
        next[dayIndex][field] = value;
        setWindows(next);
    };

    const handleSubmit = async () => {
        startTransition(async () => {
             const payload = windows.map(w => ({
                 dayOfWeek: w.dayOfWeek,
                 openTime: w.openTime,
                 closeTime: w.closeTime,
                 isActive: w.isActive
             }));

             const res = await updateServiceWindows(payload);
             if (res.success) {
                 toast.success("Operating hours updated. The booking calendar has been updated globally.");
             } else {
                 toast.error("Failed to update operating hours.");
             }
        });
    };

    return (
        <div className="space-y-8 pb-8 border-b border-zinc-800">
            <div>
                <h3 className="font-serif text-2xl text-white tracking-wide">Operating Hours</h3>
                <p className="text-zinc-500 text-sm mt-2">These hours directly control availability on the public Booking calendar. Marked 'Closed' days will prompt guests to contact the Concierge instead.</p>
            </div>

            <div className="space-y-4">
                {windows.map((win) => {
                    const isClosed = !win.isActive;
                    return (
                        <div key={win.dayOfWeek} className={`flex flex-col md:flex-row md:items-center justify-between p-4 border rounded-lg transition-colors ${isClosed ? 'border-zinc-800/50 bg-zinc-950/50' : 'border-zinc-800 bg-zinc-900/50'}`}>
                            <div className="flex items-center gap-4 mb-4 md:mb-0 w-48">
                                <button 
                                    onClick={() => handleToggle(win.dayOfWeek)}
                                    className={`w-12 h-6 rounded-full relative transition-colors ${!isClosed ? 'bg-primary' : 'bg-zinc-800'}`}
                                >
                                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${!isClosed ? 'right-1' : 'left-1'}`} />
                                </button>
                                <span className={`font-mono uppercase tracking-widest text-sm ${!isClosed ? 'text-zinc-200' : 'text-zinc-600'}`}>
                                    {DAYS[win.dayOfWeek]}
                                </span>
                            </div>

                            <div className={`flex items-center gap-4 ${isClosed ? 'opacity-30 pointer-events-none' : ''}`}>
                                <select 
                                    value={win.openTime} 
                                    onChange={(e) => handleTimeChange(win.dayOfWeek, 'openTime', e.target.value)}
                                    className="bg-zinc-950 border border-zinc-800 text-zinc-300 p-2 rounded font-mono text-sm w-28 focus:border-primary outline-none"
                                >
                                    {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
                                </select>
                                <span className="text-zinc-600 font-mono">-</span>
                                <select 
                                    value={win.closeTime} 
                                    onChange={(e) => handleTimeChange(win.dayOfWeek, 'closeTime', e.target.value)}
                                    className="bg-zinc-950 border border-zinc-800 text-zinc-300 p-2 rounded font-mono text-sm w-28 focus:border-primary outline-none"
                                >
                                    {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
                                </select>
                            </div>
                            
                            <div className="w-16 text-right hidden md:block">
                                {isClosed && <span className="text-zinc-600 text-xs uppercase font-mono tracking-widest">Closed</span>}
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="flex justify-end pt-4">
                <button 
                    onClick={handleSubmit} 
                    disabled={isPending} 
                    className="bg-primary text-primary-foreground px-8 py-3 rounded text-sm uppercase tracking-widest font-bold disabled:opacity-50 hover:bg-white transition-colors"
                >
                    {isPending ? 'Syncing...' : 'Save Operating Hours'}
                </button>
            </div>
        </div>
    );
}
