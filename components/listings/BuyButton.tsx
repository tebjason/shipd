"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

interface BuyButtonProps {
  listingId: string;
  listingName: string;
}

export default function BuyButton({ listingId, listingName }: BuyButtonProps) {
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  async function handleBuy() {
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listing_id: listingId }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          window.location.href = "/signin";
          return;
        }
        throw new Error(data.error || "Failed to start checkout");
      }
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Something went wrong",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button fullWidth onClick={handleBuy} disabled={loading}>
      {loading ? "Redirecting..." : `Buy ${listingName}`}
    </Button>
  );
}
