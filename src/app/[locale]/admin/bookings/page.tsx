import { Users, TrendingUp } from 'lucide-react';

export default function AdminBookingsPage() {
    // In reality, `const bookings = await db.booking.findMany(...)`
    const mockBookings = [
        { id: '1', name: 'James T.', pax: 4, type: 'VIP', status: 'CONFIRMED', time: '22:00', date: 'Tonight', minSpend: 150000 },
        { id: '2', name: 'Sarah W.', pax: 2, type: 'STANDARD', status: 'GUARANTEE_PENDING', time: '23:30', date: 'Tonight', minSpend: 0 },
        { id: '3', name: 'Kenji O.', pax: 8, type: 'VIP', status: 'WAITLISTED', time: '00:00', date: 'Tonight', minSpend: 200000 }
    ];

    return (
        <div className="p-8 max-w-6xl space-y-8">
            <div className="flex justify-between items-center pb-6 border-b border-white/10">
                <div>
                    <h1 className="text-3xl font-serif text-white">Registry & Waitlist</h1>
                    <p className="text-zinc-400 mt-2 text-sm">Managing tonight&apos;s inventory and expected door pressure.</p>
                </div>
                <div className="flex gap-4">
                    <div className="bg-zinc-900 border border-white/5 px-4 py-2 flex items-center gap-3">
                        <Users className="text-primary" size={16} />
                        <span className="text-white text-sm">184 Expected Guests</span>
                    </div>
                    <div className="bg-zinc-900 border border-white/5 px-4 py-2 flex items-center gap-3">
                        <TrendingUp className="text-green-500" size={16} />
                        <span className="text-white text-sm">¥1.8M Expected Rev</span>
                    </div>
                </div>
            </div>

            <div className="bg-zinc-900/50 border border-white/5">
                <table className="w-full text-left text-sm text-zinc-300">
                    <thead className="bg-zinc-900 text-xs uppercase tracking-widest text-zinc-500 font-medium">
                        <tr>
                            <th className="px-6 py-4">Guest</th>
                            <th className="px-6 py-4">Time</th>
                            <th className="px-6 py-4">Pax</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Class</th>
                            <th className="px-6 py-4 text-right">Commitment</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {mockBookings.map(b => (
                            <tr key={b.id} className="hover:bg-zinc-800/50 transition-colors">
                                <td className="px-6 py-4 text-white font-medium">{b.name}</td>
                                <td className="px-6 py-4">{b.time}</td>
                                <td className="px-6 py-4">{b.pax}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 text-xs tracking-widest uppercase ${b.status === 'CONFIRMED' ? 'bg-green-500/10 text-green-400' :
                                        b.status === 'WAITLISTED' ? 'bg-amber-500/10 text-amber-400' :
                                            'bg-zinc-500/10 text-zinc-400'
                                        }`}>
                                        {b.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-primary text-xs tracking-widest">{b.type}</td>
                                <td className="px-6 py-4 text-right font-mono text-zinc-400">
                                    {b.minSpend > 0 ? `¥${b.minSpend.toLocaleString()}` : 'Walk-in'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
