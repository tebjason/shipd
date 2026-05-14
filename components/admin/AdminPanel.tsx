"use client";

import { useState } from "react";
import { ExternalLink } from "lucide-react";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Modal from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import type { Listing, User } from "@/lib/types";

interface AdminPanelProps {
  pendingListings: Listing[];
  liveListings: Listing[];
  users: User[];
}

type Tab = "pending" | "live" | "users";

export default function AdminPanel({
  pendingListings: initialPending,
  liveListings: initialLive,
  users,
}: AdminPanelProps) {
  const [tab, setTab] = useState<Tab>("pending");
  const [pending, setPending] = useState(initialPending);
  const [live, setLive] = useState(initialLive);
  const [modalAction, setModalAction] = useState<{
    type: "changes" | "reject" | null;
    listingId: string;
    listingName: string;
  }>({ type: null, listingId: "", listingName: "" });
  const [feedback, setFeedback] = useState("");
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const { showToast } = useToast();

  async function callAction(
    listingId: string,
    action: "approve" | "reject" | "needs_changes" | "pause" | "remove",
    message?: string
  ) {
    setLoadingId(listingId);
    try {
      const res = await fetch("/api/admin/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId, action, message }),
      });
      if (!res.ok) throw new Error("Action failed");
      if (action === "approve") {
        const item = pending.find((l) => l.id === listingId);
        if (item) {
          setLive((prev) => [{ ...item, status: "live", verified: true }, ...prev]);
          setPending((prev) => prev.filter((l) => l.id !== listingId));
        }
        showToast("Listing approved!", "success");
      } else if (action === "reject" || action === "needs_changes") {
        setPending((prev) => prev.filter((l) => l.id !== listingId));
        showToast(
          action === "reject" ? "Listing rejected" : "Changes requested",
          "info"
        );
      } else if (action === "pause") {
        setLive((prev) => prev.filter((l) => l.id !== listingId));
        showToast("Listing paused", "info");
      } else if (action === "remove") {
        setLive((prev) => prev.filter((l) => l.id !== listingId));
        showToast("Listing removed", "info");
      }
    } catch {
      showToast("Action failed", "error");
    } finally {
      setLoadingId(null);
      setModalAction({ type: null, listingId: "", listingName: "" });
      setFeedback("");
    }
  }

  async function handleUserRoleChange(userId: string, role: string) {
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, role }),
    });
    if (res.ok) {
      showToast("Role updated", "success");
    }
  }

  const TABS: { key: Tab; label: string }[] = [
    { key: "pending", label: `Pending (${pending.length})` },
    { key: "live", label: `Live (${live.length})` },
    { key: "users", label: `Users (${users.length})` },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-[family-name:var(--font-instrument-serif)] text-3xl text-[#1A1A1A] mb-6">
        Admin
      </h1>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-[#E5E7EB]">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`pb-2.5 text-sm font-medium border-b-2 transition-colors ${
              tab === t.key
                ? "border-[#1A1A1A] text-[#1A1A1A]"
                : "border-transparent text-[#6B7280] hover:text-[#1A1A1A]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Pending */}
      {tab === "pending" && (
        <div className="space-y-4">
          {pending.length === 0 ? (
            <p className="text-sm text-[#6B7280]">No pending reviews.</p>
          ) : (
            pending.map((listing) => (
              <div
                key={listing.id}
                className="bg-white border border-[#E5E7EB] rounded-2xl p-5"
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <h3 className="font-medium text-[#1A1A1A]">
                        {listing.name}
                      </h3>
                      <Badge variant="default">{listing.category}</Badge>
                    </div>
                    <p className="text-xs text-[#6B7280]">
                      by {listing.seller?.name} ·{" "}
                      {new Date(listing.created_at).toLocaleDateString("en-GB")}
                    </p>
                  </div>
                  <a
                    href={listing.app_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-shrink-0 flex items-center gap-1 text-xs text-[#6B7280] hover:text-[#1A1A1A] transition-colors border border-[#E5E7EB] rounded-lg px-2 py-1"
                  >
                    <ExternalLink size={12} />
                    View app
                  </a>
                </div>
                <p className="text-sm text-[#6B7280] mb-4">
                  {listing.short_description}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    onClick={() => callAction(listing.id, "approve")}
                    disabled={loadingId === listing.id}
                  >
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      setModalAction({
                        type: "changes",
                        listingId: listing.id,
                        listingName: listing.name,
                      })
                    }
                  >
                    Request Changes
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      setModalAction({
                        type: "reject",
                        listingId: listing.id,
                        listingName: listing.name,
                      })
                    }
                    className="text-red-600 hover:bg-red-50"
                  >
                    Reject
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Live */}
      {tab === "live" && (
        <div className="space-y-3">
          {live.length === 0 ? (
            <p className="text-sm text-[#6B7280]">No live listings.</p>
          ) : (
            live.map((listing) => (
              <div
                key={listing.id}
                className="bg-white border border-[#E5E7EB] rounded-2xl p-4 flex items-center gap-4"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-[#1A1A1A] truncate">
                    {listing.name}
                  </p>
                  <p className="text-xs text-[#6B7280]">
                    by {listing.seller?.name}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => callAction(listing.id, "pause")}
                    disabled={loadingId === listing.id}
                  >
                    Pause
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => callAction(listing.id, "remove")}
                    disabled={loadingId === listing.id}
                    className="text-red-600 hover:bg-red-50"
                  >
                    Remove
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Users */}
      {tab === "users" && (
        <div className="space-y-2">
          {users.map((u) => (
            <div
              key={u.id}
              className="bg-white border border-[#E5E7EB] rounded-xl p-3 flex items-center gap-4"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#1A1A1A] truncate">
                  {u.name}
                </p>
                <p className="text-xs text-[#6B7280] truncate">{u.email}</p>
              </div>
              <select
                defaultValue={u.role}
                onChange={(e) => handleUserRoleChange(u.id, e.target.value)}
                className="text-xs border border-[#E5E7EB] rounded-lg px-2 py-1 bg-white focus:outline-none"
              >
                <option value="buyer">Buyer</option>
                <option value="seller">Seller</option>
                <option value="both">Both</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          ))}
        </div>
      )}

      {/* Feedback modal */}
      <Modal
        open={modalAction.type !== null}
        onClose={() =>
          setModalAction({ type: null, listingId: "", listingName: "" })
        }
        title={
          modalAction.type === "reject" ? "Reject listing" : "Request changes"
        }
      >
        <p className="text-sm text-[#6B7280] mb-3">
          Provide a reason for{" "}
          <strong>{modalAction.listingName}</strong>. This will be emailed to
          the seller.
        </p>
        <textarea
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="Explain what needs to change or why this listing is being rejected..."
          className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg resize-none min-h-[100px] focus:outline-none focus:ring-2 focus:ring-[#1A1A1A] mb-4"
        />
        <div className="flex gap-2">
          <Button
            size="sm"
            fullWidth
            onClick={() =>
              callAction(
                modalAction.listingId,
                modalAction.type === "reject" ? "reject" : "needs_changes",
                feedback
              )
            }
            disabled={!feedback.trim() || loadingId === modalAction.listingId}
            className={modalAction.type === "reject" ? "bg-red-600 hover:bg-red-700" : ""}
          >
            {modalAction.type === "reject" ? "Reject" : "Send feedback"}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            fullWidth
            onClick={() =>
              setModalAction({ type: null, listingId: "", listingName: "" })
            }
          >
            Cancel
          </Button>
        </div>
      </Modal>
    </div>
  );
}
