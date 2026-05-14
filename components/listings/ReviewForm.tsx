"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import Textarea from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/Toast";
import { Star } from "lucide-react";

interface ReviewFormProps {
  listingId: string;
  userId?: string;
}

export default function ReviewForm({ listingId, userId }: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { showToast } = useToast();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating === 0) {
      showToast("Please select a rating", "error");
      return;
    }
    if (body.trim().length < 10) {
      showToast("Review must be at least 10 characters", "error");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/listings/${listingId}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, body }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || "Failed to submit review");
      }
      setSubmitted(true);
      showToast("Review submitted!", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Something went wrong",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="mt-4 p-4 bg-[#DCFCE7] rounded-xl text-sm text-[#16A34A]">
        Thanks for your review!
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 border-t border-[#E5E7EB] pt-6">
      <h3 className="font-semibold text-[#1A1A1A] mb-4">Write a review</h3>
      <div className="flex items-center gap-1 mb-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setRating(i + 1)}
            onMouseEnter={() => setHover(i + 1)}
            onMouseLeave={() => setHover(0)}
          >
            <Star
              size={20}
              className={
                i < (hover || rating)
                  ? "fill-amber-400 text-amber-400"
                  : "fill-gray-200 text-gray-200"
              }
            />
          </button>
        ))}
      </div>
      <Textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Share your experience with this app..."
        className="mb-3"
      />
      <Button type="submit" size="sm" disabled={submitting}>
        {submitting ? "Submitting..." : "Submit review"}
      </Button>
    </form>
  );
}
