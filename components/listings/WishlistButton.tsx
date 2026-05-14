"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { createBrowserClient } from "@/lib/supabase";

interface WishlistButtonProps {
  listingId: string;
  userId?: string;
}

export default function WishlistButton({
  listingId,
  userId,
}: WishlistButtonProps) {
  const [wishlisted, setWishlisted] = useState(false);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const supabase = createBrowserClient();

  useEffect(() => {
    if (!userId) return;
    supabase
      .from("wishlists")
      .select("id")
      .eq("user_id", userId)
      .eq("listing_id", listingId)
      .single()
      .then(({ data }) => setWishlisted(!!data));
  }, [userId, listingId]);

  async function toggle() {
    if (!userId) {
      window.location.href = "/signin";
      return;
    }
    setLoading(true);
    try {
      if (wishlisted) {
        await supabase
          .from("wishlists")
          .delete()
          .eq("user_id", userId)
          .eq("listing_id", listingId);
        setWishlisted(false);
        showToast("Removed from wishlist", "info");
      } else {
        await supabase
          .from("wishlists")
          .insert({ user_id: userId, listing_id: listingId });
        setWishlisted(true);
        showToast("Saved to wishlist", "success");
      }
    } catch {
      showToast("Something went wrong", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button variant="secondary" fullWidth onClick={toggle} disabled={loading}>
      <Heart
        size={14}
        className={`mr-1.5 ${wishlisted ? "fill-red-500 text-red-500" : ""}`}
      />
      {wishlisted ? "Saved" : "Save to wishlist"}
    </Button>
  );
}
