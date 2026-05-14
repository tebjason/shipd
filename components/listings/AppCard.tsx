import Link from "next/link";
import { Star } from "lucide-react";
import Badge from "@/components/ui/Badge";
import { formatPrice, truncate } from "@/lib/utils";
import type { Listing, ListingCategory } from "@/lib/types";

const CATEGORY_COLORS: Record<ListingCategory, string> = {
  Productivity: "bg-blue-100 text-blue-600",
  Finance: "bg-emerald-100 text-emerald-600",
  Marketing: "bg-purple-100 text-purple-600",
  "HR & Admin": "bg-amber-100 text-amber-600",
  "Developer Tools": "bg-slate-100 text-slate-600",
  Other: "bg-gray-100 text-gray-600",
};

const CATEGORY_EMOJI: Record<ListingCategory, string> = {
  Productivity: "⚡",
  Finance: "💰",
  Marketing: "📣",
  "HR & Admin": "👥",
  "Developer Tools": "🛠",
  Other: "✨",
};

interface AppCardProps {
  listing: Listing;
}

export default function AppCard({ listing }: AppCardProps) {
  const colorClass =
    CATEGORY_COLORS[listing.category as ListingCategory] ||
    CATEGORY_COLORS["Other"];
  const emoji =
    CATEGORY_EMOJI[listing.category as ListingCategory] ||
    CATEGORY_EMOJI["Other"];

  return (
    <Link href={`/listing/${listing.id}`} className="block group">
      <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-4 transition-all duration-150 hover:border-[#D1D5DB] hover:-translate-y-0.5 h-full flex flex-col">
        {/* Icon */}
        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl mb-3 ${colorClass}`}
        >
          {emoji}
        </div>

        {/* Name + seller */}
        <h3 className="font-[family-name:var(--font-instrument-serif)] text-base text-[#1A1A1A] leading-snug mb-0.5">
          {listing.name}
        </h3>
        {listing.seller && (
          <p className="text-xs text-[#6B7280] mb-2">
            by {listing.seller.name}
          </p>
        )}

        {/* Description */}
        <p className="text-sm text-[#6B7280] leading-relaxed flex-1 mb-3">
          {truncate(listing.short_description, 90)}
        </p>

        {/* Footer row */}
        <div className="flex items-center justify-between mt-auto">
          <div className="flex items-center gap-1.5">
            <Badge variant="default">{listing.category}</Badge>
            {listing.verified && <Badge variant="verified">Verified</Badge>}
          </div>
          <div className="flex flex-col items-end gap-0.5">
            <span className="text-sm font-semibold text-[#1A1A1A]">
              {formatPrice(listing.price)}
            </span>
            {listing.review_count > 0 && (
              <div className="flex items-center gap-0.5 text-xs text-[#6B7280]">
                <Star size={10} className="fill-amber-400 text-amber-400" />
                <span>{listing.rating_average.toFixed(1)}</span>
                <span>({listing.review_count})</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
