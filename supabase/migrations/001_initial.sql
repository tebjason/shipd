-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Users table
create table if not exists users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  name text not null default '',
  role text not null default 'buyer' check (role in ('buyer', 'seller', 'admin', 'both')),
  stripe_account_id text,
  bio text,
  created_at timestamptz not null default now()
);

-- Listings table
create table if not exists listings (
  id uuid primary key default uuid_generate_v4(),
  seller_id uuid not null references users(id) on delete cascade,
  name text not null,
  short_description text not null,
  description text not null default '',
  category text not null check (category in ('Productivity', 'Finance', 'Marketing', 'HR & Admin', 'Developer Tools', 'Other')),
  price integer not null check (price >= 0),
  pricing_type text not null default 'one-time' check (pricing_type in ('one-time', 'monthly')),
  app_url text not null,
  demo_url text,
  ai_tool text not null check (ai_tool in ('Lovable', 'Bolt', 'v0', 'Cursor', 'Replit', 'Other')),
  status text not null default 'pending' check (status in ('pending', 'live', 'rejected', 'needs_changes')),
  verified boolean not null default false,
  featured boolean not null default false,
  rating_average numeric(3, 2) not null default 0,
  review_count integer not null default 0,
  sales_count integer not null default 0,
  features text,
  screenshots text[],
  created_at timestamptz not null default now()
);

-- Purchases table
create table if not exists purchases (
  id uuid primary key default uuid_generate_v4(),
  buyer_id uuid not null references users(id) on delete cascade,
  listing_id uuid not null references listings(id) on delete cascade,
  amount_paid integer not null,
  stripe_payment_id text,
  created_at timestamptz not null default now(),
  unique(buyer_id, listing_id)
);

-- Reviews table
create table if not exists reviews (
  id uuid primary key default uuid_generate_v4(),
  buyer_id uuid not null references users(id) on delete cascade,
  listing_id uuid not null references listings(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  body text not null,
  created_at timestamptz not null default now(),
  unique(buyer_id, listing_id)
);

-- Wishlists table
create table if not exists wishlists (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  listing_id uuid not null references listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, listing_id)
);

-- Indexes
create index if not exists idx_listings_status on listings(status);
create index if not exists idx_listings_category on listings(category);
create index if not exists idx_listings_seller_id on listings(seller_id);
create index if not exists idx_purchases_buyer_id on purchases(buyer_id);
create index if not exists idx_purchases_listing_id on purchases(listing_id);

-- Increment sales count function
create or replace function increment_sales_count(listing_id uuid)
returns void
language plpgsql
security definer
as $$
begin
  update listings
  set sales_count = sales_count + 1
  where id = listing_id;
end;
$$;

-- Row Level Security
alter table users enable row level security;
alter table listings enable row level security;
alter table purchases enable row level security;
alter table reviews enable row level security;
alter table wishlists enable row level security;

-- Users RLS
create policy "Users can view their own profile"
  on users for select
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on users for update
  using (auth.uid() = id);

create policy "Service role can manage all users"
  on users for all
  using (auth.role() = 'service_role');

create policy "Anyone can view user profiles for listings"
  on users for select
  using (true);

-- Listings RLS
create policy "Anyone can view live listings"
  on listings for select
  using (status = 'live' or auth.uid() = seller_id or exists (
    select 1 from users where id = auth.uid() and role = 'admin'
  ));

create policy "Sellers can insert listings"
  on listings for insert
  with check (auth.uid() = seller_id);

create policy "Sellers can update their own listings"
  on listings for update
  using (auth.uid() = seller_id or exists (
    select 1 from users where id = auth.uid() and role = 'admin'
  ));

create policy "Admins can delete listings"
  on listings for delete
  using (exists (
    select 1 from users where id = auth.uid() and role = 'admin'
  ));

-- Purchases RLS
create policy "Buyers can view their own purchases"
  on purchases for select
  using (auth.uid() = buyer_id);

create policy "Sellers can view purchases of their listings"
  on purchases for select
  using (exists (
    select 1 from listings where id = listing_id and seller_id = auth.uid()
  ));

create policy "Service role can insert purchases"
  on purchases for insert
  with check (auth.role() = 'service_role');

-- Reviews RLS
create policy "Anyone can view reviews"
  on reviews for select
  using (true);

create policy "Purchasers can insert reviews"
  on reviews for insert
  with check (
    auth.uid() = buyer_id and
    exists (
      select 1 from purchases
      where buyer_id = auth.uid() and listing_id = reviews.listing_id
    )
  );

-- Wishlists RLS
create policy "Users can manage their own wishlist"
  on wishlists for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Trigger to create user profile on signup
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into users (id, email, name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();
