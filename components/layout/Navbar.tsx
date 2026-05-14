"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Menu, X, ChevronDown } from "lucide-react";
import Button from "@/components/ui/Button";
import { createBrowserClient } from "@/lib/supabase";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import type { User } from "@/lib/types";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [supabaseUser, setSupabaseUser] = useState<SupabaseUser | null>(null);
  const [profile, setProfile] = useState<User | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const supabase = createBrowserClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setSupabaseUser(data.user);
      if (data.user) {
        supabase
          .from("users")
          .select("*")
          .eq("id", data.user.id)
          .single()
          .then(({ data: profile }) => setProfile(profile));
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSupabaseUser(session?.user ?? null);
        if (session?.user) {
          supabase
            .from("users")
            .select("*")
            .eq("id", session.user.id)
            .single()
            .then(({ data: profile }) => setProfile(profile));
        } else {
          setProfile(null);
        }
      }
    );
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function signOut() {
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  const isSeller =
    profile?.role === "seller" ||
    profile?.role === "admin" ||
    profile?.role === "both";

  const initials = profile?.name
    ? profile.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  return (
    <nav className="sticky top-0 z-40 bg-white border-b border-[#E5E7EB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Wordmark */}
          <Link
            href="/"
            className="font-[family-name:var(--font-instrument-serif)] text-xl text-[#1A1A1A]"
          >
            Shipd
          </Link>

          {/* Centre nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/browse"
              className="text-sm text-[#6B7280] hover:text-[#1A1A1A] transition-colors"
            >
              Browse
            </Link>
            <Link
              href="/submit"
              className="text-sm text-[#6B7280] hover:text-[#1A1A1A] transition-colors"
            >
              Sell
            </Link>
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {!supabaseUser ? (
              <>
                <Link
                  href="/signin"
                  className="text-sm text-[#6B7280] hover:text-[#1A1A1A] transition-colors"
                >
                  Sign in
                </Link>
                <Link href="/signup">
                  <Button size="sm">Start selling</Button>
                </Link>
              </>
            ) : (
              <>
                {isSeller ? (
                  <Link
                    href="/dashboard"
                    className="text-sm text-[#6B7280] hover:text-[#1A1A1A] transition-colors"
                  >
                    Dashboard
                  </Link>
                ) : (
                  <Link
                    href="/purchases"
                    className="text-sm text-[#6B7280] hover:text-[#1A1A1A] transition-colors"
                  >
                    My purchases
                  </Link>
                )}
                <div ref={dropdownRef} className="relative">
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center gap-1.5 text-sm text-[#1A1A1A] hover:text-[#6B7280] transition-colors"
                  >
                    <div className="w-7 h-7 rounded-full bg-[#1A1A1A] text-white text-xs flex items-center justify-center font-medium">
                      {initials}
                    </div>
                    <ChevronDown size={14} />
                  </button>
                  {dropdownOpen && (
                    <div className="absolute right-0 mt-2 w-44 bg-white border border-[#E5E7EB] rounded-xl shadow-sm overflow-hidden">
                      <Link
                        href="/profile"
                        className="block px-4 py-2.5 text-sm text-[#1A1A1A] hover:bg-[#F8F7F4]"
                        onClick={() => setDropdownOpen(false)}
                      >
                        Profile
                      </Link>
                      {isSeller && (
                        <Link
                          href="/dashboard"
                          className="block px-4 py-2.5 text-sm text-[#1A1A1A] hover:bg-[#F8F7F4]"
                          onClick={() => setDropdownOpen(false)}
                        >
                          My listings
                        </Link>
                      )}
                      <button
                        onClick={signOut}
                        className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-[#FEF2F2]"
                      >
                        Sign out
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden text-[#1A1A1A]"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-[#E5E7EB] px-4 py-4 flex flex-col gap-4">
          <Link
            href="/browse"
            className="text-sm text-[#1A1A1A]"
            onClick={() => setMobileOpen(false)}
          >
            Browse
          </Link>
          <Link
            href="/submit"
            className="text-sm text-[#1A1A1A]"
            onClick={() => setMobileOpen(false)}
          >
            Sell
          </Link>
          {!supabaseUser ? (
            <>
              <Link
                href="/signin"
                className="text-sm text-[#1A1A1A]"
                onClick={() => setMobileOpen(false)}
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                onClick={() => setMobileOpen(false)}
              >
                <Button size="sm" fullWidth>
                  Start selling
                </Button>
              </Link>
            </>
          ) : (
            <>
              {isSeller ? (
                <Link
                  href="/dashboard"
                  className="text-sm text-[#1A1A1A]"
                  onClick={() => setMobileOpen(false)}
                >
                  Dashboard
                </Link>
              ) : (
                <Link
                  href="/purchases"
                  className="text-sm text-[#1A1A1A]"
                  onClick={() => setMobileOpen(false)}
                >
                  My purchases
                </Link>
              )}
              <button
                onClick={signOut}
                className="text-left text-sm text-red-600"
              >
                Sign out
              </button>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
