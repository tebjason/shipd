"use client";

export default function ListingError({ reset }: { reset: () => void }) {
  return (
    <div className="max-w-7xl mx-auto px-4 py-16 text-center">
      <p className="text-[#6B7280] text-sm mb-4">
        Something went wrong loading this listing.
      </p>
      <button
        onClick={reset}
        className="text-sm text-[#1A1A1A] underline underline-offset-2"
      >
        Try again
      </button>
    </div>
  );
}
