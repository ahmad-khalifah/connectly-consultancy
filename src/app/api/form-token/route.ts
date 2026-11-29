import { issueFormToken } from "@/lib/server/form-token";
import { json } from "@/lib/server/http";

export const dynamic = "force-dynamic";

export function GET() {
  return json({ token: issueFormToken() });
}
