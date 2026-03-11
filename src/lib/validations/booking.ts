import * as z from 'zod';

export const bookingSchema = z.object({
    date: z.string().min(1, "Please select a date"),
    time: z.string().min(1, "Please select a time"),
    partySize: z.coerce.number().min(1, 'Minimum 1 guest').max(50, 'Contact us directly for groups over 50'),
    seatingPreference: z.enum(['ANY', 'TABLE', 'VIP', 'COUNTER', 'PRIVATE']).default('ANY'),
    upsellIds: z.array(z.string()).default([]),
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email address').optional().or(z.literal('')),
    phone: z.string().min(8, 'Please enter a valid phone number').optional().or(z.literal('')),
    preferredContact: z.enum(['email', 'phone', 'line', 'whatsapp']).default('email'),
    celebrationType: z.enum(['none', 'birthday', 'anniversary', 'business', 'other']).default('none'),
    specialRequests: z.string().optional(),
    paymentChoice: z.enum(['PAY_NOW', 'HOLD', 'PAY_LATER']).optional(),
});

export type BookingFormValues = z.infer<typeof bookingSchema>;
