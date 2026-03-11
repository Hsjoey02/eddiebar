import { auth } from '@/auth';
import { redirect } from 'next/navigation';

export default async function SettingsLayout({
    children,
}: {
    children: React.ReactNode
}) {
    // Authenticate all Settings routes
    const session = await auth();
    if (!session) {
        redirect('/admin/login');
    }

    return (
        <div className="admin-settings-wrapper">
            {children}
        </div>
    );
}
