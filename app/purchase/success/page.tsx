import { stripe } from "@/lib/stripe";
import { createServerClient } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";
import Link from "next/link";
import Button from "@/components/ui/Button";
import { ExternalLink } from "lucide-react";
import type { Listing } from "@/lib/types";

interface PageProps {
  searchParams: Promise<{ session_id?: string }>;
}

export default async function PurchaseSuccessPage({
  searchParams,
}: PageProps) {
  const { session_id } = await searchParams;
  let listing: Listing | null = null;
  let sellerName = "";

  if (session_id) {
    try {
      const session = await stripe.checkout.sessions.retrieve(session_id);
      const { listing_id } = session.metadata || {};
      if (listing_id) {
        const supabase = await createServerClient();
        const { data } = await supabase
          .from("listings")
          .select("*, seller:users(*)")
          .eq("id", listing_id)
          .single();
        listing = data as Listing | null;
        sellerName = listing?.seller?.name || "";
      }
    } catch {
      // Gracefully degrade
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-sm text-center">
        <div className="text-5xl mb-4">🎉</div>
        <h1 className="font-[family-name:var(--font-instrument-serif)] text-3xl text-[#1A1A1A] mb-2">
          Purchase successful!
        </h1>
        <p className="text-sm text-[#6B7280] mb-6">
          {listing
            ? `You now own ${listing.name}. Check your email for a receipt.`
            : "Your purchase was successful. Check your email for a receipt."}
        </p>

        {listing && (
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 mb-6 text-left">
            <p className="font-semibold text-[#1A1A1A] mb-1">{listing.name}</p>
            <p className="text-sm text-[#6B7280] mb-4">
              {listing.short_description}
            </p>
            <a
              href={listing.app_url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button fullWidth>
                <ExternalLink size={14} className="mr-1.5" />
                Open your app
              </Button>
            </a>
          </div>
        )}

        {sellerName && (
          <p className="text-sm text-[#6B7280] mb-6">
            Support from <strong>{sellerName}</strong> — reply to the
            confirmation email for help.
          </p>
        )}

        <Link
          href="/browse"
          className="text-sm text-[#6B7280] hover:text-[#1A1A1A] underline underline-offset-2 transition-colors"
        >
          Browse more apps
        </Link>
      </div>
    </div>
  );
}
