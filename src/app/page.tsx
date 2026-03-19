import Link from "next/link";
import {
  Instagram,
  BarChart3,
  CalendarDays,
  Users,
  Newspaper,
  Lightbulb,
  FileText,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";

const sections = [
  {
    title: "Instagram Manager",
    description: "Schedule posts, manage your feed, and track engagement.",
    href: "/instagram",
    icon: Instagram,
  },
  {
    title: "Analytics",
    description: "View performance metrics across all your content channels.",
    href: "/analytics",
    icon: BarChart3,
  },
  {
    title: "Content Calendar",
    description: "Plan and organize your upcoming content schedule.",
    href: "/calendar",
    icon: CalendarDays,
  },
  {
    title: "Competitor Tracker",
    description: "Monitor competitor activity and benchmark your performance.",
    href: "/competitors",
    icon: Users,
  },
  {
    title: "News Consolidator",
    description: "Aggregated industry news and trending topics.",
    href: "/news",
    icon: Newspaper,
  },
  {
    title: "Ideas",
    description: "Capture and organize creative inspiration.",
    href: "/ideas",
    icon: Lightbulb,
  },
  {
    title: "Reports",
    description: "Generate shareable performance summaries.",
    href: "/reports",
    icon: FileText,
  },
];

export default function HomePage() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Welcome to your Content Dashboard. Select a section to get started."
      />
      <main className="flex-1 px-8 py-6">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((section) => (
            <Link key={section.href} href={section.href}>
              <Card className="group cursor-pointer">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-muted">
                      <section.icon className="h-4.5 w-4.5 text-foreground" />
                    </div>
                    <CardTitle className="text-[15px]">{section.title}</CardTitle>
                  </div>
                  <CardDescription className="mt-1">{section.description}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </main>
    </>
  );
}
