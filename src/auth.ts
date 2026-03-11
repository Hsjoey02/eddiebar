import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

export const { handlers, signIn, signOut, auth } = NextAuth({
    providers: [
        Credentials({
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            authorize: async (credentials) => {
                const adminEmail = process.env.ADMIN_EMAIL;
                const adminPassword = process.env.ADMIN_PASSWORD;

                if (!adminEmail || !adminPassword) {
                    console.error("CRITICAL: ADMIN_EMAIL or ADMIN_PASSWORD environment variables are not set.");
                    return null;
                }

                if (credentials.email === adminEmail && credentials.password === adminPassword) {
                    return { id: "1", name: "Admin", email: adminEmail, role: "admin" }
                }
                return null
            },
        }),
    ],
    secret: process.env.AUTH_SECRET || "fallback-secret-for-dev",
    pages: {
        signIn: "/admin/login",
    },
    callbacks: {
        jwt(params) {
            const { token, user } = params;
            if (user) {
                token.role = (user as { role?: string }).role;
            }
            return token;
        },
        session(params) {
            const { session, token } = params;
            if (session?.user) {
                (session.user as { role?: unknown }).role = token.role;
            }
            return session;
        }
    }
});
