import { notFound } from "next/navigation";
import Link from "next/link";
import { Star, ExternalLink } from "lucide-react";
import { createServerClient } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";
import Badge from "@/components/ui/Badge";
import BuyButton from "@/components/listings/BuyButton";
import WishlistButton from "@/components/listings/WishlistButton";
import ReviewForm from "@/components/listings/ReviewForm";
import { formatPrice } from "@/lib/utils";
import type { Listing, Review } from "@/lib/types";

const CATEGORY_EMOJI: Record<string, string> = {
  Productivity: "⚡",
  Finance: "💰",
  Marketing: "📣",
  "HR & Admin": "👥",
  "Developer Tools": "🛠",
  Other: "✨",
};

const CATEGORY_COLORS: Record<string, string> = {
  Productivity: "bg-blue-100 text-blue-600",
  Finance: "bg-emerald-100 text-emerald-600",
  Marketing: "bg-purple-100 text-purple-600",
  "HR & Admin": "bg-amber-100 text-amber-600",
  "Developer Tools": "bg-slate-100 text-slate-600",
  Other: "bg-gray-100 text-gray-600",
};

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getListing(id: string) {
  const supabase = await createServerClient();
  const { data } = await supabase
    .from("listings")
    .select("*, seller:users(*)")
    .eq("id", id)
    .eq("status", "live")
    .single();
  return data as Listing | null;
}

async function getReviews(listingId: string) {
  const supabase = await createServerClient();
  const { data } = await supabase
    .from("reviews")
    .select("*, buyer:users(*)")
    .eq("listing_id", listingId)
    .order("created_at", { ascending: false });
  return (data as Review[]) || [];
}

async function getCurrentUser() {
  const supabase = await createServerClient();
  const { data } = await supabase.auth.getUser();
  return data.user;
}

async function hasPurchased(userId: string, listingId: string) {
  const supabase = await createServerClient();
  const { data } = await supabase
    .from("purchases")
    .select("id")
    .eq("buyer_id", userId)
    .eq("listing_id", listingId)
    .single();
  return !!data;
}

