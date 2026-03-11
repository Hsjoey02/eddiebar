'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function createFaq(formData: FormData) {
    try {
        await prisma.faqItem.create({
            data: {
                question: formData.get('question') as string,
                answer: formData.get('answer') as string,
                sortOrder: parseInt(formData.get('sortOrder') as string) || 0,
                isActive: formData.get('isActive') === 'on',
            }
        });
        revalidatePath('/[locale]/admin/cms/pages', 'page');
        revalidatePath('/[locale]/faq', 'page');
        return { success: true };
    } catch (error) {
        console.error('Failed to create FAQ', error);
        return { success: false, error: 'Failed to create FAQ' };
    }
}

export async function updateFaq(id: string, formData: FormData) {
    try {
        await prisma.faqItem.update({
            where: { id },
            data: {
                question: formData.get('question') as string,
                answer: formData.get('answer') as string,
                sortOrder: parseInt(formData.get('sortOrder') as string) || 0,
                isActive: formData.get('isActive') === 'on',
            }
        });
        revalidatePath('/[locale]/admin/cms/pages', 'page');
        revalidatePath('/[locale]/faq', 'page');
        return { success: true };
    } catch (error) {
        console.error('Failed to update FAQ', error);
        return { success: false, error: 'Failed to update FAQ' };
    }
}

export async function deleteFaq(id: string) {
    try {
        await prisma.faqItem.delete({ where: { id } });
        revalidatePath('/[locale]/admin/cms/pages', 'page');
        revalidatePath('/[locale]/faq', 'page');
        return { success: true };
    } catch (error) {
        console.error('Failed to delete FAQ', error);
        return { success: false, error: 'Failed to delete FAQ' };
    }
}
