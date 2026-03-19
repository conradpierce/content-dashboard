import { PageHeader } from "@/components/page-header";
import { IdeasDashboard } from "@/components/ideas/ideas-dashboard";

export default function IdeasPage() {
  return (
    <>
      <PageHeader
        title="Ideas"
        description="Your content swipe file — capture, tag, and organize creative inspiration."
      />
      <main className="flex-1 px-8 py-6">
        <IdeasDashboard />
      </main>
    </>
  );
}
