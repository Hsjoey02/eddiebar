'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function updateHomepageSettings(formData: FormData) {
    try {
        const data = {
            heroHeadline: formData.get('heroHeadline') as string || 'Intimate Roppongi Lounge',
            heroSubheadline: formData.get('heroSubheadline') as string,
            heroMediaPath: formData.get('heroMediaPath') as string,
            showHeroMedia: formData.get('showHeroMedia') === 'on',
            showTonightAtEddie: formData.get('showTonightAtEddie') === 'on',
            showKaraokeShishaBlock: formData.get('showKaraokeShishaBlock') === 'on',
            showEventsBlock: formData.get('showEventsBlock') === 'on',
            sectionElevatedHeadline: formData.get('sectionElevatedHeadline') as string,
            sectionElevatedBody: formData.get('sectionElevatedBody') as string,
            vipTeaserHeadline: formData.get('vipTeaserHeadline') as string,
            vipTeaserBody: formData.get('vipTeaserBody') as string,
            menuTeaserHeadline: formData.get('menuTeaserHeadline') as string,
            menuTeaserBody: formData.get('menuTeaserBody') as string,
        };

        const existing = await prisma.homepageSettings.findFirst();

        if (existing) {
            await prisma.homepageSettings.update({
                where: { id: existing.id },
                data
            });
        } else {
            await prisma.homepageSettings.create({
                data
            });
        }

        // Revalidate the entire locale path since Homepage strings might be referenced broadly
        revalidatePath('/', 'layout');
        return { success: true };
    } catch (error) {
        console.error('Failed to update homepage settings', error);
        return { success: false, error: 'Failed to update homepage settings.' };
    }
}
