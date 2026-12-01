import { NextRequest, NextResponse } from "next/server";

const PRIVATE_PAGE_PATHS = [
  "/profile",
  "/team",
  "/recruitment",
  "/apply",
  "/team/applications",
];

const PRIVATE_API_PATHS = [
  "/api/teams",
  "/api/recruitment",
  "/api/applications",
  "/api/notifications",
];

function isPrivatePath(pathname: string, paths: string[]) {
  return paths.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

function decodeBase64Url(value: string) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  return atob(padded);
}

async function hasValidSession(request: NextRequest) {
  const token = request.cookies.get("league_team_hub_session")?.value;
  const secret = process.env.AUTH_SECRET;
  if (!token || !secret) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;

  try {
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
    const validSignature = await crypto.subtle.verify("HMAC", key, Uint8Array.from(decodeBase64Url(signature), (character) => character.charCodeAt(0)), new TextEncoder().encode(payload));
    if (!validSignature) return false;
    const claims = JSON.parse(decodeBase64Url(payload));
    return typeof claims.exp === "number" && claims.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const privatePage = isPrivatePath(pathname, PRIVATE_PAGE_PATHS);
  const privateApi = isPrivatePath(pathname, PRIVATE_API_PATHS);
  if (!privatePage && !privateApi) return NextResponse.next();
  if (await hasValidSession(request)) return NextResponse.next();
  if (privateApi) return NextResponse.json({ message: "Connexion requise pour accéder à cette action." }, { status: 401 });
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/profile/:path*", "/team/:path*", "/recruitment/:path*", "/apply/:path*", "/api/teams/:path*", "/api/recruitment/:path*", "/api/applications/:path*", "/api/notifications/:path*"],
};
