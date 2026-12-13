import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { ensureDemoSeeded } from "@/db/seed";
import { setSessionCookie } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    await ensureDemoSeeded();
    const body = await req.json().catch(() => ({}));
    const perspective = body.perspective || "client";

    const email = perspective === "vendor" ? "clarissa@kreasicloud.id" : "bima@nusantararetail.co.id";
    const [user] = await db.select().from(users).where(eq(users.email, email));

    if (!user) {
      return NextResponse.json({ error: "Demo user not found" }, { status: 404 });
    }

    const sessionUser = {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      defaultPerspective: user.defaultPerspective,
      companyName: user.companyName,
      isDemoAccount: user.isDemoAccount,
    };

    await setSessionCookie(sessionUser);
    return NextResponse.json({ success: true, user: sessionUser });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Gagal demo login" }, { status: 500 });
  }
}
