import { NextResponse, type NextRequest } from "next/server"

// Prevent accidental auth token loss due to switching between localhost and 127.0.0.1.
// localStorage is origin-scoped, so this keeps a single canonical dev origin.
export function middleware(req: NextRequest) {
  // NOTE: Next.js normalizes loopback hosts to `localhost` internally, so rely on the raw Host header.
  const host = req.headers.get("host") || ""
  if (host.startsWith("localhost")) {
    const port = host.split(":")[1]
    const proto = req.nextUrl.protocol || "http:"
    const dest = `${proto}//127.0.0.1${port ? `:${port}` : ""}${req.nextUrl.pathname}${req.nextUrl.search}`
    return NextResponse.redirect(dest)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|manifest.json|icons/|robots.txt|sitemap.xml).*)"],
}
