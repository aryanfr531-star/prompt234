import { NextResponse } from "next/server";
import { ACTIVE_USER_COOKIE, DEMO_USERS } from "@/lib/demo-users";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { userId?: string };
    const found = DEMO_USERS.find((u) => u.id === body.userId);
    if (!found) {
      return NextResponse.json({ error: "Unknown demo user" }, { status: 400 });
    }

    const res = NextResponse.json({ user: found });
    res.cookies.set(ACTIVE_USER_COOKIE, found.id, {
      path: "/",
      httpOnly: false,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
