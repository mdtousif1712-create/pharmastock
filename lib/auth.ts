import NextAuth, { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import connectToDatabase from "@/lib/db"
import { User, Organization } from "@/lib/models"
import bcrypt from "bcryptjs"

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Invalid credentials")
        }

        const email = credentials.email.trim().toLowerCase()

        try {
          await connectToDatabase()
        } catch (error) {
          console.error("Login database connection error:", error)
          throw new Error("Unable to connect to the database. Please try again later.")
        }

        const user = await User.findOne({ email })
        if (!user) {
          throw new Error("Invalid credentials")
        }

        const isPasswordCorrect = await bcrypt.compare(credentials.password, user.password)
        if (!isPasswordCorrect) {
          throw new Error("Invalid credentials")
        }

        // Fetch organization id to include in session
        const organization = await Organization.findOne({ ownerId: user._id })

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.fullName,
          organizationId: organization?._id.toString() || null
        }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.organizationId = (user as any).organizationId
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id as string
        ;(session.user as any).organizationId = token.organizationId as string
      }
      return session
    }
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
}
