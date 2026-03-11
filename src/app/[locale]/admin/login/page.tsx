import AdminLoginForm from './AdminLoginForm';

export const dynamic = 'force-dynamic';

export default async function LoginPage({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;

    return (
        <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6 w-full absolute top-0 left-0 z-50">
            <div className="w-full max-w-sm bg-zinc-900 border border-white/5 p-10 space-y-8 text-center shadow-2xl">
                <h1 className="text-2xl font-serif text-primary">Admin Access</h1>
                <AdminLoginForm locale={locale} />
            </div>
        </div>
    );
}
