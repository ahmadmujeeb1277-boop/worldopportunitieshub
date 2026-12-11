"use client";

import { useState } from "react";
import { CheckCircle, WarningCircle } from "@phosphor-icons/react";
import { StarRating } from "@/components/star-rating";

type State = { status: "idle" | "success" | "error"; message?: string };

export function ReviewForm({ opportunityId }: { opportunityId: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [pending, setPending] = useState(false);
  const [state, setState] = useState<State>({ status: "idle" });

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (rating === 0) {
      setState({ status: "error", message: "Pick a star rating." });
      return;
    }
    setPending(true);
    setState({ status: "idle" });

    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          opportunityId,
          reviewerName: name,
          reviewerEmail: email,
          rating,
          comment,
          website: form.get("website"),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };

      if (!res.ok || !data.ok) {
        setState({ status: "error", message: data.error ?? "Something went wrong. Please try again." });
        return;
      }
      setState({ status: "success", message: "Your review will appear once our team approves it." });
      setName("");
      setEmail("");
      setRating(0);
      setComment("");
    } catch {
      setState({ status: "error", message: "Something went wrong. Please try again." });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {/* Honeypot: hidden from real visitors (and screen readers), bots fill it in anyway */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute left-[-9999px] h-0 w-0 overflow-hidden"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="review-name" className="mb-1 block text-sm font-medium text-card-foreground">
            Name
          </label>
          <input
            id="review-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary"
            placeholder="Your name"
          />
        </div>
        <div>
          <label htmlFor="review-email" className="mb-1 block text-sm font-medium text-card-foreground">
            Email
          </label>
          <input
            id="review-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary"
            placeholder="you@example.com"
          />
          <p className="mt-1 text-xs text-muted-foreground">Never shown publicly.</p>
        </div>
      </div>

      <div>
        <span className="mb-1 block text-sm font-medium text-card-foreground">Your rating</span>
        <StarRating value={rating} onChange={setRating} size={26} />
      </div>

      <div>
        <label htmlFor="review-comment" className="mb-1 block text-sm font-medium text-card-foreground">
          Your review
        </label>
        <textarea
          id="review-comment"
          required
          minLength={10}
          rows={4}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary"
          placeholder="What was your experience applying to this?"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="cursor-pointer rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-[var(--color-on-primary)] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Submitting…" : "Submit review"}
      </button>

      <p
        role="status"
        aria-live="polite"
        className={`flex items-center gap-1.5 text-sm ${
          state.status === "error" ? "text-destructive" : "text-primary"
        }`}
      >
        {state.status === "success" && <CheckCircle size={16} weight="fill" aria-hidden="true" />}
        {state.status === "error" && <WarningCircle size={16} weight="fill" aria-hidden="true" />}
        {state.message}
      </p>
    </form>
  );
}
