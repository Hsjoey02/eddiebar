'use client';

import { useTransition } from 'react';
import { updateHomepageSettings } from './actions';
import { toast } from 'sonner';

export function HomeSettingsForm({ initialData }: { initialData: any }) {
    const [isPending, startTransition] = useTransition();

    const handleSubmit = async (formData: FormData) => {
        startTransition(async () => {
            const result = await updateHomepageSettings(formData);
            if (result.success) {
                toast.success("Homepage settings updated successfully.");
            } else {
                toast.error("Failed to update homepage settings.");
            }
        });
    };

    return (
        <form action={handleSubmit} className="space-y-8">
            <div className="space-y-4">
                <h3 className="font-serif text-xl border-b border-zinc-800 pb-2">Hero Section</h3>
                <div className="flex items-center space-x-2">
                    <input type="checkbox" name="showHeroMedia" id="showHeroMedia" defaultChecked={initialData?.showHeroMedia ?? true} className="w-4 h-4 bg-zinc-900 border-zinc-700 rounded text-primary" />
                    <label htmlFor="showHeroMedia" className="text-sm">Show Hero Media Background</label>
                </div>
                <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm text-zinc-400">Hero Media Path (Image or MP4 URL)</label>
                        <input name="heroMediaPath" defaultValue={initialData?.heroMediaPath || ''} className="w-full bg-zinc-900 border border-zinc-700 p-3 rounded" placeholder="/images/lounge.jpg" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm text-zinc-400">Hero Headline (e.g., Intimate Roppongi Lounge)</label>
                        <input name="heroHeadline" defaultValue={initialData?.heroHeadline || ''} className="w-full bg-zinc-900 border border-zinc-700 p-3 rounded" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm text-zinc-400">Hero Subheadline</label>
                        <textarea name="heroSubheadline" defaultValue={initialData?.heroSubheadline || ''} className="w-full bg-zinc-900 border border-zinc-700 p-3 rounded h-20 resize-none" />
                    </div>
                </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-zinc-800">
                <h3 className="font-serif text-xl border-b border-zinc-800 pb-2">Layout Toggles</h3>
                <div className="p-4 bg-zinc-900/50 border border-zinc-800 space-y-4 rounded-lg">
                    <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                        <label className="text-sm text-zinc-200 font-medium">Tonight at Eddie (Live Strip)</label>
                        <input type="checkbox" name="showTonightAtEddie" id="showTonightAtEddie" defaultChecked={initialData?.showTonightAtEddie ?? true} className="w-4 h-4 bg-zinc-900 border-zinc-700 rounded text-primary" />
                    </div>
                    <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                        <label className="text-sm text-zinc-200 font-medium">Karaoke & Shisha Block</label>
                        <input type="checkbox" name="showKaraokeShishaBlock" id="showKaraokeShishaBlock" defaultChecked={initialData?.showKaraokeShishaBlock ?? true} className="w-4 h-4 bg-zinc-900 border-zinc-700 rounded text-primary" />
                    </div>
                    <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                        <label className="text-sm text-zinc-200 font-medium">Weekly Programs / Events Block</label>
                        <input type="checkbox" name="showEventsBlock" id="showEventsBlock" defaultChecked={initialData?.showEventsBlock ?? false} className="w-4 h-4 bg-zinc-900 border-zinc-700 rounded text-primary" />
                    </div>
                </div>
            </div>

            <div className="space-y-4 pt-4">
                <h3 className="font-serif text-xl border-b border-zinc-800 pb-2">Elevated Experience Section</h3>
                <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm text-zinc-400">Section Headline</label>
                        <input name="sectionElevatedHeadline" defaultValue={initialData?.sectionElevatedHeadline || ''} className="w-full bg-zinc-900 border border-zinc-700 p-3 rounded" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm text-zinc-400">Section Body Copy</label>
                        <textarea name="sectionElevatedBody" defaultValue={initialData?.sectionElevatedBody || ''} className="w-full bg-zinc-900 border border-zinc-700 p-3 rounded h-32 resize-none" />
                    </div>
                </div>
            </div>

            <div className="space-y-4">
                <h3 className="font-serif text-xl border-b border-zinc-800 pb-2">VIP & Tables Teaser</h3>
                <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm text-zinc-400">Teaser Headline</label>
                        <input name="vipTeaserHeadline" defaultValue={initialData?.vipTeaserHeadline || ''} className="w-full bg-zinc-900 border border-zinc-700 p-3 rounded" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm text-zinc-400">Teaser Body Copy (Focus on relaxed sofa seating)</label>
                        <textarea name="vipTeaserBody" defaultValue={initialData?.vipTeaserBody || ''} className="w-full bg-zinc-900 border border-zinc-700 p-3 rounded h-24 resize-none" />
                    </div>
                </div>
            </div>

            <div className="space-y-4">
                <h3 className="font-serif text-xl border-b border-zinc-800 pb-2">Menu Teaser</h3>
                <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm text-zinc-400">Teaser Headline</label>
                        <input name="menuTeaserHeadline" defaultValue={initialData?.menuTeaserHeadline || ''} className="w-full bg-zinc-900 border border-zinc-700 p-3 rounded" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm text-zinc-400">Teaser Body Copy</label>
                        <textarea name="menuTeaserBody" defaultValue={initialData?.menuTeaserBody || ''} className="w-full bg-zinc-900 border border-zinc-700 p-3 rounded h-24 resize-none" />
                    </div>
                </div>
            </div>

            <div className="pt-4 flex justify-end">
                <button type="submit" disabled={isPending} className="bg-primary text-primary-foreground px-8 py-3 rounded text-sm uppercase tracking-widest font-bold disabled:opacity-50">
                    {isPending ? 'Saving...' : 'Save Homepage Content'}
                </button>
            </div>
        </form>
    );
}
