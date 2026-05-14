import Link from "next/link";
import Button from "@/components/ui/Button";
import AppCard from "@/components/listings/AppCard";
import { createServerClient } from "@/lib/supabase-server";
import type { Listing, ListingCategory } from "@/lib/types";

export const dynamic = "force-dynamic";

const CATEGORIES: ListingCategory[] = [
  "Productivity",
  "Finance",
  "Marketing",
  "HR & Admin",
  "Developer Tools",
  "Other",
];

async function getTrendingListings(): Promise<Listing[]> {
  try {
    const supabase = await createServerClient();
    const { data } = await supabase
      .from("listings")
      .select("*, seller:users(*)")
      .eq("status", "live")
      .order("sales_count", { ascending: false })
      .limit(4);
    return (data as Listing[]) || [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const trending = await getTrendingListings();

  return (
    <div>
      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12 md:pt-24 md:pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-[#1A1A1A] text-white text-xs font-medium px-3 py-1.5 rounded-full mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-[#2ECC71]" />
          Now in early access
        </div>

        <h1 className="font-[family-name:var(--font-instrument-serif)] text-4xl sm:text-5xl md:text-[52px] leading-tight text-[#1A1A1A] mb-4 max-w-3xl mx-auto">
          Buy verified apps built with AI
        </h1>

        <p className="text-[#6B7280] text-base sm:text-lg max-w-xl mx-auto mb-8 leading-relaxed">
          The only marketplace where every app is tested by a real person before
          it goes live. Try before you buy. Own it forever.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-10">
          <Link href="/browse">
            <Button size="lg">Browse apps</Button>
          </Link>
          <Link href="/submit">
            <Button size="lg" variant="secondary">
              Start selling
            </Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="flex flex-wrap justify-center gap-3">
          {["340+ verified apps", "1,200+ buyers", "£48k paid to creators"].map(
            (stat) => (
              <div
                key={stat}
                className="bg-white border border-[#E5E7EB] rounded-full px-4 py-2 text-sm text-[#6B7280]"
              >
                {stat}
              </div>
            )
          )}
        </div>
      </section>

      {/* Trending section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-xs font-medium text-[#6B7280] uppercase tracking-wider mb-1">
              Trending
            </p>
            <h2 className="font-[family-name:var(--font-instrument-serif)] text-2xl text-[#1A1A1A]">
              Trending this week
            </h2>
          </div>
          <Link
            href="/browse"
            className="text-sm text-[#6B7280] hover:text-[#1A1A1A] transition-colors"
          >
            See all &rarr;
          </Link>
        </div>

        {trending.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {trending.map((listing) => (
              <AppCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="bg-white border border-[#E5E7EB] rounded-[14px] p-4 h-44 flex items-center justify-center text-[#6B7280] text-sm"
              >
                Coming soon
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <p className="text-xs font-medium text-[#6B7280] uppercase tracking-wider mb-4">
          Browse by category
        </p>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat}
              href={`/browse?category=${encodeURIComponent(cat)}`}
              className="flex-shrink-0 bg-white border border-[#E5E7EB] rounded-full px-4 py-2 text-sm text-[#1A1A1A] hover:border-[#1A1A1A] transition-colors whitespace-nowrap"
            >
              {cat}
            </Link>
          ))}
        </div>
      </section>

      {/* Trust section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: "✓",
              title: "Human verified",
              description:
                "Every app is tested by a real person on our team before it goes live. No broken apps, ever.",
            },
            {
              icon: "⬡",
              title: "Try before you buy",
              description:
                "Every listing includes a live demo so you can test the app before spending a penny.",
            },
            {
              icon: "◎",
              title: "30-day guarantee",
              description:
                "Not happy? Get a full refund within 30 days, no questions asked.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-white border border-[#E5E7EB] rounded-[14px] p-6"
            >
              <div className="text-2xl mb-3">{item.icon}</div>
              <h3 className="font-semibold text-[#1A1A1A] mb-2">
                {item.title}
              </h3>
              <p className="text-sm text-[#6B7280] leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
