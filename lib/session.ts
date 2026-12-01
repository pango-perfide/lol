import { createHmac, timingSafeEqual } from "node:crypto";

function decode(value: string) {
  return Buffer.from(value, "base64url").toString("utf8");
}

export function getSessionEmail(request: Request) {
  const cookieHeader = request.headers.get("cookie") || "";
  const token = cookieHeader
    .split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith("league_team_hub_session="))
    ?.split("=")
    .slice(1)
    .join("=");
  const secret = process.env.AUTH_SECRET;
  if (!token || !secret) return null;

  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;

  try {
    const expected = createHmac("sha256", secret).update(payload).digest("base64url");
    const left = Buffer.from(signature);
    const right = Buffer.from(expected);
    if (left.length !== right.length || !timingSafeEqual(left, right)) return null;

    const claims = JSON.parse(decode(payload));
    if (typeof claims.exp !== "number" || claims.exp <= Math.floor(Date.now() / 1000)) return null;
    return typeof claims.email === "string" ? claims.email : null;
  } catch {
    return null;
  }
}
