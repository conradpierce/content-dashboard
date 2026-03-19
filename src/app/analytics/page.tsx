import { PageHeader } from "@/components/page-header";
import { AnalyticsDashboard } from "@/components/analytics/analytics-dashboard";

export default function AnalyticsPage() {
  return (
    <>
      <PageHeader
        title="Analytics"
        description="Content performance metrics powered by Metricool."
      />
      <main className="flex-1 px-8 py-6">
        <AnalyticsDashboard />
      </main>
    </>
  );
}
