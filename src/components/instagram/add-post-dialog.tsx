"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  POST_TYPES,
  POST_STATUSES,
  type PostType,
  type PostStatus,
} from "@/lib/instagram-data";

interface AddPostDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: {
    caption: string;
    postType: PostType;
    status: PostStatus;
    scheduledDate: string | null;
  }) => void;
}

export function AddPostDialog({
  open,
  onOpenChange,
  onSubmit,
}: AddPostDialogProps) {
  const [caption, setCaption] = useState("");
  const [postType, setPostType] = useState<PostType>("Single Image");
  const [status, setStatus] = useState<PostStatus>("Draft");
  const [scheduledDate, setScheduledDate] = useState("");

  function handleSubmit() {
    if (!caption.trim()) return;
    onSubmit({
      caption: caption.trim(),
      postType,
      status,
      scheduledDate: status === "Scheduled" && scheduledDate ? scheduledDate : null,
    });
    resetForm();
    onOpenChange(false);
  }

  function resetForm() {
    setCaption("");
    setPostType("Single Image");
    setStatus("Draft");
    setScheduledDate("");
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) resetForm();
        onOpenChange(isOpen);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Post</DialogTitle>
          <DialogDescription>
            Create a new post idea for your Instagram feed.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="caption">Caption</Label>
            <Textarea
              id="caption"
              placeholder="Write your caption..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Post Type</Label>
              <Select
                value={postType}
                onValueChange={(val) => setPostType(val as PostType)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {POST_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label>Status</Label>
              <Select
                value={status}
                onValueChange={(val) => setStatus(val as PostStatus)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {POST_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {status === "Scheduled" && (
            <div className="grid gap-2">
              <Label htmlFor="scheduledDate">Scheduled Date</Label>
              <Input
                id="scheduledDate"
                type="datetime-local"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
              />
            </div>
          )}
        </div>

        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            Cancel
          </DialogClose>
          <Button onClick={handleSubmit} disabled={!caption.trim()}>
            Add Post
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
