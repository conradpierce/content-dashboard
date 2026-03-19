export type PostType = "Reel" | "Carousel" | "Story" | "Single Image";

export type PostStatus = "Scheduled" | "Draft" | "Published" | "Backlog";

export interface InstagramPost {
  id: string;
  caption: string;
  postType: PostType;
  status: PostStatus;
  scheduledDate: string | null;
  createdAt: string;
}

export const POST_TYPES: PostType[] = [
  "Reel",
  "Carousel",
  "Story",
  "Single Image",
];

export const POST_STATUSES: PostStatus[] = [
  "Scheduled",
  "Draft",
  "Published",
  "Backlog",
];

export const SEED_POSTS: InstagramPost[] = [
  {
    id: "1",
    caption:
      "Behind the scenes of our latest product shoot. Swipe to see the full setup and final results!",
    postType: "Carousel",
    status: "Scheduled",
    scheduledDate: "2026-03-20T10:00",
    createdAt: "2026-03-15T09:00:00Z",
  },
  {
    id: "2",
    caption:
      "Quick tutorial: 3 ways to style our bestseller this spring. Which look is your favorite?",
    postType: "Reel",
    status: "Scheduled",
    scheduledDate: "2026-03-22T14:30",
    createdAt: "2026-03-14T11:30:00Z",
  },
  {
    id: "3",
    caption:
      "New collection dropping soon. Stay tuned for something special...",
    postType: "Story",
    status: "Draft",
    scheduledDate: null,
    createdAt: "2026-03-16T08:00:00Z",
  },
  {
    id: "4",
    caption:
      "Customer spotlight: See how @janedoe styled her favorites from our winter line. We love this look!",
    postType: "Single Image",
    status: "Draft",
    scheduledDate: null,
    createdAt: "2026-03-13T15:45:00Z",
  },
  {
    id: "5",
    caption:
      "Happy Monday! Starting the week with fresh energy and fresh fits. Double tap if you agree.",
    postType: "Single Image",
    status: "Published",
    scheduledDate: "2026-03-10T09:00",
    createdAt: "2026-03-08T10:00:00Z",
  },
  {
    id: "6",
    caption:
      "Our founder shares the story behind the brand. Watch the full interview on our channel.",
    postType: "Reel",
    status: "Published",
    scheduledDate: "2026-03-05T12:00",
    createdAt: "2026-03-03T14:00:00Z",
  },
  {
    id: "7",
    caption:
      "Idea: Day in the life content featuring the team. Show the creative process from sketch to final product.",
    postType: "Reel",
    status: "Backlog",
    scheduledDate: null,
    createdAt: "2026-03-01T09:00:00Z",
  },
  {
    id: "8",
    caption:
      "Collaboration post concept with a local coffee shop. Cross-promote to each other's audiences.",
    postType: "Carousel",
    status: "Backlog",
    scheduledDate: null,
    createdAt: "2026-02-28T16:00:00Z",
  },
];

export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(dateString));
}
