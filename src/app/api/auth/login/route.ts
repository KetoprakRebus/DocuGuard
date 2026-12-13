import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { verifyPassword, setSessionCookie } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ error: "Email dan password wajib diisi" }, { status: 400 });
    }

    const [user] = await db.select().from(users).where(eq(users.email, email));
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({ error: "Email atau password salah" }, { status: 401 });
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
    return NextResponse.json({ error: e.message || "Gagal login" }, { status: 500 });
  }
}
