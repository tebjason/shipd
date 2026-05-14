import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service — Shipd",
};

export default function TermsPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <h1 className="font-[family-name:var(--font-instrument-serif)] text-3xl text-[#1A1A1A] mb-2">
        Terms of Service
      </h1>
      <p className="text-sm text-[#6B7280] mb-8">Last updated: May 2026</p>
      <div className="prose prose-sm text-[#6B7280] space-y-6">
        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-2">
            1. Acceptance
          </h2>
          <p>
            By using Shipd, you agree to these terms. If you disagree, please
            do not use the platform.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-2">
            2. Seller obligations
          </h2>
          <p>
            Sellers must ensure their listings are accurate, functional, and do
            not infringe any third-party rights. Shipd takes a 30% commission
            on all sales. Sellers receive 70% of the sale price, paid out
            weekly via Stripe Connect.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-2">
            3. Buyer rights
          </h2>
          <p>
            Buyers are entitled to a full refund within 30 days of purchase if
            the app does not work as described. Refund requests should be sent
            to support@shipd.app.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-2">
            4. Prohibited content
          </h2>
          <p>
            Listings must not contain illegal content, malware, or deceptive
            functionality. Shipd reserves the right to remove any listing at
            its discretion.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-2">
            5. Limitation of liability
          </h2>
          <p>
            Shipd acts as a marketplace and is not responsible for the quality,
            safety, or legality of listed apps. Buyers purchase at their own
            discretion.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-2">
            6. Changes to terms
          </h2>
          <p>
            We may update these terms from time to time. Continued use of the
            platform constitutes acceptance of the updated terms.
          </p>
        </section>
      </div>
    </div>
  );
}
