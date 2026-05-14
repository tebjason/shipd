import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase-server";

interface Params {
  params: Promise<{ id: string }>;
}

export async function POST(req: NextRequest, { params }: Params) {
  const { id: listing_id } = await params;
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: purchase } = await supabase
    .from("purchases")
    .select("id")
    .eq("buyer_id", user.id)
    .eq("listing_id", listing_id)
    .single();

  if (!purchase) {
    return NextResponse.json(
      { error: "You must purchase this app before reviewing it" },
      { status: 403 }
    );
  }

  const { rating, body } = await req.json();

  if (!rating || rating < 1 || rating > 5) {
    return NextResponse.json(
      { error: "Rating must be between 1 and 5" },
      { status: 400 }
    );
  }
  if (!body || body.trim().length < 10) {
    return NextResponse.json(
      { error: "Review must be at least 10 characters" },
      { status: 400 }
    );
  }

  const { error: insertError } = await supabase.from("reviews").insert({
    buyer_id: user.id,
    listing_id,
    rating,
    body: body.trim(),
  });

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  const { data: reviews } = await supabase
    .from("reviews")
    .select("rating")
    .eq("listing_id", listing_id);

  if (reviews && reviews.length > 0) {
    const avg =
      reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    await supabase
      .from("listings")
      .update({ rating_average: avg, review_count: reviews.length })
      .eq("id", listing_id);
  }

  return NextResponse.json({ success: true });
}
