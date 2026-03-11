'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { toast } from 'sonner';

export default function AdminLoginForm({ locale }: { locale: string }) {
    const router = useRouter();
    const [isPending, setIsPending] = useState(false);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setIsPending(true);

        const formData = new FormData(event.currentTarget);
        const email = formData.get('email') as string;
        const password = formData.get('password') as string;

        try {
            const res = await signIn('credentials', {
                email,
                password,
                redirect: false,
            });

            if (res?.error) {
                toast.error("Invalid admin credentials");
                setIsPending(false);
            } else if (res?.ok) {
                // Manually push to the localized admin route, guaranteeing App Router transitions
                router.push(`/${locale}/admin`);
                router.refresh();
            }
        } catch (error) {
            toast.error("An error occurred during sign in");
            setIsPending(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6 text-left">
            <div>
                <label className="block text-xs uppercase tracking-widest text-zinc-400 mb-2">Email</label>
                <input
                    name="email"
                    type="email"
                    required
                    placeholder="admin@eddiebar.com"
                    className="w-full bg-zinc-950 border border-white/10 h-12 px-4 text-zinc-200 focus:border-primary outline-none transition-colors"
                    disabled={isPending}
                />
            </div>
            <div>
                <label className="block text-xs uppercase tracking-widest text-zinc-400 mb-2">Password</label>
                <input
                    name="password"
                    type="password"
                    required
                    placeholder="••••••••"
                    className="w-full bg-zinc-950 border border-white/10 h-12 px-4 text-zinc-200 focus:border-primary outline-none transition-colors"
                    disabled={isPending}
                />
            </div>
            <button
                type="submit"
                disabled={isPending}
                className="w-full h-12 mt-4 bg-primary text-primary-foreground tracking-widest uppercase text-sm hover:bg-amber-600 transition-colors font-bold disabled:opacity-50"
            >
                {isPending ? 'Authenticating...' : 'Sign In'}
            </button>
        </form>
    );
}
