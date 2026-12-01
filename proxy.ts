import { withAuth, type NextRequestWithAuth } from "next-auth/middleware"
import type { NextFetchEvent } from "next/server"

const authMiddleware = withAuth({
  pages: {
    signIn: "/login",
  },
})

export default function proxy(req: NextRequestWithAuth, ev: NextFetchEvent) {
  return authMiddleware(req, ev)
}

export const config = {
  matcher: ["/dashboard/:path*"],
}
