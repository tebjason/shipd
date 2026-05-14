import { redirect } from "next/navigation";
import Link from "next/link";
import { createServerClient } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils";
import type { Listing, ListingStatus, Purchase } from "@/lib/types";
import { Plus, ExternalLink } from "lucide-react";
import StripeConnectButton from "@/components/dashboard/StripeConnectButton";

async function getDashboardData(userId: string) {
  const supabase = await createServerClient();

  const [listingsRes, purchasesRes] = await Promise.all([
    supabase
      .from("listings")
      .select("*")
      .eq("seller_id", userId)
      .order("created_at", { ascending: false }),
    supabase
      .from("purchases")
      .select("amount_paid, listing_id")
      .in(
        "listing_id",
        (
          await supabase
            .from("listings")
            .select("id")
            .eq("seller_id", userId)
        ).data?.map((l) => l.id) || []
      ),
  ]);

  const listings = (listingsRes.data as Listing[]) || [];
  const purchases = purchasesRes.data || [];

  const totalRevenue = purchases.reduce(
    (sum, p) => sum + (p.amount_paid || 0),
    0
  );
  const sellerEarnings = Math.floor(totalRevenue * 0.7);
  const totalSales = purchases.length;
  const avgRating =
    listings.length > 0
      ? listings.reduce((sum, l) => sum + (l.rating_average || 0), 0) /
        listings.length
      : 0;

  return { listings, totalRevenue, sellerEarnings, totalSales, avgRating };
}

const STATUS_BADGE: Record<
  ListingStatus,
  { variant: "success" | "warning" | "danger" | "default"; label: string }
> = {
  live: { variant: "success", label: "Live" },
  pending: { variant: "warning", label: "In Review" },
  needs_changes: { variant: "warning", label: "Needs Changes" },
  rejected: { variant: "danger", label: "Rejected" },
};

export default async function DashboardPage() {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/signin");

  const { data: profile } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .single();

  if (
    !profile ||
    (profile.role !== "seller" &&
      profile.role !== "admin" &&
      profile.role !== "both")
  ) {
    redirect("/browse");
  }

  const { listings, sellerEarnings, totalSales, avgRating } =
    await getDashboardData(user.id);

  const nextFriday = new Date();
  nextFriday.setDate(
    nextFriday.getDate() + ((5 - nextFriday.getDay() + 7) % 7 || 7)
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-[family-name:var(--font-instrument-serif)] text-3xl text-[#1A1A1A]">
            Dashboard
          </h1>
          <p className="text-sm text-[#6B7280] mt-0.5">
            Welcome back, {profile.name}
          </p>
        </div>
        <Link href="/submit">
          <Button>
            <Plus size={14} className="mr-1.5" />
            Submit new app
          </Button>
        </Link>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#6B7280] uppercase tracking-wider mb-1">
            Total earnings
          </p>
          <p className="font-[family-name:var(--font-instrument-serif)] text-2xl text-[#1A1A1A]">
            {formatPrice(sellerEarnings)}
          </p>
          <p className="text-xs text-[#6B7280] mt-0.5">After 30% commission</p>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#6B7280] uppercase tracking-wider mb-1">
            Total sales
          </p>
          <p className="font-[family-name:var(--font-instrument-serif)] text-2xl text-[#1A1A1A]">
            {totalSales}
          </p>
          <p className="text-xs text-[#6B7280] mt-0.5">Across all listings</p>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#6B7280] uppercase tracking-wider mb-1">
            Average rating
          </p>
          <p className="font-[family-name:var(--font-instrument-serif)] text-2xl text-[#1A1A1A]">
            {avgRating > 0 ? avgRating.toFixed(1) : "—"}
          </p>
          <p className="text-xs text-[#6B7280] mt-0.5">
            {listings.filter((l) => l.review_count > 0).length} rated listings
          </p>
        </div>
      </div>

      {/* Payout section */}
      <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 mb-8">
        <h2 className="font-semibold text-[#1A1A1A] mb-3">Payouts</h2>
        {profile.stripe_account_id ? (
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#6B7280]">
              Next payout: <strong className="text-[#1A1A1A]">{formatPrice(sellerEarnings)}</strong>{" "}
              on{" "}
              {nextFriday.toLocaleDateString("en-GB", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </p>
            <Link
              href="/dashboard/payout"
              className="text-sm text-[#1A1A1A] underline underline-offset-2 hover:no-underline"
            >
              Payout settings
            </Link>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#6B7280]">
              Connect Stripe to receive payouts
            </p>
            <StripeConnectButton />
          </div>
        )}
      </div>

      {/* Listings */}
      <div>
        <h2 className="font-semibold text-[#1A1A1A] mb-4">Your listings</h2>
        {listings.length === 0 ? (
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-10 text-center">
            <p className="text-[#6B7280] text-sm mb-4">
              {"You haven't submitted any apps yet"}
            </p>
            <Link href="/submit">
              <Button size="sm">Submit your first app</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {listings.map((listing) => {
              const statusInfo =
                STATUS_BADGE[listing.status] || STATUS_BADGE["pending"];
              return (
                <div
                  key={listing.id}
                  className="bg-white border border-[#E5E7EB] rounded-2xl p-4 flex items-center gap-4"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="font-medium text-sm text-[#1A1A1A] truncate">
                        {listing.name}
                      </p>
                      <Badge variant={statusInfo.variant}>
                        {statusInfo.label}
                      </Badge>
                    </div>
                    <p className="text-xs text-[#6B7280]">
                      {listing.sales_count} sales ·{" "}
                      {listing.review_count > 0
                        ? `${listing.rating_average.toFixed(1)} ★`
                        : "No reviews"}{" "}
                      · {formatPrice(listing.price)}
                    </p>
                  </div>
                  {listing.status === "live" && (
                    <a
                      href={`/listing/${listing.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-shrink-0 text-[#6B7280] hover:text-[#1A1A1A] transition-colors"
                    >
                      <ExternalLink size={14} />
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
