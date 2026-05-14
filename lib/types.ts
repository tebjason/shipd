export type ListingStatus = "pending" | "live" | "rejected" | "needs_changes";

export type ListingCategory =
  | "Productivity"
  | "Finance"
  | "Marketing"
  | "HR & Admin"
  | "Developer Tools"
  | "Other";

export type AITool =
  | "Lovable"
  | "Bolt"
  | "v0"
  | "Cursor"
  | "Replit"
  | "Other";

export type UserRole = "buyer" | "seller" | "admin" | "both";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  stripe_account_id: string | null;
  bio?: string;
  created_at: string;
}

export interface Listing {
  id: string;
  seller_id: string;
  name: string;
  short_description: string;
  description: string;
  category: ListingCategory;
  price: number;
  pricing_type: "one-time" | "monthly";
  app_url: string;
  demo_url: string | null;
  ai_tool: AITool;
  status: ListingStatus;
  verified: boolean;
  featured: boolean;
  rating_average: number;
  review_count: number;
  sales_count: number;
  features?: string | null;
  screenshots?: string[] | null;
  created_at: string;
  seller?: User;
}

export interface Purchase {
  id: string;
  buyer_id: string;
  listing_id: string;
  amount_paid: number;
  stripe_payment_id: string;
  created_at: string;
  listing?: Listing;
  buyer?: User;
}

export interface Review {
  id: string;
  buyer_id: string;
  listing_id: string;
  rating: number;
  body: string;
  created_at: string;
  buyer?: User;
}

export interface Wishlist {
  id: string;
  user_id: string;
  listing_id: string;
  created_at: string;
  listing?: Listing;
}
