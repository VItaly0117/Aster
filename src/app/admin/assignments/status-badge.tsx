import { SUBMISSION_STATUS_LABELS, type SubmissionStatus } from "@/lib/assignment-review";

export function SubmissionStatusBadge({ status }: { status: SubmissionStatus }) {
  return (
    <span
      className={`rounded px-1.5 py-0.5 text-xs font-medium ${
        status === "REVIEWED" ? "bg-green-50 text-green-800" : "bg-amber-50 text-amber-900"
      }`}
    >
      {SUBMISSION_STATUS_LABELS[status]}
    </span>
  );
}
