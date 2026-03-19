"use client";

import { useState, useEffect } from "react";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  PLATFORMS,
  PLATFORM_LABELS,
  type Platform,
} from "@/lib/analytics-data";
import type { Competitor } from "@/lib/competitor-data";

interface CompetitorFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: Omit<Competitor, "id" | "addedAt" | "updatedAt">) => void;
  initial?: Competitor | null;
}

const COMPETITOR_PLATFORMS: Platform[] = ["instagram", "facebook", "twitter"];

export function CompetitorForm({
  open,
  onOpenChange,
  onSubmit,
  initial,
}: CompetitorFormProps) {
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [platform, setPlatform] = useState<Platform>("instagram");
  const [followers, setFollowers] = useState("");
  const [avgEngagement, setAvgEngagement] = useState("");
  const [postsPerWeek, setPostsPerWeek] = useState("");
  const [notes, setNotes] = useState("");

  // Populate form when editing
  useEffect(() => {
    if (initial) {
      setName(initial.name);
      setHandle(initial.handle);
      setPlatform(initial.platform);
      setFollowers(String(initial.followers));
      setAvgEngagement(String(initial.avgEngagement));
      setPostsPerWeek(String(initial.postsPerWeek));
      setNotes(initial.notes);
    } else {
      resetForm();
    }
  }, [initial, open]);

  function resetForm() {
    setName("");
    setHandle("");
    setPlatform("instagram");
    setFollowers("");
    setAvgEngagement("");
    setPostsPerWeek("");
    setNotes("");
  }

  function handleSubmit() {
    if (!name.trim() || !handle.trim()) return;
    onSubmit({
      name: name.trim(),
      handle: handle.trim().startsWith("@") ? handle.trim() : `@${handle.trim()}`,
      platform,
      followers: Number(followers) || 0,
      avgEngagement: Number(avgEngagement) || 0,
      postsPerWeek: Number(postsPerWeek) || 0,
      notes: notes.trim(),
    });
    resetForm();
    onOpenChange(false);
  }

  const isEditing = !!initial;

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
          <DialogTitle>{isEditing ? "Edit Competitor" : "Add Competitor"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update competitor details and metrics."
              : "Track a new competitor's social media performance."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          {/* Row 1: Name + Handle */}
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="comp-name">Name</Label>
              <Input
                id="comp-name"
                placeholder="Company name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="comp-handle">Handle</Label>
              <Input
                id="comp-handle"
                placeholder="@handle"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
              />
            </div>
          </div>

          {/* Row 2: Platform */}
          <div className="grid gap-1.5">
            <Label>Platform</Label>
            <Select value={platform} onValueChange={(v) => setPlatform(v as Platform)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {COMPETITOR_PLATFORMS.map((p) => (
                  <SelectItem key={p} value={p}>
                    {PLATFORM_LABELS[p]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Row 3: Metrics */}
          <div className="grid grid-cols-3 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="comp-followers">Followers</Label>
              <Input
                id="comp-followers"
                type="number"
                placeholder="0"
                value={followers}
                onChange={(e) => setFollowers(e.target.value)}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="comp-engagement">Eng. Rate %</Label>
              <Input
                id="comp-engagement"
                type="number"
                step="0.1"
                placeholder="0.0"
                value={avgEngagement}
                onChange={(e) => setAvgEngagement(e.target.value)}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="comp-frequency">Posts/Week</Label>
              <Input
                id="comp-frequency"
                type="number"
                placeholder="0"
                value={postsPerWeek}
                onChange={(e) => setPostsPerWeek(e.target.value)}
              />
            </div>
          </div>

          {/* Row 4: Notes */}
          <div className="grid gap-1.5">
            <Label htmlFor="comp-notes">Notes</Label>
            <Textarea
              id="comp-notes"
              placeholder="Strategy notes, observations..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
            />
          </div>
        </div>

        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button onClick={handleSubmit} disabled={!name.trim() || !handle.trim()}>
            {isEditing ? "Save Changes" : "Add Competitor"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
