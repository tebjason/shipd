import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { createServerClient } from "@/lib/supabase-server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature") as string;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    return NextResponse.json(
      { error: `Webhook signature failed: ${err}` },
      { status: 400 }
    );
  }

  const supabase = await createServerClient();

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const { listing_id, buyer_id } = session.metadata || {};

    if (listing_id && buyer_id) {
      await supabase.from("purchases").insert({
        buyer_id,
        listing_id,
        amount_paid: session.amount_total,
        stripe_payment_id: session.payment_intent as string,
      });

      await supabase.rpc("increment_sales_count", { listing_id });

      const { data: listing } = await supabase
        .from("listings")
        .select("name, app_url")
        .eq("id", listing_id)
        .single();

      const { data: buyer } = await supabase
        .from("users")
        .select("email, name")
        .eq("id", buyer_id)
        .single();

      if (buyer?.email && listing) {
        await resend.emails.send({
          from: "Shipd <noreply@shipd.app>",
          to: buyer.email,
          subject: `Your purchase: ${listing.name}`,
          html: `<p>Hi ${buyer.name},</p>
<p>You've successfully purchased <strong>${listing.name}</strong>.</p>
<p><a href="${listing.app_url}">Open your app →</a></p>
<p>Thanks for using Shipd!</p>`,
        });
      }
    }
  }

  if (event.type === "account.updated") {
    const account = event.data.object as Stripe.Account;
    await supabase
      .from("users")
      .update({ stripe_account_id: account.id })
      .eq("stripe_account_id", account.id);
  }

  return NextResponse.json({ received: true });
}
