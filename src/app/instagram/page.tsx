import { PageHeader } from "@/components/page-header";
import { InstagramDashboard } from "@/components/instagram/instagram-dashboard";

export default function InstagramPage() {
  return (
    <>
      <PageHeader
        title="Instagram Manager"
        description="Manage your Instagram content pipeline — from ideas to published posts."
      />
      <main className="flex-1 px-8 py-6">
        <InstagramDashboard />
      </main>
    </>
  );
}
