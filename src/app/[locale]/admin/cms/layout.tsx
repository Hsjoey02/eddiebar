import { auth } from '@/auth';
import { redirect } from 'next/navigation';

export default async function CMSLayout({
    children,
}: {
    children: React.ReactNode
}) {
    // Authenticate all CMS routes
    const session = await auth();
    if (!session) {
        redirect('/admin/login');
    }

    return (
        <div className="admin-cms-wrapper">
            {children}
        </div>
    );
}
