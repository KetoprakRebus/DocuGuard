import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { hashPassword, setSessionCookie } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { fullName, email, password, companyName, defaultPerspective } = await req.json();
    if (!fullName || !email || !password || !companyName) {
      return NextResponse.json({ error: "Semua field wajib diisi" }, { status: 400 });
    }

    const [existing] = await db.select().from(users).where(eq(users.email, email));
    if (existing) {
      return NextResponse.json({ error: "Email sudah terdaftar" }, { status: 400 });
    }

    const passwordHash = hashPassword(password);
    const [newUser] = await db.insert(users).values({
      fullName,
      email,
      passwordHash,
      companyName,
      defaultPerspective: defaultPerspective || "client",
      isDemoAccount: false, // New accounts start empty at 0 contracts
    }).returning();

    const sessionUser = {
      id: newUser.id,
      fullName: newUser.fullName,
      email: newUser.email,
      defaultPerspective: newUser.defaultPerspective,
      companyName: newUser.companyName,
      isDemoAccount: newUser.isDemoAccount,
    };

    await setSessionCookie(sessionUser);
    return NextResponse.json({ success: true, user: sessionUser });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Gagal registrasi" }, { status: 500 });
  }
}
