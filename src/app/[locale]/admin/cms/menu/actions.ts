'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

async function getOrCreateCategory(name: string) {
    let cat = await prisma.menuCategory.findFirst({ where: { name } });
    if (!cat) {
        cat = await prisma.menuCategory.create({
            data: { name, slug: name.toLowerCase().replace(/\s+/g, '-'), isActive: true }
        });
    }
    return cat.id;
}

export async function createMenuItem(formData: FormData) {
    try {
        const categoryId = await getOrCreateCategory(formData.get('category') as string);

        await prisma.menuItem.create({
            data: {
                categoryId,
                name: formData.get('name') as string,
                description: formData.get('description') as string,
                price: parseInt(formData.get('price') as string),
                isAvailable: formData.get('isAvailable') === 'on',
                needsConfirmation: formData.get('needsConfirmation') === 'on',
                sortOrder: parseInt(formData.get('sortOrder') as string) || 0,
            }
        });
        revalidatePath('/[locale]/admin/cms/menu', 'page');
        revalidatePath('/[locale]/menu', 'page');
        return { success: true };
    } catch (error) {
        console.error('Failed to create menu item', error);
        return { success: false, error: 'Failed to create menu item' };
    }
}

export async function updateMenuItem(id: string, formData: FormData) {
    try {
        const categoryId = await getOrCreateCategory(formData.get('category') as string);

        await prisma.menuItem.update({
            where: { id },
            data: {
                categoryId,
                name: formData.get('name') as string,
                description: formData.get('description') as string,
                price: parseInt(formData.get('price') as string),
                isAvailable: formData.get('isAvailable') === 'on',
                needsConfirmation: formData.get('needsConfirmation') === 'on',
                sortOrder: parseInt(formData.get('sortOrder') as string) || 0,
            }
        });
        revalidatePath('/[locale]/admin/cms/menu', 'page');
        revalidatePath('/[locale]/menu', 'page');
        return { success: true };
    } catch (error) {
        console.error('Failed to update menu item', error);
        return { success: false, error: 'Failed to update menu item' };
    }
}

export async function deleteMenuItem(id: string) {
    try {
        await prisma.menuItem.delete({ where: { id } });
        revalidatePath('/[locale]/admin/cms/menu', 'page');
        revalidatePath('/[locale]/menu', 'page');
        return { success: true };
    } catch (error) {
        console.error('Failed to delete menu item', error);
        return { success: false, error: 'Failed to delete menu item' };
    }
}
