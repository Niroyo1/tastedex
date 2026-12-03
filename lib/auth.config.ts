import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";

export const authConfig = {
  providers: [Google],
  pages: { signIn: "/login" },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const loggedIn = !!auth?.user;

      if (nextUrl.pathname === "/login") {
        return loggedIn ? Response.redirect(new URL("/", nextUrl)) : true;
      }

      return loggedIn;
    },
  },
} satisfies NextAuthConfig;