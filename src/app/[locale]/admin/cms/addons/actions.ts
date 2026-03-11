'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function createAddon(formData: FormData) {
    try {
        await prisma.upsellOffer.create({
            data: {
                name: formData.get('name') as string,
                description: formData.get('description') as string,
                priceJpy: parseInt(formData.get('priceJpy') as string) || 0,
                type: formData.get('type') as string || 'EXTRA',
                isPublic: formData.get('isPublic') === 'on',
                isActive: formData.get('isActive') === 'on',
                sortOrder: parseInt(formData.get('sortOrder') as string) || 0,
            }
        });
        revalidatePath('/[locale]/admin/cms/addons', 'page');
        return { success: true };
    } catch (error) {
        console.error('Failed to create addon', error);
        return { success: false, error: 'Failed' };
    }
}

export async function updateAddon(id: string, formData: FormData) {
    try {
        await prisma.upsellOffer.update({
            where: { id },
            data: {
                name: formData.get('name') as string,
                description: formData.get('description') as string,
                priceJpy: parseInt(formData.get('priceJpy') as string) || 0,
                type: formData.get('type') as string || 'EXTRA',
                isPublic: formData.get('isPublic') === 'on',
                isActive: formData.get('isActive') === 'on',
                sortOrder: parseInt(formData.get('sortOrder') as string) || 0,
            }
        });
        revalidatePath('/[locale]/admin/cms/addons', 'page');
        return { success: true };
    } catch (error) {
        console.error('Failed to update addon', error);
        return { success: false, error: 'Failed' };
    }
}

export async function deleteAddon(id: string) {
    try {
        await prisma.upsellOffer.delete({ where: { id } });
        revalidatePath('/[locale]/admin/cms/addons', 'page');
        return { success: true };
    } catch (error) {
        return { success: false, error: 'Failed' };
    }
}
