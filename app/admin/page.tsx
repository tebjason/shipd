import { notFound, redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase-server";
import AdminPanel from "@/components/admin/AdminPanel";
import type { Listing, User } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/signin");

  const { data: profile } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    notFound();
  }

  const [pendingRes, liveRes, usersRes] = await Promise.all([
    supabase
      .from("listings")
      .select("*, seller:users(*)")
      .eq("status", "pending")
      .order("created_at", { ascending: true }),
    supabase
      .from("listings")
      .select("*, seller:users(*)")
      .eq("status", "live")
      .order("created_at", { ascending: false }),
    supabase
      .from("users")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  return (
    <AdminPanel
      pendingListings={(pendingRes.data as Listing[]) || []}
      liveListings={(liveRes.data as Listing[]) || []}
      users={(usersRes.data as User[]) || []}
    />
  );
}
