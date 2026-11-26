import { configured, handlers } from "@/auth";
import type { NextRequest } from "next/server";
function unavailable() {
  return Response.json(
    { error: "Account sync is unavailable" },
    { status: 503 },
  );
}
export const GET = (r: NextRequest) =>
  configured ? handlers.GET(r) : unavailable();
export const POST = (r: NextRequest) =>
  configured ? handlers.POST(r) : unavailable();
