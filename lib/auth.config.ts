import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";

const PUBLIC_PROFILE = /^\/u\/[a-z0-9_-]{3,20}(\/opengraph-image[\w-]*)?\/?$/i;

export const authConfig = {
  providers: [Google],
  pages: { signIn: "/login" },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const loggedIn = !!auth?.user;
      const { pathname } = nextUrl;

      if (pathname === "/login") {
        return loggedIn ? Response.redirect(new URL("/", nextUrl)) : true;
      }

      if (PUBLIC_PROFILE.test(pathname)) {
        return true;
      }

      return loggedIn;
    },
  },
} satisfies NextAuthConfig;