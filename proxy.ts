import middleware from "next-auth/middleware"
import type { NextRequest } from "next/server"

export default function proxy(req: NextRequest, ev: any) {
  return (middleware as any)(req, ev)
}

export const config = {
  matcher: ["/dashboard/:path*"],
}
