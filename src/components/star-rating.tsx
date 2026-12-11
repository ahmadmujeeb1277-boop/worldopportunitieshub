"use client";

import { useState } from "react";
import { Star } from "@phosphor-icons/react";

// One component for both jobs: a 5-star picker in the review form (pass
// `onChange`), and a read-only display elsewhere (ratings can be fractional,
// e.g. 4.3 average — each star's fill width is clipped to show that).
export function StarRating({
  value,
  onChange,
  size = 20,
}: {
  value: number;
  onChange?: (value: number) => void;
  size?: number;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const readOnly = !onChange;
  const display = hovered ?? value;

  if (readOnly) {
    return (
      <div className="flex items-center gap-0.5" role="img" aria-label={`${value.toFixed(1)} out of 5 stars`}>
        {Array.from({ length: 5 }).map((_, i) => {
          const fill = Math.round(Math.min(1, Math.max(0, value - i)) * 100);
          return (
            <span key={i} className="relative inline-block shrink-0" style={{ width: size, height: size }}>
              <Star size={size} weight="fill" className="absolute inset-0 text-muted-foreground/25" aria-hidden="true" />
              <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill}%` }}>
                <Star size={size} weight="fill" className="text-yellow-400" aria-hidden="true" />
              </span>
            </span>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1" role="radiogroup" aria-label="Your rating">
      {Array.from({ length: 5 }).map((_, i) => {
        const starValue = i + 1;
        const filled = starValue <= display;
        return (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={value === starValue}
            aria-label={`${starValue} star${starValue > 1 ? "s" : ""}`}
            onMouseEnter={() => setHovered(starValue)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => onChange(starValue)}
            className="cursor-pointer p-0.5"
          >
            <Star
              size={size}
              weight={filled ? "fill" : "regular"}
              className={filled ? "text-yellow-400" : "text-muted-foreground/40"}
              aria-hidden="true"
            />
          </button>
        );
      })}
    </div>
  );
}
