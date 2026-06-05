import { NextResponse } from "next/server";
import { isAdminKeyRequired } from "@/lib/storageMode";

export function getAllowedOrigin(request: Request): string | null {
  const origin = request.headers.get("origin");
  const allowed = process.env.ALLOWED_ORIGIN;
  if (!origin) {
    return null;
  }
  if (!allowed || allowed === "*") {
    return origin;
  }
  const allowedList = allowed.split(",").map((o) => o.trim());
  if (allowedList.includes(origin)) {
    return origin;
  }
  return null;
}

export function corsHeaders(request: Request): HeadersInit {
  const origin = getAllowedOrigin(request);
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400"
  };
  if (origin) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers.Vary = "Origin";
  }
  return headers;
}

export function jsonResponse(
  request: Request,
  body: unknown,
  status = 200
): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: corsHeaders(request)
  });
}

export function optionsResponse(request: Request): NextResponse {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders(request)
  });
}

export function verifyAdmin(request: Request): boolean {
  if (!isAdminKeyRequired()) {
    return true;
  }
  const apiKey = process.env.ADMIN_API_KEY;
  if (!apiKey) {
    return false;
  }
  const auth = request.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) {
    return false;
  }
  return auth.slice(7) === apiKey;
}

export function unauthorizedResponse(request: Request): NextResponse {
  return jsonResponse(request, { error: "Unauthorized" }, 401);
}
