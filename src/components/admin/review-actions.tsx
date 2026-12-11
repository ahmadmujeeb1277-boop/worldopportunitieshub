"use client";

import { useTransition } from "react";
import { Check, X } from "@phosphor-icons/react";

export function ReviewActions({
  onApprove,
  onReject,
}: {
  onApprove: () => Promise<void>;
  onReject: () => Promise<void>;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => onApprove())}
        className="flex cursor-pointer items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-[var(--color-on-primary)] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Check size={14} weight="bold" aria-hidden="true" />
        Approve
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (window.confirm("Reject this review? It stays hidden, but isn't deleted.")) {
            startTransition(() => onReject());
          }
        }}
        className="flex cursor-pointer items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <X size={14} weight="bold" aria-hidden="true" />
        Reject
      </button>
    </div>
  );
}
