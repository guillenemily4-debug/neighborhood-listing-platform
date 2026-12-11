import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const origin = request.headers.get("origin");

  const allowedOrigins = process.env.FRONTEND_URL
    ? [process.env.FRONTEND_URL]
    : [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
      ];

  if (origin && !allowedOrigins.includes(origin)) {
    return NextResponse.json(
      { error: "Request origin is not allowed" },
      { status: 403 }
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/api/:path*",
};
