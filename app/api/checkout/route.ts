import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase-server";
import { stripe } from "@/lib/stripe";

export async function POST(req: NextRequest) {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { listing_id } = await req.json();
  if (!listing_id) {
    return NextResponse.json({ error: "listing_id required" }, { status: 400 });
  }

  const { data: listing } = await supabase
    .from("listings")
    .select("*")
    .eq("id", listing_id)
    .eq("status", "live")
    .single();

  if (!listing) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        price_data: {
          currency: "gbp",
          product_data: {
            name: listing.name,
            description: listing.short_description,
          },
          unit_amount: listing.price,
        },
        quantity: 1,
      },
    ],
    success_url: `${appUrl}/purchase/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/listing/${listing_id}`,
    metadata: {
      listing_id,
      buyer_id: user.id,
    },
    customer_email: user.email,
  });

  return NextResponse.json({ sessionId: session.id, url: session.url });
}
