"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Instagram,
  BarChart3,
  CalendarDays,
  Users,
  Newspaper,
  Lightbulb,
  FileText,
  LayoutDashboard,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from "@/components/ui/sidebar";

const navItems = [
  { title: "Instagram Manager", href: "/instagram", icon: Instagram },
  { title: "Analytics", href: "/analytics", icon: BarChart3 },
  { title: "Content Calendar", href: "/calendar", icon: CalendarDays },
  { title: "Competitor Tracker", href: "/competitors", icon: Users },
  { title: "News Consolidator", href: "/news", icon: Newspaper },
  { title: "Ideas", href: "/ideas", icon: Lightbulb },
  { title: "Reports", href: "/reports", icon: FileText },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar>
      <SidebarHeader>
        <Link href="/" className="flex items-center gap-2.5 px-3 py-2">
          <LayoutDashboard className="h-5 w-5 text-foreground" />
          <span className="text-base font-semibold text-foreground tracking-tight">Content Dashboard</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-medium uppercase tracking-wider text-muted-foreground/60">Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    isActive={pathname === item.href}
                    render={<Link href={item.href} />}
                  >
                    <item.icon className="h-4 w-4" />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <p className="px-4 text-xs text-muted-foreground/50">
          Content Dashboard v0.1.0
        </p>
      </SidebarFooter>
    </Sidebar>
  );
}
