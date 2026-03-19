import { PageHeader } from "@/components/page-header";
import { CalendarDashboard } from "@/components/calendar/calendar-dashboard";

export default function CalendarPage() {
  return (
    <>
      <PageHeader
        title="Content Calendar"
        description="View your scheduled and published content across all platforms."
      />
      <main className="flex-1 px-8 py-6">
        <CalendarDashboard />
      </main>
    </>
  );
}
