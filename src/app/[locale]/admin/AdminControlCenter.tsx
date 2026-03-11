'use client';

import { useState, useMemo, useTransition, useEffect } from 'react';
import { format } from 'date-fns';
import { Users, Filter, LayoutDashboard, Clock, History, CircleDollarSign, CheckCircle2, Bell, AlertTriangle, ChevronRight, X, Search, Edit2, Save } from 'lucide-react';
import { updateBookingStatus, updateBookingDetails } from './actions';
import { toast } from 'sonner';

export interface BookingItem {
    id: string;
    referenceCode: string;
    name: string;
    email: string;
    phone: string | null;
    startAt: string;
    partySize: number;
    status: string;
    paymentChoice: string | null;
    paymentStatus: string;
    subtotalJpy: number;
    notesInternal: string | null;
    tableId: string | null;
    table: { id?: string, name: string } | null;
    upsells: Array<{ qty: number; offer: { name: string; type: string; priceJpy: number } }>;
}

export interface WaitlistItem {
    id: string;
    name: string;
    contact: string;
    partySize: number;
    desiredDate: string;
    timeWindow: string | null;
    priority: number;
    status: string;
    notes: string | null;
}

export function AdminControlCenter({ initialBookings, initialWaitlist, tables = [] }: { initialBookings: BookingItem[], initialWaitlist: WaitlistItem[], tables?: { id: string, name: string, minCap: number, maxCap: number }[] }) {
    const [bookings, setBookings] = useState<BookingItem[]>(initialBookings);
    const [waitlist, setWaitlist] = useState<WaitlistItem[]>(initialWaitlist);
    const [selectedBooking, setSelectedBooking] = useState<BookingItem | null>(null);

    // Edit Mode Profile
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState({ partySize: 0, notesInternal: '', tableId: '' });

    // When selection changes, reset edit mode
    useEffect(() => {
        if (selectedBooking) {
            setEditData({
                partySize: selectedBooking.partySize || 0,
                notesInternal: selectedBooking.notesInternal || '',
                tableId: selectedBooking.tableId || (selectedBooking.table?.id) || ''
            });
            setIsEditing(false);
        }
    }, [selectedBooking?.id]);

    // Filters
    const [statusFilter, setStatusFilter] = useState<string>('ALL');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedStatusAction, setSelectedStatusAction] = useState<string>('');
    const [isPending, startTransition] = useTransition();

    const filteredBookings = useMemo(() => {
        let current = bookings;
        if (statusFilter !== 'ALL') {
            current = current.filter(b => b.status === statusFilter);
        }
        if (searchQuery.trim() !== '') {
            const q = searchQuery.toLowerCase();
            current = current.filter(b => b.name.toLowerCase().includes(q) || b.referenceCode.toLowerCase().includes(q));
        }
        return current;
    }, [bookings, statusFilter, searchQuery]);

    const handleUpdateStatus = () => {
        if (!selectedBooking || !selectedStatusAction) return;
        startTransition(async () => {
            const res = await updateBookingStatus(selectedBooking.id, selectedStatusAction);
            if (res.success) {
                toast.success(`Booking marked as ${selectedStatusAction}`);
                setBookings(bookings.map(b => b.id === selectedBooking.id ? { ...b, status: selectedStatusAction } : b));
                setSelectedBooking({ ...selectedBooking, status: selectedStatusAction });
                setSelectedStatusAction('');
            } else {
                toast.error('Failed to update status');
            }
        });
    };

    const handleSaveDetails = () => {
        if (!selectedBooking) return;
        startTransition(async () => {
            const res = await updateBookingDetails(selectedBooking.id, {
                partySize: editData.partySize,
                notesInternal: editData.notesInternal,
                tableId: editData.tableId || null
            });
            if (res.success) {
                toast.success('Booking details updated');
                const updatedTable = tables.find(t => t.id === editData.tableId);
                const updatedBooking = { 
                    ...selectedBooking, 
                    partySize: editData.partySize, 
                    notesInternal: editData.notesInternal, 
                    tableId: editData.tableId,
                    table: updatedTable ? { id: updatedTable.id, name: updatedTable.name } : null
                };
                setBookings(bookings.map(b => b.id === selectedBooking.id ? updatedBooking : b));
                setSelectedBooking(updatedBooking);
                setIsEditing(false);
            } else {
                toast.error('Failed to save details');
            }
        });
    };

    // Top Level Metrics (Tonight)
    const tonightTotal = bookings.length;
    const tonightPending = bookings.filter(b => b.status === 'PENDING' || b.status === 'AWAITING_DEPOSIT' || b.status === 'NEW').length;
    const estimatedRevenue = bookings.reduce((sum, b) => sum + (b.subtotalJpy || 0), 0);
    const waitlistCount = waitlist.filter(w => w.status === 'ACTIVE').length;

    const StatusPill = ({ status }: { status: string }) => {
        let color = "bg-zinc-800 text-zinc-400 border-zinc-700";
        if (['CONFIRMED', 'SEATED', 'ARRIVED'].includes(status)) color = "bg-green-500/10 text-green-500 border-green-500/20";
        if (['NEW', 'PENDING', 'AWAITING_DEPOSIT'].includes(status)) color = "bg-amber-500/10 text-amber-500 border-amber-500/20";
        if (['CANCELLED', 'NO_SHOW'].includes(status)) color = "bg-red-500/10 text-red-500 border-red-500/20";

        return <span className={`px-2 py-0.5 text-xs font-mono tracking-widest uppercase border ${color}`}>{status}</span>;
    };

    const PaymentPill = ({ status }: { status: string }) => {
        let color = "text-zinc-500";
        if (['Settled', 'Deposit Paid'].includes(status)) color = "text-green-500";
        if (['Card Hold', 'Pay Later'].includes(status)) color = "text-amber-500";
        if (status === 'Unpaid') color = "text-red-500/80";
        return <span className={`text-xs font-mono tracking-wider ${color}`}>{status}</span>;
    };

    return (
        <div className="flex bg-[#0a0a0c] text-zinc-300 relative h-[calc(100vh-80px)] overflow-hidden font-sans">
            {/* Main Content Area */}
            <div className={`flex flex-col flex-1 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-y-auto ${selectedBooking ? 'pr-[400px]' : ''}`}>

                {/* Top Metrics Bar */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-[1px] mb-6 bg-white/5 border-y border-white/5">
                    <div className="bg-[#0a0a0c] p-6 flex flex-col justify-center relative group">
                        <LayoutDashboard className="text-white/5 absolute top-4 right-4" size={40} />
                        <p className="text-xs font-mono tracking-[0.3em] text-zinc-500 uppercase mb-2">Tonight&apos;s Bookings</p>
                        <div className="text-4xl font-serif text-white tracking-wide">{tonightTotal}</div>
                    </div>
                    <div className="bg-[#0a0a0c] p-6 flex flex-col justify-center relative group">
                        <AlertTriangle className="text-amber-500/5 absolute top-4 right-4" size={40} />
                        <p className="text-xs font-mono tracking-[0.3em] text-amber-500/70 uppercase mb-2">Pending Actions</p>
                        <div className="text-4xl font-serif text-amber-500 tracking-wide">{tonightPending}</div>
                    </div>
                    <div className="bg-[#0a0a0c] p-6 flex flex-col justify-center relative group">
                        <Users className="text-white/5 absolute top-4 right-4" size={40} />
                        <p className="text-xs font-mono tracking-[0.3em] text-zinc-500 uppercase mb-2">Live Waitlist</p>
                        <div className="text-4xl font-serif text-white tracking-wide">{waitlistCount}</div>
                    </div>
                    <div className="bg-[#0a0a0c] p-6 flex flex-col justify-center relative group overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-[100px] pointer-events-none" />
                        <CircleDollarSign className="text-primary/10 absolute top-4 right-4" size={40} />
                        <p className="text-xs font-mono tracking-[0.3em] text-primary/70 uppercase mb-2">Est. Revenue</p>
                        <div className="text-4xl font-serif text-primary tracking-wide">¥{estimatedRevenue.toLocaleString()}</div>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex items-center justify-between bg-[#0a0a0c] border-b border-white/5 py-4 px-6 sticky top-0 z-10">
                    <div className="flex items-center gap-6">
                        <Filter size={16} className="text-zinc-500" />
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="bg-transparent text-xs font-mono uppercase tracking-[0.2em] text-zinc-300 outline-none border-b border-transparent hover:border-white/20 focus:border-primary transition-colors cursor-pointer appearance-none pr-4"
                        >
                            <option value="ALL">All Statuses</option>
                            <option value="NEW">New</option>
                            <option value="PENDING">Pending</option>
                            <option value="CONFIRMED">Confirmed</option>
                            <option value="SEATED">Seated</option>
                        </select>
                    </div>
                    <div className="bg-white/5 px-4 py-2 flex items-center gap-3 border border-white/10 w-72 focus-within:border-primary/50 transition-colors">
                        <Search size={14} className="text-zinc-500" />
                        <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search Reference or Name..." className="bg-transparent text-[11px] w-full outline-none text-zinc-200 placeholder:text-zinc-600 font-mono tracking-wide uppercase" />
                    </div>
                </div>

                {/* 50/50 Dual Pane */}
                <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-white/5 flex-1 min-h-0 bg-[#0a0a0c]">

                    {/* LEFT PANE: LIVE BOOKINGS */}
                    <div className="flex flex-col min-h-0 relative">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(212,175,55,0.02)_0%,transparent_50%)] pointer-events-none" />
                        <div className="px-6 py-5 border-b border-white/5 bg-[#0a0a0c] flex justify-between items-center sticky top-0 z-10">
                            <h3 className="font-serif text-lg text-white tracking-wide flex items-center gap-3">
                                <History size={16} className="text-primary" /> Live Reservations
                            </h3>
                        </div>
                        <div className="flex-1 overflow-y-auto w-full p-4 space-y-1 z-10">
                            {filteredBookings.map(b => (
                                <div
                                    key={b.id}
                                    onClick={() => setSelectedBooking(b)}
                                    className={`p-4 flex gap-4 cursor-pointer transition-all duration-300 group border-l-2
                                        ${selectedBooking?.id === b.id ? 'bg-primary/5 border-primary text-white' : 'bg-transparent border-transparent hover:bg-white/[0.02] hover:border-white/10'}
                                    `}
                                >
                                    <div className="w-16 flex flex-col items-center justify-center shrink-0 border-r border-white/5 pr-4">
                                        <span className={`text-xl font-serif tracking-widest ${selectedBooking?.id === b.id ? 'text-primary' : 'text-zinc-300'}`}>{format(new Date(b.startAt), 'HH:mm')}</span>
                                        <span className="text-xs tracking-[0.2em] text-zinc-600 font-mono mt-1 uppercase">{b.partySize} PAX</span>
                                    </div>
                                    <div className="flex-1 flex flex-col justify-center min-w-0 px-2">
                                        <div className="flex items-center gap-3 mb-1.5">
                                            <span className="text-sm font-medium tracking-wide truncate text-zinc-100">{b.name}</span>
                                            {b.table && <span className="bg-white/5 px-2 py-0.5 text-[8px] font-mono tracking-[0.2em] uppercase border border-white/10 text-primary">{b.table.name}</span>}
                                        </div>
                                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                                            {b.upsells.map((u, i) => (
                                                <span key={i} className="text-[8px] tracking-[0.2em] uppercase font-mono px-2 py-0.5 border border-zinc-800 text-zinc-500 shrink-0">
                                                    {u.offer.type}
                                                </span>
                                            ))}
                                            {b.paymentStatus && <PaymentPill status={b.paymentStatus} />}
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end justify-center shrink-0 gap-3">
                                        <StatusPill status={b.status} />
                                        <span className="text-xs font-mono tracking-[0.3em] uppercase text-zinc-600">{b.referenceCode.split('-')[0]}</span>
                                    </div>
                                </div>
                            ))}
                            {filteredBookings.length === 0 && (
                                <div className="text-center py-16 text-zinc-600 text-xs font-mono tracking-[0.3em] uppercase border border-dashed border-white/5 mx-4 mt-4">
                                    No Bookings Found
                                </div>
                            )}
                        </div>
                    </div>

                    {/* RIGHT PANE: WAITLIST */}
                    <div className="flex flex-col min-h-0 bg-[#0a0a0c] relative">
                        <div className="px-6 py-5 border-b border-white/5 bg-[#0a0a0c] flex justify-between items-center sticky top-0 z-10">
                            <h3 className="font-serif text-lg text-white tracking-wide flex items-center gap-3">
                                <Users size={16} className="text-zinc-500" /> Queue Manager
                            </h3>
                        </div>
                        <div className="flex-1 overflow-y-auto w-full p-6 space-y-3 z-10">
                            {waitlist.filter(w => w.status === 'ACTIVE').map((w, i) => (
                                <div key={w.id} className="p-5 bg-[#0a0a0c] border border-white/5 hover:border-primary/30 transition-colors flex gap-5 items-center group relative overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.02] to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                                    <div className="w-10 h-10 rounded-none bg-primary/5 border border-primary/20 flex items-center justify-center shrink-0 relative z-10">
                                        <span className="text-primary font-mono text-xs">{i + 1}</span>
                                    </div>
                                    <div className="flex-1 min-w-0 relative z-10">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-sm text-zinc-100 font-medium tracking-wide truncate">{w.name}</span>
                                            <span className="text-xs tracking-[0.2em] uppercase text-zinc-500 font-mono">{w.partySize} PAX</span>
                                        </div>
                                        <div className="flex gap-4 text-xs font-mono text-zinc-500 uppercase tracking-[0.2em] mt-1 items-center">
                                            <span className="flex items-center gap-1"><Clock size={10} className="text-zinc-600" /> {w.timeWindow || 'Any Time'}</span>
                                            <span className="text-primary/70">P: {w.priority}</span>
                                        </div>
                                    </div>
                                    <button className="opacity-0 group-hover:opacity-100 transition-opacity bg-white/5 hover:bg-white/10 p-2.5 border border-white/10 relative z-10">
                                        <ChevronRight size={14} className="text-zinc-300" />
                                    </button>
                                </div>
                            ))}
                            {waitlist.filter(w => w.status === 'ACTIVE').length === 0 && (
                                <div className="text-center py-16 text-zinc-600 text-xs font-mono tracking-[0.3em] uppercase border border-dashed border-white/5 mt-4">
                                    Waitlist Empty
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* DETAIL DRAWER (RIGHT SIDE) */}
            <div className={`fixed top-[65px] right-0 h-[calc(100vh-65px)] w-[450px] bg-[#0a0a0c] border-l border-white/10 shadow-[-20px_0_50px_rgba(0,0,0,0.8)] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] z-50 transform ${selectedBooking ? 'translate-x-0' : 'translate-x-full'}`}>
                {selectedBooking && (
                    <div className="flex flex-col h-full overflow-y-auto relative">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-[radial-gradient(circle_at_top_right,rgba(212,175,55,0.05)_0%,transparent_60%)] pointer-events-none" />

                        <div className="px-8 py-6 border-b border-white/5 flex justify-between items-start sticky top-0 bg-[#0a0a0c]/95 backdrop-blur z-20">
                            <div>
                                <h2 className="text-2xl font-serif text-white tracking-wide">{selectedBooking.name}</h2>
                                <p className="text-xs font-mono text-zinc-500 tracking-[0.3em] uppercase mt-2">REF: <span className="text-zinc-300">{selectedBooking.referenceCode}</span></p>
                            </div>
                            <button onClick={() => setSelectedBooking(null)} className="p-2 hover:bg-white/5 transition-colors border border-transparent hover:border-white/10 hover:text-white text-zinc-500 mt-1">
                                <X size={20} className="" strokeWidth={1} />
                            </button>
                        </div>

                        <div className="p-8 space-y-10 flex-1 z-10">
                            {/* Logistics */}
                            <div>
                                <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-2">
                                    <div className="flex items-center gap-4">
                                        <div className="w-8 h-[1px] bg-primary/40 block" />
                                        <h4 className="text-xs font-mono uppercase tracking-[0.4em] text-primary">Logistics</h4>
                                    </div>
                                    <button onClick={() => setIsEditing(!isEditing)} className="text-zinc-500 hover:text-white transition-colors flex items-center gap-2 text-xs font-mono uppercase">
                                        <Edit2 size={12} /> {isEditing ? 'Cancel Edit' : 'Edit'}
                                    </button>
                                </div>
                                <div className="grid grid-cols-2 gap-8">
                                    <div>
                                        <p className="text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono mb-2">Time</p>
                                        <p className="text-lg text-zinc-100 font-serif tracking-widest">{format(new Date(selectedBooking.startAt), 'HH:mm')}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono mb-2">Party</p>
                                        {isEditing ? (
                                            <input type="number" min="1" value={editData.partySize} onChange={e => setEditData({...editData, partySize: parseInt(e.target.value) || 1})} className="w-20 bg-zinc-900 border border-white/10 px-3 py-1 text-sm text-white" />
                                        ) : (
                                            <p className="text-lg text-zinc-100 font-serif">{selectedBooking.partySize} <span className="text-sm font-sans tracking-wide text-zinc-400">Guests</span></p>
                                        )}
                                    </div>
                                    <div className="col-span-2">
                                        <p className="text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono mb-2">Seating</p>
                                        {isEditing ? (
                                            <select value={editData.tableId} onChange={e => setEditData({...editData, tableId: e.target.value})} className="w-full bg-zinc-900 border border-white/10 px-3 py-2 text-sm text-white focus:border-primary outline-none max-w-xs cursor-pointer">
                                                <option value="">Unassigned / Standard</option>
                                                {tables.map(t => <option key={t.id} value={t.id}>{t.name} ({t.minCap}-{t.maxCap} Pax)</option>)}
                                            </select>
                                        ) : (
                                            <p className="text-base text-zinc-300 tracking-wide font-medium">{selectedBooking.table?.name || 'Standard Table'}</p>
                                        )}
                                    </div>
                                    {(isEditing || selectedBooking.notesInternal) && (
                                        <div className="col-span-2 mt-2">
                                            <p className="text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono mb-2">Internal Notes</p>
                                            {isEditing ? (
                                                <textarea value={editData.notesInternal} onChange={e => setEditData({...editData, notesInternal: e.target.value})} className="w-full h-24 bg-zinc-900 border border-white/10 p-3 text-sm text-white resize-none focus:border-primary outline-none placeholder:text-zinc-600" placeholder="e.g. Needs a quiet spot, VIP guest..." />
                                            ) : (
                                                <p className="text-sm text-zinc-400 leading-relaxed font-light italic border-l-2 border-white/10 pl-4">{selectedBooking.notesInternal}</p>
                                            )}
                                        </div>
                                    )}
                                </div>
                                {isEditing && (
                                    <div className="mt-6 flex justify-end">
                                        <button disabled={isPending} onClick={handleSaveDetails} className="bg-primary hover:bg-white text-zinc-950 px-6 py-2 text-xs font-mono tracking-widest uppercase font-bold transition-all disabled:opacity-50 flex items-center gap-2">
                                            {isPending ? 'Saving...' : <><Save size={14} /> Save Details</>}
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Guest Details */}
                            <div>
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="w-8 h-[1px] bg-primary/40 block" />
                                    <h4 className="text-xs font-mono uppercase tracking-[0.4em] text-primary">Contact</h4>
                                </div>
                                <div className="space-y-4">
                                    <p className="text-sm text-zinc-200 flex items-center gap-4 font-light"><span className="w-16 text-xs uppercase tracking-[0.2em] text-zinc-600 font-mono">Email</span> {selectedBooking.email}</p>
                                    <p className="text-sm text-zinc-200 flex items-center gap-4 font-light"><span className="w-16 text-xs uppercase tracking-[0.2em] text-zinc-600 font-mono">Phone</span> {selectedBooking.phone || 'N/A'}</p>
                                </div>
                            </div>

                            {/* Added Experiences */}
                            {selectedBooking.upsells.length > 0 && (
                                <div>
                                    <div className="flex items-center gap-4 mb-6">
                                        <div className="w-8 h-[1px] bg-primary/40 block" />
                                        <h4 className="text-xs font-mono uppercase tracking-[0.4em] text-primary">Experiences</h4>
                                    </div>
                                    <div className="space-y-3">
                                        {selectedBooking.upsells.map((u, i) => (
                                            <div key={i} className="flex justify-between items-center text-sm p-4 border border-white/5 bg-white/[0.02]">
                                                <span className="text-zinc-200 font-medium tracking-wide">{u.offer.name} <span className="text-zinc-500 font-normal ml-2">{u.qty > 1 ? `x${u.qty}` : ''}</span></span>
                                                <span className="text-zinc-400 font-mono text-xs tracking-wider">¥{u.offer.priceJpy.toLocaleString()}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Financials Status */}
                            <div className="bg-primary/5 border border-primary/20 p-6 shadow-inner relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-bl-[100px] pointer-events-none transition-transform group-hover:scale-110 duration-700" />
                                <h4 className="text-xs font-mono uppercase tracking-[0.3em] text-primary mb-6 border-b border-primary/20 pb-3 relative z-10">Financials & Auth</h4>
                                <div className="space-y-4 relative z-10">
                                    <div className="flex justify-between items-baseline">
                                        <span className="text-xs uppercase font-mono tracking-widest text-zinc-400">Total</span>
                                        <span className="text-white font-mono text-lg tracking-wider">¥{selectedBooking.subtotalJpy.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-xs uppercase font-mono tracking-widest text-zinc-400">Payment Pref</span>
                                        <span className="text-zinc-300 text-xs font-mono uppercase tracking-widest border border-white/10 px-2 py-1">{selectedBooking.paymentChoice?.replace('_', ' ') || 'UNKNOWN'}</span>
                                    </div>
                                    <div className="flex justify-between items-center mt-4 pt-4 border-t border-primary/20">
                                        <span className="text-xs uppercase font-mono tracking-widest text-zinc-400">Status</span>
                                        <PaymentPill status={selectedBooking.paymentStatus} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Sticky Action Footer */}
                        <div className="p-6 border-t border-white/5 bg-[#0a0a0c]/95 backdrop-blur sticky bottom-0 z-20 space-y-4">
                            <span className="text-xs font-mono uppercase tracking-[0.3em] text-zinc-500 w-full block">Quick Actions</span>
                            <div className="flex gap-4">
                                <select
                                    value={selectedStatusAction}
                                    onChange={(e) => setSelectedStatusAction(e.target.value)}
                                    className="flex-1 bg-transparent border-b border-white/20 text-xs text-white pb-2 font-mono uppercase tracking-widest outline-none focus:border-primary opacity-80 hover:opacity-100 cursor-pointer"
                                >
                                    <option value="" className="bg-[#0a0a0c]">Update Status...</option>
                                    <option value="NEW" className="bg-[#0a0a0c]">New</option>
                                    <option value="AWAITING_DEPOSIT" className="bg-[#0a0a0c]">Awaiting Deposit</option>
                                    <option value="AWAITING_CONTACT" className="bg-[#0a0a0c]">Awaiting Contact</option>
                                    <option value="CONFIRMED" className="bg-[#0a0a0c]">Confirmed</option>
                                    <option value="ARRIVED" className="bg-[#0a0a0c]">Arrived</option>
                                    <option value="SEATED" className="bg-[#0a0a0c]">Seated</option>
                                    <option value="NO_SHOW" className="bg-[#0a0a0c]">No-Show</option>
                                    <option value="CANCELLED" className="bg-[#0a0a0c]">Cancelled</option>
                                </select>
                                <button
                                    disabled={isPending || !selectedStatusAction}
                                    onClick={handleUpdateStatus}
                                    className="bg-primary text-[#0a0a0c] px-6 py-3 text-xs font-mono uppercase tracking-[0.3em] font-bold hover:bg-white transition-all duration-500 shadow-lg disabled:opacity-30 border border-primary disabled:border-transparent shrink-0"
                                >
                                    {isPending ? 'Saving...' : 'Execute'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
