import "./globals.css";

export const metadata = {
  title: "DocuGuard AI",
  description: "Autonomous Contract Risk Auditor",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="antialiased">{children}</body>
    </html>
  );
}
