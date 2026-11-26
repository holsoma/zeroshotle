import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
export const configured = Boolean(
  process.env.GITHUB_ID &&
  process.env.GITHUB_SECRET &&
  process.env.AUTH_SECRET &&
  process.env.DATABASE_URL,
);
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: configured
    ? [
        GitHub({
          clientId: process.env.GITHUB_ID,
          clientSecret: process.env.GITHUB_SECRET,
        }),
      ]
    : [],
  session: { strategy: "jwt" },
  callbacks: {
    jwt({ token, account }) {
      if (account?.provider === "github") token.sub = account.providerAccountId;
      return token;
    },
    session({ session, token }) {
      if (session.user && token.sub) session.user.id = token.sub;
      return session;
    },
  },
});
