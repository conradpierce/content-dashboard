import { PageHeader } from "@/components/page-header";
import { CompetitorDashboard } from "@/components/competitors/competitor-dashboard";

export default function CompetitorsPage() {
  return (
    <>
      <PageHeader
        title="Competitor Tracker"
        description="Track competitor social accounts, engagement, and posting strategy."
      />
      <main className="flex-1 px-8 py-6">
        <CompetitorDashboard />
      </main>
    </>
  );
}
