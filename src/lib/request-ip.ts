import { createHmac } from "node:crypto";

export function getIpHash(request: Request) {
  const forwarded = request.headers.get("x-vercel-forwarded-for")
    ?? request.headers.get("x-forwarded-for")
    ?? request.headers.get("x-real-ip")
    ?? "local-development";
  const ip = forwarded.split(",")[0]?.trim().toLowerCase() || "local-development";
  const secret = process.env.IP_HASH_SECRET;
  if (!secret) throw new Error("IP_HASH_SECRET_MISSING");
  return createHmac("sha256", secret).update(ip).digest("hex");
}
