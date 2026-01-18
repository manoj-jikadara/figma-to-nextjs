import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import connectDB from "./db";
import User from "@/models/User";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Invalid credentials");
        }

        try {
          await connectDB();
        } catch (error: any) {
          console.error("Database connection error:", error.message);
          throw new Error("Database connection failed. Please check your MongoDB configuration.");
        }

        const user = await User.findOne({ email: credentials.email });

        if (!user) {
          throw new Error("Invalid credentials");
        }

        // Check if user signed up with Google OAuth and doesn't have a password
        if (user.provider === "google" && !user.password) {
          throw new Error(
            "This account was created with Google. Please sign in with Google or use 'Forgot Password' to set a password."
          );
        }

        if (!user.password) {
          throw new Error("Invalid credentials");
        }

        const isPasswordValid = await user.comparePassword(
          credentials.password
        );

        if (!isPasswordValid) {
          throw new Error("Invalid credentials");
        }

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name || null,
          image: user.image || null,
        };
      },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
      }
      if (account) {
        try {
          await connectDB();
          const dbUser = await User.findOne({ email: token.email });
          if (dbUser) {
            token.id = dbUser._id.toString();
          }
        } catch (error: any) {
          console.error("Database connection error in JWT callback:", error.message);
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
    async signIn({ user, account, profile }) {
      if (account?.provider === "google") {
        try {
          await connectDB();
          const existingUser = await User.findOne({ email: user.email });

          if (!existingUser) {
            // Create new user with Google OAuth
            await User.create({
              email: user.email,
              name: user.name,
              image: user.image,
              provider: "google",
              emailVerified: new Date(),
            });
          } else {
            // User exists - update provider if needed and sync profile
            if (existingUser.provider === "credentials") {
              // User has both Google and password - keep credentials provider but update profile
              existingUser.name = user.name || existingUser.name;
              existingUser.image = user.image || existingUser.image;
              if (!existingUser.emailVerified) {
                existingUser.emailVerified = new Date();
              }
              await existingUser.save();
            } else {
              // Google user - just update profile info
              existingUser.name = user.name || existingUser.name;
              existingUser.image = user.image || existingUser.image;
              await existingUser.save();
            }
          }
        } catch (error: any) {
          console.error("Database connection error in signIn callback:", error.message);
          // Re-throw with a more user-friendly message
          if (error.message?.includes("IP") || error.message?.includes("whitelist")) {
            throw new Error(error.message);
          }
          throw new Error(
            "Could not connect to MongoDB. Please check your database configuration and ensure your IP is whitelisted in MongoDB Atlas."
          );
        }
      }
      return true;
    },
  },
  pages: {
    signIn: "/signin",
    error: "/signin",
  },
  secret: process.env.NEXTAUTH_SECRET,
};
