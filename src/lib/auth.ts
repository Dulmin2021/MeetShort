import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { memoryDb } from "./db";

export const authOptions: NextAuthOptions = {
  providers: [
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
    CredentialsProvider({
      name: "Email & Password",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "name@company.com" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email) {
          return null;
        }

        let user = memoryDb.getUserByEmail(credentials.email);

        // If user doesn't exist yet, auto-provision user on signup/login in demo
        if (!user) {
          const userName = credentials.email.split("@")[0];
          user = memoryDb.createUser({
            id: `usr_${Date.now()}`,
            name: userName.charAt(0).toUpperCase() + userName.slice(1),
            email: credentials.email,
            passwordHash: credentials.password || "demo_pass",
            image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDn56Xq7PC6BthMRotr25QLzPykbkXKcBRu8i5yZt_AXwsEwaVGD5HVQIn5GezuNltQ4BSKg0_P-I-UWBexd8qedcB-2tumExO4eEzRy_jUbTnUz7cl6DBrZYOfTGCRTm0Onnqtw0akiltHft_YpBYUrfvjVpCxwek1nsozaUrP1g0_6_dp2b_2xgBA2zoMCCv5xUnVJZoQMAYKYyovSOtjSzmYxV7gMr9DW2dDhBWhtHnzGqafimyP",
            role: "user",
            languagePref: "si",
            retentionDays: 30,
          });
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.id) {
        (session.user as any).id = token.id as string;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET || "sinhalaminutes_super_secure_jwt_secret_dev_32char_key",
};
