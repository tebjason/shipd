import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase-server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: NextRequest) {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { listingId, action, message } = await req.json();

  const { data: listing } = await supabase
    .from("listings")
    .select("name, app_url, seller_id")
    .eq("id", listingId)
    .single();

  if (!listing) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }

  const { data: seller } = await supabase
    .from("users")
    .select("email, name")
    .eq("id", listing.seller_id)
    .single();

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  if (action === "approve") {
    await supabase
      .from("listings")
      .update({ status: "live", verified: true })
      .eq("id", listingId);

    if (seller?.email) {
      await resend.emails.send({
        from: "Shipd <noreply@shipd.app>",
        to: seller.email,
        subject: `Your app is live: ${listing.name}`,
        html: `<p>Hi ${seller.name},</p>
<p>Great news! <strong>${listing.name}</strong> has been approved and is now live on Shipd.</p>
<p><a href="${appUrl}/listing/${listingId}">View your listing →</a></p>`,
      });
    }
  } else if (action === "reject") {
    await supabase
      .from("listings")
      .update({ status: "rejected" })
      .eq("id", listingId);

    if (seller?.email) {
      await resend.emails.send({
        from: "Shipd <noreply@shipd.app>",
        to: seller.email,
        subject: `Update on your submission: ${listing.name}`,
        html: `<p>Hi ${seller.name},</p>
<p>Unfortunately, <strong>${listing.name}</strong> has not been approved.</p>
<p><strong>Reason:</strong> ${message}</p>
<p>You're welcome to make changes and resubmit.</p>`,
      });
    }
  } else if (action === "needs_changes") {
    await supabase
      .from("listings")
      .update({ status: "needs_changes" })
      .eq("id", listingId);

    if (seller?.email) {
      await resend.emails.send({
        from: "Shipd <noreply@shipd.app>",
        to: seller.email,
        subject: `Changes needed for: ${listing.name}`,
        html: `<p>Hi ${seller.name},</p>
<p>Your app <strong>${listing.name}</strong> needs some changes before it can go live.</p>
<p><strong>Feedback:</strong> ${message}</p>
<p>Please update your listing and resubmit.</p>`,
      });
    }
  } else if (action === "pause") {
    await supabase
      .from("listings")
      .update({ status: "pending" })
      .eq("id", listingId);
  } else if (action === "remove") {
    await supabase
      .from("listings")
      .update({ status: "rejected" })
      .eq("id", listingId);
  }

  return NextResponse.json({ success: true });
}
