import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: NextRequest) {
  const { email, name } = await req.json();
  if (!email) return NextResponse.json({ ok: true });

  try {
    await resend.emails.send({
      from: "Shipd <noreply@shipd.app>",
      to: email,
      subject: `We received your submission: ${name}`,
      html: `<p>Hi there,</p>
<p>Thanks for submitting <strong>${name}</strong> to Shipd. Our team will review it within 48 hours.</p>
<p>We'll email you once it's been approved or if we need any changes.</p>
<p>— The Shipd Team</p>`,
    });
  } catch {
    // Non-critical — don't fail the request
  }

  return NextResponse.json({ ok: true });
}
