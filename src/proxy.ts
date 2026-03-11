import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { NextRequest } from 'next/server';

const intlMiddleware = createMiddleware(routing);

export default function middleware(req: NextRequest) {
    // Let NextAuth handle its own /api/auth routes untouched by intl middleware
    if (req.nextUrl.pathname.startsWith('/api/')) {
        return;
    }

    return intlMiddleware(req);
}

export const config = {
    // Match only internationalized pathnames
    // Exclude /api/ and next internals to avoid confusing NextAuth
    matcher: ['/((?!api|_next/static|_next/image|favicon.ico|videos|images).*)']
};
