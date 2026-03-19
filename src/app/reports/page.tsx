import { PageHeader } from "@/components/page-header";
import { ReportsDashboard } from "@/components/reports/reports-dashboard";

export default function ReportsPage() {
  return (
    <>
      <PageHeader
        title="Reports"
        description="Generate shareable performance summaries for any time period."
      />
      <main className="flex-1 px-8 py-6">
        <ReportsDashboard />
      </main>
    </>
  );
}
