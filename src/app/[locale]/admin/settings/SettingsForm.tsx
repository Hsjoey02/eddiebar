'use client';

import { useTransition } from 'react';
import { updateBusinessSettings } from './actions';
import { toast } from 'sonner';
import { ImageUploader } from './ImageUploader';

export function SettingsForm({ initialData, homeData }: { initialData: any, homeData?: any }) {
    const [isPending, startTransition] = useTransition();

    const handleSubmit = async (formData: FormData) => {
        startTransition(async () => {
            const result = await updateBusinessSettings(formData);
            if (result.success) {
                toast.success("Settings updated successfully. Changes are now live on the site.");
            } else {
                toast.error("Failed to update settings.");
            }
        });
    };

    return (
        <form action={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <label className="text-sm text-zinc-400">Site Name</label>
                    <input name="siteName" defaultValue={initialData?.siteName || ''} className="w-full bg-zinc-900 border border-zinc-700 p-3 rounded" />
                </div>
                <div className="space-y-2">
                    <label className="text-sm text-zinc-400">Tagline</label>
                    <input name="tagline" defaultValue={initialData?.tagline || ''} className="w-full bg-zinc-900 border border-zinc-700 p-3 rounded" />
                </div>
                <div className="space-y-2">
                    <label className="text-sm text-zinc-400">Contact Email</label>
                    <input name="email" defaultValue={initialData?.email || ''} className="w-full bg-zinc-900 border border-zinc-700 p-3 rounded" />
                </div>
                <div className="space-y-2">
                    <label className="text-sm text-zinc-400">Contact Phone</label>
                    <input name="phone" defaultValue={initialData?.phone || ''} className="w-full bg-zinc-900 border border-zinc-700 p-3 rounded" />
                </div>
                <div className="space-y-2">
                    <label className="text-sm text-zinc-400">Instagram Handle</label>
                    <input name="instagramUrl" defaultValue={initialData?.instagramUrl || ''} className="w-full bg-zinc-900 border border-zinc-700 p-3 rounded" />
                </div>
                <div className="space-y-2">
                    <label className="text-sm text-zinc-400">Address Entry Line</label>
                    <input name="address" defaultValue={initialData?.address || ''} className="w-full bg-zinc-900 border border-zinc-700 p-3 rounded" />
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-sm text-zinc-400">Short Description (SEO & About snippet)</label>
                <textarea name="description" defaultValue={initialData?.description || ''} className="w-full bg-zinc-900 border border-zinc-700 p-3 rounded h-24 resize-none" />
            </div>

            <div className="space-y-4 pt-4 border-t border-zinc-800">
                <h3 className="font-serif text-xl">Live Operations</h3>
                <div className="flex items-center space-x-2">
                    <input type="checkbox" name="liveStatusActive" id="liveStatusActive" defaultChecked={initialData?.liveStatusActive ?? false} className="w-4 h-4 bg-zinc-900 border-zinc-700 rounded text-primary" />
                    <label htmlFor="liveStatusActive" className="text-sm">Activate "Tonight at Eddie" Live Status</label>
                </div>
                <div className="space-y-2">
                    <label className="text-sm text-zinc-400">Live Status Text</label>
                    <input name="liveStatusText" defaultValue={initialData?.liveStatusText || ''} placeholder="e.g. Open Tonight, Walk-ins welcome" className="w-full bg-zinc-900 border border-zinc-700 p-3 rounded" />
                </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-zinc-800">
                <h3 className="font-serif text-xl">Policies & Visibility</h3>

                <div className="p-4 bg-zinc-900/50 border border-zinc-800 space-y-6 rounded-lg">
                    <div className="space-y-3">
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                            <label className="text-sm text-zinc-200 font-medium">Age & ID Policy</label>
                            <div className="flex items-center space-x-2">
                                <label htmlFor="isAgePolicyVisible" className="text-xs text-zinc-400 uppercase tracking-widest">Public Visibility</label>
                                <input type="checkbox" name="isAgePolicyVisible" id="isAgePolicyVisible" defaultChecked={initialData?.isAgePolicyVisible ?? true} className="w-4 h-4 bg-zinc-900 border-zinc-700 rounded text-primary" />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                            <label className="text-sm text-zinc-200 font-medium">Reservation Policy</label>
                            <div className="flex items-center space-x-2">
                                <label htmlFor="isReservationsVisible" className="text-xs text-zinc-400 uppercase tracking-widest">Public Visibility</label>
                                <input type="checkbox" name="isReservationsVisible" id="isReservationsVisible" defaultChecked={initialData?.isReservationsVisible ?? true} className="w-4 h-4 bg-zinc-900 border-zinc-700 rounded text-primary" />
                            </div>
                        </div>
                        <textarea name="reservationPolicy" defaultValue={initialData?.reservationPolicy || ''} className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded h-20 resize-none text-sm" placeholder="Text for reservation rules..." />
                    </div>

                    <div className="space-y-3">
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                            <label className="text-sm text-zinc-200 font-medium">Dress Code Statement</label>
                            <div className="flex items-center space-x-2">
                                <label htmlFor="isDressCodeVisible" className="text-xs text-zinc-400 uppercase tracking-widest">Public Visibility</label>
                                <input type="checkbox" name="isDressCodeVisible" id="isDressCodeVisible" defaultChecked={initialData?.isDressCodeVisible ?? true} className="w-4 h-4 bg-zinc-900 border-zinc-700 rounded text-primary" />
                            </div>
                        </div>
                        <textarea name="dressCode" defaultValue={initialData?.dressCode || ''} className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded h-20 resize-none text-sm" placeholder="Text for dress code expectations..." />
                    </div>
                </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-zinc-800">
                <h3 className="font-serif text-xl">Operational Settings & Internal Notes</h3>
                <div className="space-y-2">
                    <label className="text-sm text-zinc-400">Internal Operational Notes (Not visible to guests)</label>
                    <textarea name="internalOpsNotes" defaultValue={initialData?.internalOpsNotes || ''} className="w-full bg-zinc-900 border border-zinc-700 p-3 rounded h-24 resize-none" placeholder="e.g. Karaoke machine monthly lease: ¥400,000. Target guests: 100/mo." />
                </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-zinc-800">
                <h3 className="font-serif text-xl">Lounge Amenities</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-zinc-900/50 rounded-lg border border-zinc-800">
                    <div className="space-y-4">
                        <h4 className="font-semibold text-primary">Karaoke Settings</h4>
                        <div className="flex items-center space-x-2">
                            <input type="checkbox" name="karaokeEnabled" id="karaokeEnabled" defaultChecked={initialData?.karaokeSettings?.karaokeEnabled ?? true} className="w-4 h-4 bg-zinc-900 border-zinc-700 rounded text-primary" />
                            <label htmlFor="karaokeEnabled" className="text-sm">Enable Karaoke Mode</label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <input type="checkbox" name="pricingVisible" id="pricingVisible" defaultChecked={initialData?.karaokeSettings?.pricingVisible ?? true} className="w-4 h-4 bg-zinc-900 border-zinc-700 rounded text-primary" />
                            <label htmlFor="pricingVisible" className="text-sm">Show Karaoke Pricing Publicly</label>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs text-zinc-400">Song Price (Weekday)</label>
                                <input type="number" name="songPriceWeekday" defaultValue={initialData?.karaokeSettings?.songPriceWeekday ?? 300} className="w-full bg-zinc-950 border border-zinc-700 p-2 rounded text-sm" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs text-zinc-400">Song Price (Weekend)</label>
                                <input type="number" name="songPriceWeekend" defaultValue={initialData?.karaokeSettings?.songPriceWeekend ?? 400} className="w-full bg-zinc-950 border border-zinc-700 p-2 rounded text-sm" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs text-zinc-400">Access Fee (Weekday)</label>
                                <input type="number" name="accessPriceWeekday" defaultValue={initialData?.karaokeSettings?.accessPriceWeekday ?? 1500} className="w-full bg-zinc-950 border border-zinc-700 p-2 rounded text-sm" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs text-zinc-400">Access Fee (Weekend)</label>
                                <input type="number" name="accessPriceWeekend" defaultValue={initialData?.karaokeSettings?.accessPriceWeekend ?? 2000} className="w-full bg-zinc-950 border border-zinc-700 p-2 rounded text-sm" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs text-zinc-400">Public Pricing Summary Text</label>
                            <input type="text" name="publicPricingSummary" defaultValue={initialData?.karaokeSettings?.publicPricingSummary || ''} className="w-full bg-zinc-950 border border-zinc-700 p-2 rounded text-sm" placeholder="e.g. Karaoke starting from ¥300" />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h4 className="font-semibold text-primary">Shisha Settings</h4>
                        <div className="flex items-center space-x-2">
                            <input type="checkbox" name="hasShisha" id="hasShisha" defaultChecked={initialData?.hasShisha ?? false} className="w-4 h-4 bg-zinc-900 border-zinc-700 rounded text-primary" />
                            <label htmlFor="hasShisha" className="text-sm">Enable Shisha Service</label>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs text-zinc-400">Shisha Public Pricing Text</label>
                            <input type="text" name="shishaPublicPricing" defaultValue={initialData?.shishaPublicPricing || ''} className="w-full bg-zinc-950 border border-zinc-700 p-2 rounded text-sm" placeholder="e.g. Inquire for details" />
                        </div>
                    </div>
                </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-zinc-800">
                <h3 className="font-serif text-xl">Site Images & Media</h3>
                <p className="text-zinc-400 text-sm">Upload photos to dynamically change the imagery across the homepage.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-zinc-900/50 rounded-lg border border-zinc-800">
                    <ImageUploader 
                        name="imageHeroUrl" 
                        label="Hero Background (Poster)" 
                        description="Appears behind the main headline or as a video fallback"
                        defaultValue={homeData?.imageHeroUrl} 
                    />
                    <ImageUploader 
                        name="imageInteriorUrl" 
                        label="Atmosphere / Interior" 
                        description="Main photo for the The Experience / Atmosphere section"
                        defaultValue={homeData?.imageInteriorUrl} 
                    />
                    <ImageUploader 
                        name="imageVipUrl" 
                        label="Premium Delivery / Reservation Teaser" 
                        description="Used next to the Table Reservation booking links"
                        defaultValue={homeData?.imageVipUrl} 
                    />
                    <ImageUploader 
                        name="imageEvent1Url" 
                        label="Karaoke Feature Image" 
                        description="Displayed above the Karaoke details block"
                        defaultValue={homeData?.imageEvent1Url} 
                    />
                    <ImageUploader 
                        name="imageEvent2Url" 
                        label="Menu Presentation / Drink Program" 
                        description="Paired with the text leading to the Menu"
                        defaultValue={homeData?.imageEvent2Url} 
                    />
                    <ImageUploader 
                        name="imagePrivateUrl" 
                        label="Shisha / VIP Section" 
                        description="Used alongside VIP & Shisha offering details"
                        defaultValue={homeData?.imagePrivateUrl} 
                    />
                </div>
            </div>

            <div className="pt-4 flex justify-end">
                <button type="submit" disabled={isPending} className="bg-primary text-primary-foreground px-8 py-3 rounded text-sm uppercase tracking-widest font-bold disabled:opacity-50">
                    {isPending ? 'Saving...' : 'Save Settings'}
                </button>
            </div>
        </form>
    );
}
