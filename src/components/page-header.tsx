import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";

export function PageHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <header className="flex flex-col gap-1 px-8 pt-8 pb-2">
      <div className="flex items-center gap-2 mb-2">
        <SidebarTrigger />
        <Separator orientation="vertical" className="mx-1 h-4" />
      </div>
      <h1 className="text-[28px] font-bold tracking-tight text-foreground">{title}</h1>
      <p className="text-sm text-muted-foreground">{description}</p>
    </header>
  );
}
