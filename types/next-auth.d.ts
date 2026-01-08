// types/next-auth.d.ts
import "next-auth"
import "next-auth/jwt"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      role: "USER" | "STAFF" | "ADMIN"
      image?: string | null
    } & DefaultSession["user"]
  }
  interface User {
    role: "USER" | "STAFF" | "ADMIN"
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: "USER" | "STAFF" | "ADMIN"
  }
}