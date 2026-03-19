import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { PostCard } from "./post-card";
import { EmptyState } from "./empty-state";
import { POST_STATUSES, type InstagramPost, type PostStatus } from "@/lib/instagram-data";

export function PostStatusColumns({
  posts,
  onDelete,
}: {
  posts: InstagramPost[];
  onDelete: (id: string) => void;
}) {
  function getPostsByStatus(status: PostStatus) {
    return posts.filter((p) => p.status === status);
  }

  return (
    <Tabs defaultValue="Scheduled">
      <TabsList className="w-full">
        {POST_STATUSES.map((status) => {
          const count = getPostsByStatus(status).length;
          return (
            <TabsTrigger key={status} value={status}>
              {status}
              {count > 0 && (
                <Badge
                  variant="secondary"
                  className="ml-1.5 h-5 min-w-5 px-1.5 text-[10px]"
                >
                  {count}
                </Badge>
              )}
            </TabsTrigger>
          );
        })}
      </TabsList>

      {POST_STATUSES.map((status) => {
        const filtered = getPostsByStatus(status);
        return (
          <TabsContent key={status} value={status}>
            {filtered.length === 0 ? (
              <EmptyState status={status} />
            ) : (
              <div className="grid gap-4 pt-4 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((post) => (
                  <PostCard key={post.id} post={post} onDelete={onDelete} />
                ))}
              </div>
            )}
          </TabsContent>
        );
      })}
    </Tabs>
  );
}
