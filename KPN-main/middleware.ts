import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow login page and API through
  if (pathname === "/login" || pathname === "/api/login") {
    return NextResponse.next();
  }

  const auth = request.cookies.get("kpn_auth");
  if (auth?.value !== "bundl") {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|fonts|kpn-logo.png|favicon.ico).*)"],
};
