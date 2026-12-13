import { db } from "@/db";
import { contracts, contractClauses, auditCertificates } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { SessionUser } from "@/lib/auth";

export async function resolveContractByIdOrAlias(rawId: string, user: SessionUser) {
  const cleanId = decodeURIComponent(rawId || "").trim();
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (cleanId === "latest") {
    const userContracts = await db.select().from(contracts)
      .where(
        user.isDemoAccount 
          ? eq(contracts.isDemo, true) 
          : eq(contracts.ownerUserId, user.id)
      )
      .orderBy(desc(contracts.createdAt))
      .limit(1);

    if (userContracts.length === 0) {
      return { contract: null, clauses: [], certificate: null, emptyReason: "no_contracts" };
    }
    const contract = userContracts[0];
    const clauses = await db.select().from(contractClauses).where(eq(contractClauses.contractId, contract.id));
    const [cert] = await db.select().from(auditCertificates).where(eq(auditCertificates.contractId, contract.id));

    return { contract, clauses, certificate: cert || null, emptyReason: null };
  }

  if (!uuidRegex.test(cleanId)) {
    return { contract: null, clauses: [], certificate: null, emptyReason: "invalid_uuid" };
  }

  const [contract] = await db.select().from(contracts).where(eq(contracts.id, cleanId));
  if (!contract) {
    return { contract: null, clauses: [], certificate: null, emptyReason: "not_found" };
  }

  const clauses = await db.select().from(contractClauses).where(eq(contractClauses.contractId, contract.id));
  const [cert] = await db.select().from(auditCertificates).where(eq(auditCertificates.contractId, contract.id));

  return { contract, clauses, certificate: cert || null, emptyReason: null };
}
