'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function updateServiceWindows(windows: Array<{ dayOfWeek: number, openTime: string, closeTime: string, isActive: boolean}>) {
    try {
        await prisma.$transaction(
            windows.map(w => prisma.serviceWindow.upsert({
                where: { id: `day-${w.dayOfWeek}` }, // Using a fixed ID scheme for the 7 days
                update: {
                    openTime: w.openTime,
                    closeTime: w.closeTime,
                    isActive: w.isActive,
                },
                create: {
                    id: `day-${w.dayOfWeek}`,
                    dayOfWeek: w.dayOfWeek,
                    openTime: w.openTime,
                    closeTime: w.closeTime,
                    isActive: w.isActive,
                }
            }))
        );

        revalidatePath('/', 'layout');
        return { success: true };
    } catch (e) {
        console.error("Failed to update service windows:", e);
        return { success: false, error: "Failed to update service windows" };
    }
}

export async function updateBusinessSettings(formData: FormData) {
    try {
        const data = {
            siteName: formData.get('siteName') as string,
            tagline: formData.get('tagline') as string,
            description: formData.get('description') as string,
            address: formData.get('address') as string,
            phone: formData.get('phone') as string,
            email: formData.get('email') as string,
            instagramUrl: formData.get('instagramUrl') as string,
            reservationPolicy: formData.get('reservationPolicy') as string,
            dressCode: formData.get('dressCode') as string,
            hasShisha: formData.get('hasShisha') === 'on',
            shishaPublicPricing: formData.get('shishaPublicPricing') as string,
            internalOpsNotes: formData.get('internalOpsNotes') as string,
            liveStatusActive: formData.get('liveStatusActive') === 'on',
            liveStatusText: formData.get('liveStatusText') as string,
            isDressCodeVisible: formData.get('isDressCodeVisible') === 'on',
            isReservationsVisible: formData.get('isReservationsVisible') === 'on',
            isAgePolicyVisible: formData.get('isAgePolicyVisible') === 'on',
        };

        const karaokeData = {
            karaokeEnabled: formData.get('karaokeEnabled') === 'on',
            pricingVisible: formData.get('pricingVisible') === 'on',
            songPriceWeekday: Number(formData.get('songPriceWeekday')) || 300,
            songPriceWeekend: Number(formData.get('songPriceWeekend')) || 400,
            accessPriceWeekday: Number(formData.get('accessPriceWeekday')) || 1500,
            accessPriceWeekend: Number(formData.get('accessPriceWeekend')) || 2000,
            publicPricingSummary: formData.get('publicPricingSummary') as string,
        };

        // Upsert the first matching record (since we only need one global settings record)
        const existing = await prisma.businessSettings.findFirst({
            include: { karaokeSettings: true }
        });

        if (existing) {
            await prisma.businessSettings.update({
                where: { id: existing.id },
                data: {
                    ...data,
                    karaokeSettings: {
                        upsert: {
                            create: karaokeData,
                            update: karaokeData
                        }
                    }
                }
            });
        } else {
            await prisma.businessSettings.create({
                data: {
                    ...data,
                    karaokeSettings: {
                        create: karaokeData
                    }
                }
            });
        }

        // Handle Homepage Settings fields
        const homeData = {
            imageHeroUrl: formData.get('imageHeroUrl') as string || null,
            imageInteriorUrl: formData.get('imageInteriorUrl') as string || null,
            imageVipUrl: formData.get('imageVipUrl') as string || null,
            imageEvent1Url: formData.get('imageEvent1Url') as string || null,
            imageEvent2Url: formData.get('imageEvent2Url') as string || null,
            imagePrivateUrl: formData.get('imagePrivateUrl') as string || null,
        };

        const existingHome = await prisma.homepageSettings.findFirst();
        if (existingHome) {
            await prisma.homepageSettings.update({
                where: { id: existingHome.id },
                data: homeData
            });
        } else {
            await prisma.homepageSettings.create({
                data: homeData
            });
        }

        revalidatePath('/', 'layout'); // Revalidate the whole site to pick up new layout settings
        return { success: true };
    } catch (error) {
        console.error('Failed to update settings', error);
        return { success: false, error: 'Failed to update settings.' };
    }
}
