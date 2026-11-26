import { auth, configured } from "@/auth";
import { synchronise } from "@/lib/db";
import { validate } from "@/lib/validate";
export async function POST(req: Request) {
  if (!configured)
    return Response.json(
      { error: "Account sync unavailable" },
      { status: 503 },
    );
  if (req.headers.get("origin") !== new URL(req.url).origin)
    return new Response(null, { status: 403 });
  const session = await auth();
  if (!session?.user?.id) return new Response(null, { status: 401 });
  const input = await req.json().catch(() => null);
  const data = validate(input);
  if (!data)
    return Response.json({ error: "Invalid progress" }, { status: 400 });
  try {
    return Response.json(await synchronise(session.user.id, data));
  } catch {
    return Response.json(
      { error: "Sync unavailable. Your progress is saved on this device." },
      { status: 503 },
    );
  }
}
