export const WORKOUT_TYPES = {
  open_gym: "Open Gym",
  strength: "Strength",
  powerlifting: "Powerlifting",
  olympic_lifting: "Olympic Lifting",
  hypertrophy: "Hypertrophy",
  conditioning: "Conditioning",
  workshop: "Workshop",
  competition: "Competition",
  community_meetup: "Community Meetup",
  badminton: "Badminton",
};

export const DIFFICULTY_LEVELS = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
  all_levels: "All Levels",
};

export const EVENT_STATUSES = {
  draft: "Draft",
  upcoming: "Upcoming",
  live: "Live",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const EXPERIENCE_LEVELS = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

export const STATUS_COLORS = {
  confirmed: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  waitlisted: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  cancelled: "bg-neutral-500/20 text-neutral-400 border-neutral-500/30",
  upcoming: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  live: "bg-red-500/20 text-red-400 border-red-500/30",
  completed: "bg-neutral-500/20 text-neutral-400 border-neutral-500/30",
  draft: "bg-neutral-500/20 text-neutral-500 border-neutral-500/30",
};
