import { SESSION_COOKIE } from "@/lib/server/auth";
import { sameOrigin } from "@/lib/server/request";

export async function POST(req: Request) {
  if (!sameOrigin(req.headers)) return new Response(null, { status: 403 });
  return new Response(null, {
    status: 303,
    headers: { location: "/admin/login", "set-cookie": `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0` },
  });
}