export default async function ListingPage({ params }: PageProps) {
  const { id } = await params;
  const [listing, reviews, user] = await Promise.all([
    getListing(id),
    getReviews(id),
    getCurrentUser(),
  ]);

  if (!listing) notFound();

  const purchased = user ? await hasPurchased(user.id, listing.id) : false;
  const emoji = CATEGORY_EMOJI[listing.category] || "✨";
  const colorClass = CATEGORY_COLORS[listing.category] || CATEGORY_COLORS["Other"];

  const sellerInitials = listing.seller?.name
    ? listing.seller.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-[#6B7280] mb-6">
        <Link href="/browse" className="hover:text-[#1A1A1A] transition-colors">
          Browse
        </Link>
        <span>/</span>
        <Link
          href={`/browse?category=${encodeURIComponent(listing.category)}`}
          className="hover:text-[#1A1A1A] transition-colors"
        >
          {listing.category}
        </Link>
        <span>/</span>
        <span className="text-[#1A1A1A] truncate max-w-[200px]">
          {listing.name}
        </span>
      </nav>

      {/* App header */}
      <div className="flex items-start gap-4 mb-8">
        <div
          className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0 ${colorClass}`}
        >
          {emoji}
        </div>
        <div>
          <h1 className="font-[family-name:var(--font-instrument-serif)] text-3xl text-[#1A1A1A] mb-1">
            {listing.name}
          </h1>
          {listing.seller && (
            <p className="text-sm text-[#6B7280] mb-2">
              by {listing.seller.name}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="default">{listing.category}</Badge>
            <Badge variant="default">Built with {listing.ai_tool}</Badge>
            {listing.verified && (
              <Badge variant="verified">Verified</Badge>
            )}
            {listing.review_count > 0 && (
              <div className="flex items-center gap-1 text-sm text-[#6B7280]">
                <Star size={13} className="fill-amber-400 text-amber-400" />
                <span>{listing.rating_average.toFixed(1)}</span>
                <span>({listing.review_count} reviews)</span>
              </div>
            )}
            {listing.sales_count > 0 && (
              <span className="text-sm text-[#6B7280]">
                · {listing.sales_count} purchases
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left — main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Demo panel */}
          <div className="border border-[#E5E7EB] rounded-2xl overflow-hidden">
            <div className="bg-[#F8F7F4] px-4 py-2.5 border-b border-[#E5E7EB]">
              <p className="text-xs font-semibold text-[#6B7280] tracking-wider uppercase">
                Live demo — try before you buy
              </p>
            </div>
            {listing.demo_url ? (
              <iframe
                src={listing.demo_url}
                className="w-full h-[400px] border-none"
                title={`${listing.name} demo`}
              />
            ) : (
              <div className="h-[200px] flex flex-col items-center justify-center gap-3 bg-[#F8F7F4]">
                <p className="text-[#6B7280] text-sm">
                  No embedded demo available
                </p>
                <a
                  href={listing.app_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1A1A1A] border border-[#E5E7EB] bg-white rounded-lg px-3 py-1.5 hover:border-[#1A1A1A] transition-colors"
                >
                  <ExternalLink size={13} />
                  Launch demo
                </a>
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <h2 className="font-semibold text-[#1A1A1A] mb-3">About</h2>
            <p className="text-sm text-[#6B7280] leading-relaxed whitespace-pre-wrap">
              {listing.description}
            </p>
          </div>

          {/* Features */}
          {listing.features && (
            <div>
              <h2 className="font-semibold text-[#1A1A1A] mb-3">
                {"What's included"}
              </h2>
              <ul className="space-y-2">
                {listing.features
                  .split("\n")
                  .filter(Boolean)
                  .map((feat, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-[#6B7280]">
                      <span className="text-[#2ECC71] mt-0.5">✓</span>
                      {feat.replace(/^[-•]\s*/, "")}
                    </li>
                  ))}
              </ul>
            </div>
          )}

          {/* Reviews */}
          <div>
            <h2 className="font-semibold text-[#1A1A1A] mb-4">
              Reviews ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <p className="text-sm text-[#6B7280]">
                No reviews yet — be the first.
              </p>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div
                    key={review.id}
                    className="border border-[#E5E7EB] rounded-xl p-4"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-medium text-[#1A1A1A]">
                        {review.buyer?.name || "Anonymous"}
                      </span>
                      <div className="flex">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            size={12}
                            className={
                              i < review.rating
                                ? "fill-amber-400 text-amber-400"
                                : "fill-gray-200 text-gray-200"
                            }
                          />
                        ))}
                      </div>
                      <span className="text-xs text-[#6B7280]">
                        {new Date(review.created_at).toLocaleDateString(
                          "en-GB",
                          { month: "short", year: "numeric" }
                        )}
                      </span>
                    </div>
                    <p className="text-sm text-[#6B7280] leading-relaxed">
                      {review.body}
                    </p>
                  </div>
                ))}
              </div>
            )}
            {purchased && user && (
              <ReviewForm listingId={listing.id} userId={user.id} />
            )}
          </div>
        </div>

        {/* Right — sticky buy card */}
        <div className="lg:col-span-1">
          <div className="sticky top-20 space-y-4">
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6">
              <div className="mb-4">
                <div className="font-[family-name:var(--font-instrument-serif)] text-3xl text-[#1A1A1A]">
                  {formatPrice(listing.price)}
                </div>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  {listing.pricing_type === "monthly"
                    ? "per month"
                    : "One-time purchase · yours forever"}
                </p>
              </div>

              <div className="space-y-2 mb-4">
                <BuyButton listingId={listing.id} listingName={listing.name} />
                <WishlistButton listingId={listing.id} userId={user?.id} />
              </div>

              <ul className="space-y-1.5 text-sm text-[#6B7280]">
                {[
                  "30-day refund guarantee",
                  "Human verified",
                  "Instant access after purchase",
                  "Seller support included",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="text-[#2ECC71]">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Seller card */}
            {listing.seller && (
              <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-[#1A1A1A] text-white text-sm flex items-center justify-center font-medium">
                    {sellerInitials}
                  </div>
                  <div>
                    <p className="font-medium text-sm text-[#1A1A1A]">
                      {listing.seller.name}
                    </p>
                    <p className="text-xs text-[#6B7280]">Seller</p>
                  </div>
                </div>
                {listing.seller.bio && (
                  <p className="text-sm text-[#6B7280] mb-3 leading-relaxed">
                    {listing.seller.bio}
                  </p>
                )}
                <Link
                  href={`/browse?seller=${listing.seller_id}`}
                  className="text-sm text-[#1A1A1A] underline underline-offset-2 hover:no-underline"
                >
                  View all listings
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
