import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy — Shipd",
};

export default function PrivacyPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <h1 className="font-[family-name:var(--font-instrument-serif)] text-3xl text-[#1A1A1A] mb-2">
        Privacy Policy
      </h1>
      <p className="text-sm text-[#6B7280] mb-8">Last updated: May 2026</p>
      <div className="prose prose-sm text-[#6B7280] space-y-6">
        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-2">
            Information we collect
          </h2>
          <p>
            We collect information you provide when creating an account (name,
            email), submitting listings, and making purchases. We also collect
            usage data to improve our service.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-2">
            How we use your information
          </h2>
          <p>
            We use your information to operate the marketplace, process
            payments, send transactional emails, and improve our service. We do
            not sell your personal data to third parties.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-2">
            Payment processing
          </h2>
          <p>
            Payments are processed by Stripe. We do not store your card
            details. Please review{" "}
            <a href="https://stripe.com/privacy" className="underline">
              {"Stripe's Privacy Policy"}
            </a>
            .
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-2">
            Your rights
          </h2>
          <p>
            You may request access to, correction of, or deletion of your
            personal data at any time by emailing us at{" "}
            <a href="mailto:privacy@shipd.app" className="underline">
              privacy@shipd.app
            </a>
            .
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-2">
            Cookies
          </h2>
          <p>
            We use essential cookies for authentication and session management.
            No advertising or tracking cookies are used.
          </p>
        </section>
      </div>
    </div>
  );
}
