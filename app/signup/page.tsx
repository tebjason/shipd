"use client";

import { useState } from "react";
import Link from "next/link";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { createBrowserClient } from "@/lib/supabase";
import { cn } from "@/lib/utils";

type Role = "buyer" | "seller" | "both";

const ROLES: { value: Role; label: string; desc: string }[] = [
  { value: "buyer", label: "Buy apps", desc: "Browse and purchase AI apps" },
  {
    value: "seller",
    label: "Sell apps",
    desc: "List and sell your AI-built apps",
  },
  { value: "both", label: "Both", desc: "Buy and sell on the marketplace" },
];

export default function SignUpPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("buyer");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const supabase = createBrowserClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    setLoading(true);
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name },
        },
      });
      if (signUpError) {
        setError(signUpError.message);
        return;
      }
      if (data.user) {
        await supabase.from("users").upsert({
          id: data.user.id,
          email,
          name,
          role,
        });
      }
      setDone(true);
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <div className="w-full max-w-sm text-center">
          <div className="text-4xl mb-4">✉️</div>
          <h1 className="font-[family-name:var(--font-instrument-serif)] text-2xl text-[#1A1A1A] mb-2">
            Check your email
          </h1>
          <p className="text-sm text-[#6B7280]">
            {"We've sent a confirmation link to "}
            <strong>{email}</strong>
            {". Click it to activate your account."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <h1 className="font-[family-name:var(--font-instrument-serif)] text-3xl text-[#1A1A1A] mb-2 text-center">
          Create your account
        </h1>
        <p className="text-sm text-[#6B7280] text-center mb-8">
          Join the marketplace for AI-built apps
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            required
            autoComplete="name"
          />
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            autoComplete="email"
          />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Min. 8 characters"
            required
            autoComplete="new-password"
          />

          {/* Role toggle */}
          <div>
            <p className="text-sm font-medium text-[#1A1A1A] mb-2">
              {"I want to:"}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {ROLES.map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setRole(r.value)}
                  className={cn(
                    "border rounded-xl p-3 text-center transition-all",
                    role === r.value
                      ? "border-[#1A1A1A] bg-[#1A1A1A] text-white"
                      : "border-[#E5E7EB] bg-white text-[#6B7280] hover:border-[#1A1A1A]"
                  )}
                >
                  <p className="text-xs font-medium">{r.label}</p>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
          <Button type="submit" fullWidth disabled={loading}>
            {loading ? "Creating account..." : "Create account"}
          </Button>
        </form>

        <p className="text-sm text-center text-[#6B7280] mt-6">
          {"Already have an account? "}
          <Link
            href="/signin"
            className="text-[#1A1A1A] underline underline-offset-2 hover:no-underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
