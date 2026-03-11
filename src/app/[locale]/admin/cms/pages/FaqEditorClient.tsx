'use client';

import { useState, useTransition } from 'react';
import { createFaq, updateFaq, deleteFaq } from './actions';
import { toast } from 'sonner';
import { Edit2, Plus, Trash2, X } from 'lucide-react';

export function FaqEditorClient({ initialItems }: { initialItems: any[] }) {
    const [items, setItems] = useState(initialItems);
    const [isEditing, setIsEditing] = useState<string | null>(null);
    const [editData, setEditData] = useState<any>({});
    const [isPending, startTransition] = useTransition();

    const handleEdit = (item: any) => {
        setEditData({ ...item });
        setIsEditing(item.id);
    };

    const handleCreateNew = () => {
        setEditData({ question: '', answer: '', sortOrder: 0, isActive: true });
        setIsEditing('NEW');
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Delete this FAQ record?')) return;
        startTransition(async () => {
            const res = await deleteFaq(id);
            if (res.success) {
                setItems(items.filter(i => i.id !== id));
                toast.success('FAQ deleted');
            } else {
                toast.error('Deletion failed');
            }
        });
    };

    const handleSubmit = async (formData: FormData) => {
        startTransition(async () => {
            if (isEditing === 'NEW') {
                const res = await createFaq(formData);
                if (res.success) {
                    toast.success('FAQ created');
                    window.location.reload();
                } else toast.error('Failed to create FAQ');
            } else if (isEditing) {
                const res = await updateFaq(isEditing, formData);
                if (res.success) {
                    toast.success('FAQ updated');
                    window.location.reload();
                } else toast.error('Failed to update FAQ');
            }
            setIsEditing(null);
        });
    };

    return (
        <div className="flex flex-col lg:flex-row gap-6 items-start">
            <div className={`transition-all duration-300 ${isEditing ? 'lg:w-2/3 w-full' : 'w-full'}`}>
                <div className="bg-zinc-950/50 border border-white/5 overflow-hidden shadow-2xl">
                    <div className="p-4 md:p-6 border-b border-white/5 flex justify-between items-center bg-zinc-950">
                        <h2 className="font-serif text-white text-lg tracking-wide">FAQ Database</h2>
                        <button onClick={handleCreateNew} className="bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground px-4 py-2 text-xs uppercase font-mono tracking-[0.2em] border border-primary/20 transition-all duration-300 flex items-center gap-2">
                            <Plus size={12} /> Add FAQ
                        </button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm whitespace-nowrap">
                            <thead className="bg-zinc-950/80 border-b border-white/5 text-zinc-500 font-mono text-xs uppercase tracking-[0.2em]">
                                <tr>
                                    <th className="px-6 py-4 font-normal">Question</th>
                                    <th className="px-6 py-4 font-normal text-center">Status</th>
                                    <th className="px-6 py-4 font-normal text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {items.map((item) => (
                                    <tr key={item.id} className="hover:bg-white/[0.02] transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-zinc-200 truncate max-w-sm whitespace-normal leading-relaxed">{item.question}</div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {item.isActive ?
                                                <span className="text-green-500 bg-green-500/10 px-2 py-1 text-xs uppercase tracking-widest font-mono border border-green-500/20">Active</span> :
                                                <span className="text-zinc-500 bg-white/5 px-2 py-1 text-xs uppercase tracking-widest font-mono border border-white/10">Hidden</span>
                                            }
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => handleEdit(item)} className="p-2 bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors border border-white/5" title="Edit FAQ"><Edit2 size={12} /></button>
                                                <button onClick={() => handleDelete(item.id)} className="p-2 bg-red-950/30 hover:bg-red-900/50 text-red-500/70 hover:text-red-400 transition-colors border border-red-900/30" title="Delete FAQ"><Trash2 size={12} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {items.length === 0 && (
                                    <tr><td colSpan={3} className="px-6 py-16 text-center text-zinc-600 font-mono text-xs uppercase tracking-[0.2em]">No FAQs configured yet.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* SIDE EDITOR */}
            {isEditing && (
                <div className="w-full lg:w-1/3 bg-zinc-950/80 border border-primary/20 shrink-0 sticky top-24 shadow-2xl animate-in fade-in slide-in-from-right-4 duration-500 backdrop-blur-sm">
                    <div className="flex justify-between items-center px-6 py-4 border-b border-white/5 bg-zinc-950">
                        <h3 className="font-serif text-primary text-lg">{isEditing === 'NEW' ? 'Create FAQ' : 'Edit FAQ'}</h3>
                        <button type="button" onClick={() => setIsEditing(null)} className="text-zinc-500 hover:text-white transition-colors"><X size={16} /></button>
                    </div>
                    <form action={handleSubmit} className="p-6 space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs text-zinc-500 font-mono uppercase tracking-[0.2em] block">Question</label>
                            <input name="question" required defaultValue={editData.question} className="w-full bg-zinc-950 border border-white/10 p-3 text-sm text-white font-medium focus:border-primary outline-none transition-colors" />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs text-zinc-500 font-mono uppercase tracking-[0.2em] block">Answer</label>
                            <textarea name="answer" required defaultValue={editData.answer || ''} className="w-full bg-zinc-950 border border-white/10 p-3 text-sm text-zinc-400 h-32 resize-none focus:border-primary outline-none transition-colors leading-relaxed" />
                        </div>

                        <div className="space-y-2 pt-2 border-t border-white/5">
                            <label className="text-xs text-zinc-500 font-mono uppercase tracking-[0.2em] block mt-4">Sort Order</label>
                            <input name="sortOrder" type="number" defaultValue={editData.sortOrder} className="w-full bg-zinc-950 border border-white/10 p-3 text-sm text-zinc-500 font-mono focus:border-primary outline-none transition-colors" />
                        </div>

                        <div className="space-y-5 pt-2">
                            <label className="flex items-start gap-4 cursor-pointer group mt-4">
                                <div className="mt-0.5 relative flex items-center justify-center">
                                    <input name="isActive" type="checkbox" defaultChecked={editData.isActive} className="peer appearance-none w-4 h-4 border border-white/20 bg-zinc-950 checked:bg-primary checked:border-primary transition-colors cursor-pointer rounded-sm" />
                                    <div className="absolute inset-0 flex items-center justify-center opacity-0 peer-checked:opacity-100 pointer-events-none text-zinc-950">
                                        <svg viewBox="0 0 14 14" fill="none" className="w-3 h-3"><path d="M3 8L6 11L11 3.5" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" /></svg>
                                    </div>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-sm text-zinc-300 group-hover:text-white transition-colors">Active FAQ</span>
                                    <span className="text-xs text-zinc-500 uppercase tracking-widest font-mono mt-1">Visible to guests on FAQ page</span>
                                </div>
                            </label>
                        </div>

                        <div className="pt-6 mt-6 border-t border-white/5 flex gap-4">
                            <button type="button" onClick={() => setIsEditing(null)} className="flex-1 py-4 text-xs font-mono text-zinc-500 uppercase tracking-[0.2em] hover:text-white hover:bg-white/5 transition-colors border border-transparent hover:border-white/10">Cancel</button>
                            <button type="submit" disabled={isPending} className="flex-1 py-4 bg-primary text-primary-foreground font-mono text-xs uppercase tracking-[0.2em] font-medium hover:bg-amber-600 transition-colors disabled:opacity-50 shadow-[0_0_15px_rgba(212,175,55,0.2)]">Save FAQ</button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
