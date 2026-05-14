import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-[#E5E7EB] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-[family-name:var(--font-instrument-serif)] text-xl text-[#1A1A1A]">
            Shipd
          </span>
          <p className="text-sm text-[#6B7280]">
            &copy; {new Date().getFullYear()} Shipd. All rights reserved.
          </p>
          <div className="flex items-center gap-5 text-sm text-[#6B7280]">
            <Link href="/browse" className="hover:text-[#1A1A1A] transition-colors">
              Browse
            </Link>
            <Link href="/submit" className="hover:text-[#1A1A1A] transition-colors">
              Sell
            </Link>
            <Link href="/privacy" className="hover:text-[#1A1A1A] transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-[#1A1A1A] transition-colors">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
