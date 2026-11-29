import { NextResponse, type NextRequest } from "next/server";

// First line of defence for the admin area: no session cookie, no admin pages. The cookie's
// signature and expiry are verified again on the server by requireAdmin() / currentAdmin().
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/login") return NextResponse.next();
  if (!request.cookies.has("cx_admin")) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
