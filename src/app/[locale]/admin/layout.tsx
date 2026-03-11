import { auth } from '@/auth';
import { redirect } from 'next/navigation';

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    // Master Authentication Check for ALL /admin routes natively.
    const session = await auth();
    
    // If we're not logged in, boot to the login screen immediately.
    // This catches /admin/settings, /admin/cms/, etc.
    if (!session) {
        redirect('/admin/login');
    }

    return (
        <div className="admin-master-wrapper">
            {children}
        </div>
    );
}
