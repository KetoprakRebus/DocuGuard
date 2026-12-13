import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { resolveContractByIdOrAlias } from "@/lib/contract-resolver";

export async function GET(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const result = await resolveContractByIdOrAlias(id, user);
    if (!result.contract) {
      return NextResponse.json({ error: result.emptyReason || "Not found" }, { status: 404 });
    }

    return NextResponse.json({ contract: result.contract, clauses: result.clauses, certificate: result.certificate });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
