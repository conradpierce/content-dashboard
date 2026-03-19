import { Inbox } from "lucide-react";
import type { PostStatus } from "@/lib/instagram-data";

const subtitles: Record<PostStatus, string> = {
  Scheduled: "No posts scheduled yet. Add a post and set it to Scheduled.",
  Draft: "No drafts in progress. Start writing your next caption!",
  Published: "Nothing published yet. Your published posts will show here.",
  Backlog: "Your backlog is empty. Save post ideas for later here.",
};

export function EmptyState({ status }: { status: PostStatus }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <Inbox className="h-10 w-10 text-muted-foreground/50" />

      <div className="space-y-1">
        <p className="text-sm font-medium text-muted-foreground">
          No posts yet
        </p>
        <p className="text-xs text-muted-foreground">
          {subtitles[status]}
        </p>
      </div>
    </div>
  );
}
