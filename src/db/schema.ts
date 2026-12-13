import { pgTable, uuid, text, timestamp, boolean, integer, bigint } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  defaultPerspective: text("default_perspective").default("client").notNull(),
  companyName: text("company_name").notNull(),
  isDemoAccount: boolean("is_demo_account").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const contracts = pgTable("contracts", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerUserId: uuid("owner_user_id").references(() => users.id, { onDelete: "cascade" }),
  contractCode: text("contract_code").notNull(),
  title: text("title").notNull(),
  counterpartyName: text("counterparty_name").notNull(),
  contractType: text("contract_type").notNull(),
  perspective: text("perspective").default("client").notNull(),
  contractValueIdr: bigint("contract_value_idr", { mode: "number" }).default(0).notNull(),
  overallRiskScore: integer("overall_risk_score").default(0).notNull(),
  postRedlineRiskScore: integer("post_redline_risk_score").default(0).notNull(),
  status: text("status").default("audited").notNull(),
  rawText: text("raw_text").notNull(),
  executiveSummary: text("executive_summary").notNull(),
  negotiationEmailDraft: text("negotiation_email_draft").notNull(),
  isDemo: boolean("is_demo").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const contractsRelations = relations(contracts, ({ many }) => ({
  clauses: many(contractClauses),
}));

export const contractClauses = pgTable("contract_clauses", {
  id: uuid("id").defaultRandom().primaryKey(),
  contractId: uuid("contract_id").references(() => contracts.id, { onDelete: "cascade" }).notNull(),
  clauseNumber: text("clause_number").notNull(),
  clauseTitle: text("clause_title").notNull(),
  category: text("category").notNull(),
  riskLevel: text("risk_level").notNull(),
  riskScore: integer("risk_score").notNull(),
  originalText: text("original_text").notNull(),
  riskExplanation: text("risk_explanation").notNull(),
  financialExposureNote: text("financial_exposure_note").notNull(),
  playbookViolation: text("playbook_violation"),
  suggestedRedlineText: text("suggested_redline_text").notNull(),
  negotiationTalkingPoint: text("negotiation_talking_point").notNull(),
  redlineStatus: text("redline_status").default("pending").notNull(),
  sortOrder: integer("sort_order").default(1).notNull(),
});

export const contractClausesRelations = relations(contractClauses, ({ one }) => ({
  contract: one(contracts, {
    fields: [contractClauses.contractId],
    references: [contracts.id],
  }),
}));

export const companyPlaybooks = pgTable("company_playbooks", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerUserId: uuid("owner_user_id").references(() => users.id, { onDelete: "cascade" }),
  ruleTitle: text("rule_title").notNull(),
  category: text("category").notNull(),
  requirementText: text("requirement_text").notNull(),
  severityIfViolated: text("severity_if_violated").default("high").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  isDemo: boolean("is_demo").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const auditCertificates = pgTable("audit_certificates", {
  id: uuid("id").defaultRandom().primaryKey(),
  contractId: uuid("contract_id").references(() => contracts.id, { onDelete: "cascade" }).notNull().unique(),
  verificationCode: text("verification_code").notNull().unique(),
  approvedBy: text("approved_by").notNull(),
  initialRiskScore: integer("initial_risk_score").notNull(),
  finalRiskScore: integer("final_risk_score").notNull(),
  issuedAt: timestamp("issued_at").defaultNow().notNull(),
});
