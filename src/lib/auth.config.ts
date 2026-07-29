import type { NextAuthConfig } from "next-auth";

/**
 * Config "edge-safe" (sans Prisma/bcrypt) partagee entre le middleware
 * et la config NextAuth complete (src/lib/auth.ts). Le middleware ne fait
 * que lire le cookie de session JWT: il ne doit jamais importer Prisma
 * (incompatible avec le runtime Edge).
 */
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
  trustHost: true,
  providers: [],
} satisfies NextAuthConfig;
