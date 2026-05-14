"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import AppCard from "@/components/listings/AppCard";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { createBrowserClient } from "@/lib/supabase";
import type { Listing, ListingCategory } from "@/lib/types";

const CATEGORIES: ListingCategory[] = [
  "Productivity",
  "Finance",
  "Marketing",
  "HR & Admin",
  "Developer Tools",
  "Other",
];

const SORT_OPTIONS = [
  { value: "rating", label: "Best rated" },
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "purchases", label: "Most purchased" },
];

export default function BrowsePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [activeCategory, setActiveCategory] = useState(
    searchParams.get("category") || ""
  );
  const [sort, setSort] = useState(searchParams.get("sort") || "rating");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const supabase = createBrowserClient();

  const fetchListings = useCallback(
    async (q: string, cat: string, s: string) => {
      setLoading(true);
      let query = supabase
        .from("listings")
        .select("*, seller:users(*)")
        .eq("status", "live");

      if (q) {
        query = query.or(
          `name.ilike.%${q}%,short_description.ilike.%${q}%`
        );
      }
      if (cat) {
        query = query.eq("category", cat);
      }

      if (s === "rating") {
        query = query.order("rating_average", { ascending: false });
      } else if (s === "newest") {
        query = query.order("created_at", { ascending: false });
      } else if (s === "price_asc") {
        query = query.order("price", { ascending: true });
      } else if (s === "purchases") {
        query = query.order("sales_count", { ascending: false });
      }

      const { data } = await query;
      setListings((data as Listing[]) || []);
      setLoading(false);
    },
    [supabase]
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchListings(search, activeCategory, sort);
  }, [activeCategory, sort]);

  function handleSearchChange(value: string) {
    setSearch(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchListings(value, activeCategory, sort);
    }, 300);
  }

  function handleCategoryChange(cat: string) {
    setActiveCategory(cat);
    const params = new URLSearchParams();
    if (cat) params.set("category", cat);
    if (search) params.set("q", search);
    if (sort !== "rating") params.set("sort", sort);
    router.replace(`/browse${params.toString() ? "?" + params.toString() : ""}`);
  }

  function handleSortChange(s: string) {
    setSort(s);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Search */}
      <div className="relative mb-6">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="Search apps..."
          className="w-full pl-9 pr-4 py-2.5 text-sm border border-[#E5E7EB] rounded-xl bg-white text-[#1A1A1A] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#1A1A1A] focus:border-transparent"
        />
      </div>

      {/* Filters row */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        <div className="flex gap-2 overflow-x-auto flex-1">
          <button
            onClick={() => handleCategoryChange("")}
            className={`flex-shrink-0 text-sm px-3 py-1.5 rounded-full border transition-colors ${
              activeCategory === ""
                ? "bg-[#1A1A1A] text-white border-[#1A1A1A]"
                : "bg-white text-[#6B7280] border-[#E5E7EB] hover:border-[#1A1A1A]"
            }`}
          >
            All
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`flex-shrink-0 text-sm px-3 py-1.5 rounded-full border transition-colors whitespace-nowrap ${
                activeCategory === cat
                  ? "bg-[#1A1A1A] text-white border-[#1A1A1A]"
                  : "bg-white text-[#6B7280] border-[#E5E7EB] hover:border-[#1A1A1A]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <select
          value={sort}
          onChange={(e) => handleSortChange(e.target.value)}
          className="flex-shrink-0 text-sm border border-[#E5E7EB] rounded-lg px-3 py-1.5 bg-white text-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#1A1A1A]"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Results count */}
      {!loading && (
        <p className="text-sm text-[#6B7280] mb-4">
          {listings.length} verified{" "}
          {listings.length === 1 ? "app" : "apps"}
        </p>
      )}

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="text-center py-16">
          <Search size={40} className="mx-auto text-[#D1D5DB] mb-4" />
          <p className="text-[#6B7280] text-sm">
            No apps found. Try a different search or category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {listings.map((listing) => (
            <AppCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </div>
  );
}
