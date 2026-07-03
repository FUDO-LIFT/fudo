import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb/mongoose";
import User from "@/models/User";
import Profile from "@/models/Profile";

import { edgeConfig } from "./edge-config";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...edgeConfig,
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        await connectToDatabase();

        const user = await User.findOne({
          email: credentials.email.toLowerCase(),
        });
        if (!user) return null;

        const isValid = await bcrypt.compare(
          credentials.password,
          user.passwordHash,
        );
        if (!isValid) return null;

        // Get profile for role
        const profile = await Profile.findOne({ userId: user._id });

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.fullName,
          role: profile?.role || "user",
        };
      },
    }),
  ],
  secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET,
});
