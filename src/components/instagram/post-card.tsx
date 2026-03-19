import { CalendarDays, Trash2, Film, Images, CircleDot, Image } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardAction,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { InstagramPost, PostStatus, PostType } from "@/lib/instagram-data";
import { formatDate } from "@/lib/instagram-data";

const statusVariant: Record<PostStatus, "default" | "secondary" | "outline" | "ghost"> = {
  Scheduled: "default",
  Draft: "secondary",
  Published: "outline",
  Backlog: "ghost",
};

const postTypeIcon: Record<PostType, React.ReactNode> = {
  Reel: <Film className="h-3 w-3" />,
  Carousel: <Images className="h-3 w-3" />,
  Story: <CircleDot className="h-3 w-3" />,
  "Single Image": <Image className="h-3 w-3" />,
};

export function PostCard({
  post,
  onDelete,
}: {
  post: InstagramPost;
  onDelete: (id: string) => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="line-clamp-2 text-sm font-normal leading-snug">
          {post.caption}
        </CardTitle>
        <CardAction>
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => onDelete(post.id)}
            className="text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="gap-1 text-xs">
            {postTypeIcon[post.postType]}
            {post.postType}
          </Badge>
          <Badge variant={statusVariant[post.status]} className="text-xs">
            {post.status}
          </Badge>
          {post.scheduledDate && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <CalendarDays className="h-3 w-3" />
              {formatDate(post.scheduledDate)}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
