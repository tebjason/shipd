"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

export default function StripeConnectButton() {
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  async function handleConnect() {
    setLoading(true);
    try {
      const res = await fetch("/api/stripe/connect", { method: "POST" });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error("Failed to start Stripe Connect");
      }
    } catch {
      showToast("Failed to start Stripe Connect", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button size="sm" onClick={handleConnect} disabled={loading}>
      {loading ? "Redirecting..." : "Connect Stripe"}
    </Button>
  );
}
