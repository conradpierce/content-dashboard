import { PageHeader } from "@/components/page-header";
import { NewsDashboard } from "@/components/news/news-dashboard";

export default function NewsPage() {
  return (
    <>
      <PageHeader
        title="News Consolidator"
        description="Aggregated industry news from trading, entertainment, and business sources."
      />
      <main className="flex-1 px-8 py-6">
        <NewsDashboard />
      </main>
    </>
  );
}
