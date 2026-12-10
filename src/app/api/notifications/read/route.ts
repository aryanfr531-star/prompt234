import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getActiveDemoUser } from "@/lib/active-user";

export async function POST() {
  const user = await getActiveDemoUser();
  await db.notification.updateMany({
    where: { userId: user.id, read: false },
    data: { read: true },
  });
  return NextResponse.json({ ok: true });
}
