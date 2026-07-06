export const edgeConfig = {
  providers: [], // Providers are defined in the main config to avoid Edge runtime Node wrapper issues
  session: { 
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days (persistent)
  },
  pages: {
    signIn: "/auth/login",
    newUser: "/profile/setup",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.userId = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role;
        session.user.id = token.userId;
      }
      return session;
    },
  },
};
