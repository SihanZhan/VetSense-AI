import type { Urgency } from "@/lib/api";

const LABELS: Record<Urgency, string> = {
  HIGH: "High urgency",
  MEDIUM: "Medium urgency",
  LOW: "Low urgency",
};

export default function UrgencyBadge({ urgency }: { urgency: Urgency }) {
  return (
    <span className={`badge badge-${urgency.toLowerCase()}`}>
      <span className="badge-dot" aria-hidden="true" />
      {LABELS[urgency]}
    </span>
  );
}
