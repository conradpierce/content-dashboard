"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PostStatusColumns } from "./post-status-columns";
import { AddPostDialog } from "./add-post-dialog";
import {
  SEED_POSTS,
  type InstagramPost,
  type PostType,
  type PostStatus,
} from "@/lib/instagram-data";

export function InstagramDashboard() {
  const [posts, setPosts] = useState<InstagramPost[]>(SEED_POSTS);
  const [dialogOpen, setDialogOpen] = useState(false);

  function addPost(data: {
    caption: string;
    postType: PostType;
    status: PostStatus;
    scheduledDate: string | null;
  }) {
    const newPost: InstagramPost = {
      id: crypto.randomUUID(),
      caption: data.caption,
      postType: data.postType,
      status: data.status,
      scheduledDate: data.scheduledDate,
      createdAt: new Date().toISOString(),
    };
    setPosts((prev) => [newPost, ...prev]);
  }

  function deletePost(id: string) {
    setPosts((prev) => prev.filter((p) => p.id !== id));
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {posts.length} {posts.length === 1 ? "post" : "posts"} total
        </p>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Post
        </Button>
      </div>

      <PostStatusColumns posts={posts} onDelete={deletePost} />

      <AddPostDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSubmit={addPost}
      />
    </div>
  );
}
