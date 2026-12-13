import { db } from "@/db";
import { users, companyPlaybooks, contracts, contractClauses, auditCertificates } from "@/db/schema";
import { eq } from "drizzle-orm";
import { hashPassword } from "@/lib/auth";

export async function ensureDemoSeeded() {
  try {
    // 1. Check if demo users exist
    const [existingClient] = await db.select().from(users).where(eq(users.email, "bima@nusantararetail.co.id"));

    if (!existingClient) {
      const clientPasswordHash = hashPassword("demo1234");
      const vendorPasswordHash = hashPassword("demo1234");

      // Insert Demo Client
      const [clientUser] = await db.insert(users).values({
        fullName: "Bima Wijaya",
        email: "bima@nusantararetail.co.id",
        passwordHash: clientPasswordHash,
        defaultPerspective: "client",
        companyName: "PT Nusantara Retail Tbk",
        isDemoAccount: true,
      }).returning();

      // Insert Demo Vendor
      const [vendorUser] = await db.insert(users).values({
        fullName: "Clarissa Tan",
        email: "clarissa@kreasicloud.id",
        passwordHash: vendorPasswordHash,
        defaultPerspective: "vendor",
        companyName: "PT Kreasi Cloud Indonesia",
        isDemoAccount: true,
      }).returning();

      // 2. Insert Demo Playbooks for Client
      const clientPlaybooksData = [
        {
          ownerUserId: clientUser.id,
          ruleTitle: "Termin Pembayaran Maksimal Net-30",
          category: "Payment Terms",
          requirementText: "Semua kontrak pengadaan atau jasa harus menetapkan termin pembayaran maksimal Net-30 hari setelah BAST diterima.",
          severityIfViolated: "high",
          isActive: true,
          isDemo: true,
        },
        {
          ownerUserId: clientUser.id,
          ruleTitle: "Batasan Tanggung Jawab Maksimal 100% Nilai Kontrak",
          category: "Liability & Penalty",
          requirementText: "Kewajiban ganti rugi (liability cap) tidak boleh unlimited dan harus dibatasi maksimal sebesar total nilai kontrak.",
          severityIfViolated: "high",
          isActive: true,
          isDemo: true,
        },
        {
          ownerUserId: clientUser.id,
          ruleTitle: "Kepemilikan Hak Kekayaan Intelektual (HAKI)",
          category: "IP Ownership",
          requirementText: "Seluruh kode sumber (source code) dan hasil kustomisasi khusus yang didanai klien wajib menjadi milik penuh pihak Klien.",
          severityIfViolated: "medium",
          isActive: true,
          isDemo: true,
        },
        {
          ownerUserId: clientUser.id,
          ruleTitle: "Perpanjangan Otomatis (Auto-Renewal) Harus Ada Hak Opt-Out",
          category: "Termination & Auto-Renewal",
          requirementText: "Klausul perpanjangan otomatis harus mencantumkan hak pembatalan tanpa penalti dengan pemberitahuan 30 hari.",
          severityIfViolated: "medium",
          isActive: true,
          isDemo: true,
        },
      ];

      await db.insert(companyPlaybooks).values(clientPlaybooksData);

      // 3. Insert 3 Realistic Sample Contracts
      // Contract 1: SaaS ERP Retail
      const [c1] = await db.insert(contracts).values({
        ownerUserId: clientUser.id,
        contractCode: "CTR-2026-901",
        title: "Perjanjian Lisensi & Pengembangan Sistem ERP Retail",
        counterpartyName: "PT Solusi Teknologi Nusantara",
        contractType: "SaaS / IT Vendor",
        perspective: "client",
        contractValueIdr: 480000000,
        overallRiskScore: 78,
        postRedlineRiskScore: 22,
        status: "audited",
        rawText: `PERJANJIAN LISENSI DAN PENGEMBANGAN SISTEM ERP RETAIL...\nPasal 4.1 Pembayaran wajib dilunasi dalam 90 hari.\nPasal 8.3 Tanggung jawab ganti rugi tanpa batasan maksimum (unlimited liability).\nPasal 12.1 Perpanjangan otomatis 1 tahun dengan penalti 100%.`,
        executiveSummary: "Kontrak ERP Retail bernilai Rp 480 Juta memiliki risiko tinggi (78/100) terutama pada ketentuan termin 90 hari dan unlimited liability. Setelah redline, risiko turun menjadi 22/100.",
        negotiationEmailDraft: "Kepada Tim Legal PT Solusi Teknologi Nusantara,\n\nTerkait draf Perjanjian ERP Retail, kami mengusulkan penyesuaian termin pembayaran menjadi Net-30 hari serta pembatasan liability cap sebesar 100% nilai kontrak.\n\nSalam,\nPT Nusantara Retail Tbk",
        isDemo: true,
      }).returning();

      await db.insert(contractClauses).values([
        {
          contractId: c1.id,
          clauseNumber: "Pasal 4.1",
          clauseTitle: "Ketentuan Pembayaran 90 Hari",
          category: "Payment Terms",
          riskLevel: "critical",
          riskScore: 85,
          originalText: "Pembayaran wajib dilunasi oleh Pihak Pertama dalam jangka waktu 90 hari kalender setelah invoice diterima.",
          riskExplanation: "Termin 90 hari sangat memberatkan cash flow perusahaan dan melanggar playbook Net-30.",
          financialExposureNote: "Potensi tertahannya dana operasional hingga 3 bulan.",
          playbookViolation: "Termin Pembayaran Maksimal Net-30",
          suggestedRedlineText: "Pembayaran wajib dilunasi oleh Pihak Pertama dalam jangka waktu 30 (tiga puluh) hari kalender setelah invoice dan BAST diterima.",
          negotiationTalkingPoint: "Standar internal kami menetapkan termin maksimal Net-30 hari.",
          redlineStatus: "pending",
          sortOrder: 1,
        },
        {
          contractId: c1.id,
          clauseNumber: "Pasal 8.3",
          clauseTitle: "Unlimited Liability",
          category: "Liability & Penalty",
          riskLevel: "critical",
          riskScore: 92,
          originalText: "Pihak Kedua bertanggung jawab penuh atas segala kerugian langsung maupun tidak langsung tanpa batasan maksimum.",
          riskExplanation: "Eksposur tanggung jawab tidak terbatas (unlimited) sangat berisiko terhadap aset perusahaan.",
          financialExposureNote: "Potensi kerugian melebihi nilai kontrak keseluruhan.",
          playbookViolation: "Batasan Tanggung Jawab Maksimal 100% Nilai Kontrak",
          suggestedRedlineText: "Total kewajiban ganti rugi maksimum dari masing-masing pihak dibatasi sebesar 100% dari nilai kontrak.",
          negotiationTalkingPoint: "Kami tidak dapat menyetujui kewajiban tanpa batas (unlimited liability).",
          redlineStatus: "pending",
          sortOrder: 2,
        },
        {
          contractId: c1.id,
          clauseNumber: "Pasal 12.1",
          clauseTitle: "Auto-Renewal & Penalti",
          category: "Termination & Auto-Renewal",
          riskLevel: "moderate",
          riskScore: 60,
          originalText: "Perjanjian diperpanjang otomatis 1 tahun dengan penalti 100% jika dibatalkan sebelum waktunya.",
          riskExplanation: "Penalti pembatalan 100% bersifat menghukum.",
          financialExposureNote: "Risiko denda penuh pembatalan sepihak.",
          playbookViolation: "Perpanjangan Otomatis Tanpa Opsi Opt-Out Mudah",
          suggestedRedlineText: "Perjanjian dapat diperpanjang berdasarkan kesepakatan tertulis dengan pemberitahuan 30 hari.",
          negotiationTalkingPoint: "Usulan klausul perpanjangan secara tertulis lebih adil bagi kedua belah pihak.",
          redlineStatus: "pending",
          sortOrder: 3,
        }
      ]);

      // Contract 2: Cold-Chain Logistics
      const [c2] = await db.insert(contracts).values({
        ownerUserId: clientUser.id,
        contractCode: "CTR-2026-902",
        title: "Kontrak Jasa Logistik & Cold-Chain Distribution",
        counterpartyName: "PT Logistik Dingin Sejahtera",
        contractType: "Procurement / Supply",
        perspective: "client",
        contractValueIdr: 240000000,
        overallRiskScore: 61,
        postRedlineRiskScore: 19,
        status: "audited",
        rawText: `PERJANJIAN LOGISTIK COLD-CHAIN...\nPasal 6.2 Kenaikan tarif sepihak 25% per tahun.\nPasal 9.1 Force majeure tidak mencakup pemadaman listrik PLN.`,
        executiveSummary: "Kontrak logistik senilai Rp 240 Juta memiliki klausul kenaikan tarif sepihak yang berisiko menggelembungkan anggaran operasional.",
        negotiationEmailDraft: "Kepada PT Logistik Dingin Sejahtera,\n\nKami meminta penyesuaian pada Pasal 6.2 terkait kenaikan tarif yang harus melalui persetujuan tertulis.\n\nSalam,\nPT Nusantara Retail Tbk",
        isDemo: true,
      }).returning();

      await db.insert(contractClauses).values([
        {
          contractId: c2.id,
          clauseNumber: "Pasal 6.2",
          clauseTitle: "Kenaikan Tarif Sepihak",
          category: "Payment Terms",
          riskLevel: "critical",
          riskScore: 75,
          originalText: "Pihak Kedua berhak menaikkan tarif layanan sebesar 25% setiap tahun tanpa persetujuan tertulis dari Pihak Pertama.",
          riskExplanation: "Kenaikan tarif sepihak merusak perencanaan anggaran tahunan perusahaan.",
          financialExposureNote: "Potensi pembengkakan biaya logistik hingga 25%.",
          playbookViolation: "Termin Pembayaran Maksimal Net-30",
          suggestedRedlineText: "Kenaikan tarif layanan wajib diajukan secara tertulis selambat-lambatnya 60 hari sebelumnya dan memerlukan persetujuan tertulis dari Pihak Pertama.",
          negotiationTalkingPoint: "Setiap penyesuaian tarif harus disetujui bersama secara tertulis.",
          redlineStatus: "pending",
          sortOrder: 1,
        }
      ]);

      // Contract 3: NDA Fintech (Approved & Certified)
      const [c3] = await db.insert(contracts).values({
        ownerUserId: clientUser.id,
        contractCode: "CTR-2026-903",
        title: "Mutual Non-Disclosure Agreement (NDA) Kemitraan Fintech",
        counterpartyName: "PT Dompet Digital Nusantara",
        contractType: "NDA / Kemitraan",
        perspective: "client",
        contractValueIdr: 0,
        overallRiskScore: 18,
        postRedlineRiskScore: 5,
        status: "approved",
        rawText: `MUTUAL NDA...\nPasal 1 Seluruh data rahasia dijaga selama 3 tahun.\nPasal 2 Tidak ada kewajiban finansial yang timbul dari perjanjian ini.`,
        executiveSummary: "NDA Kemitraan Fintech telah diaudit dan disetujui penuh. Risiko sangat rendah.",
        negotiationEmailDraft: "NDA disetujui tanpa catatan.",
        isDemo: true,
      }).returning();

      await db.insert(contractClauses).values([
        {
          contractId: c3.id,
          clauseNumber: "Pasal 1.1",
          clauseTitle: "Kewajiban Kerahasiaan Standar",
          category: "Confidentiality",
          riskLevel: "safe",
          riskScore: 10,
          originalText: "Para Pihak sepakat menjaga kerahasiaan data selama 3 tahun.",
          riskExplanation: "Klausul aman dan seimbang.",
          financialExposureNote: "Nihil.",
          playbookViolation: null,
          suggestedRedlineText: "Para Pihak sepakat menjaga kerahasiaan data selama 3 tahun. (Disetujui)",
          negotiationTalkingPoint: "Sudah sesuai.",
          redlineStatus: "accepted_redline",
          sortOrder: 1,
        }
      ]);

      // Insert Audit Certificate for c3
      await db.insert(auditCertificates).values({
        contractId: c3.id,
        verificationCode: "DG-2026-SAFE88",
        approvedBy: "Bima Wijaya (Head of Legal PT Nusantara Retail Tbk)",
        initialRiskScore: 18,
        finalRiskScore: 5,
      });

    }
  } catch (e) {
    console.error("Error seeding demo data:", e);
  }
}
