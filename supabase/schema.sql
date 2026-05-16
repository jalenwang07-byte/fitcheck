-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Users (extends auth.users)
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text,
  avatar_url text,
  avatar_composite_url text,
  height_cm numeric,
  weight_kg numeric,
  body_type text,
  onboarding_complete boolean default false,
  created_at timestamptz default now()
);

-- Garments
create table public.garments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade not null,
  name text not null,
  category text not null check (category in ('top','bottom','shoes','jacket','accessory','jewelry')),
  front_image_url text not null,
  back_image_url text,
  processed_image_url text,
  size text,
  color_tags text[] default '{}',
  created_at timestamptz default now()
);

-- Outfits
create table public.outfits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade not null,
  name text,
  try_on_image_url text not null,
  garment_ids uuid[] not null default '{}',
  is_current boolean default false,
  created_at timestamptz default now()
);

-- Outfit likes
create table public.outfit_likes (
  id uuid primary key default gen_random_uuid(),
  outfit_id uuid references public.outfits(id) on delete cascade not null,
  user_id uuid references public.users(id) on delete cascade not null,
  created_at timestamptz default now(),
  unique(outfit_id, user_id)
);

-- Outfit comments
create table public.outfit_comments (
  id uuid primary key default gen_random_uuid(),
  outfit_id uuid references public.outfits(id) on delete cascade not null,
  user_id uuid references public.users(id) on delete cascade not null,
  body text not null,
  created_at timestamptz default now()
);

-- Friendships
create table public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid references public.users(id) on delete cascade not null,
  addressee_id uuid references public.users(id) on delete cascade not null,
  status text default 'pending' check (status in ('pending','accepted','blocked')),
  created_at timestamptz default now(),
  unique(requester_id, addressee_id)
);

-- Row Level Security
alter table public.users enable row level security;
alter table public.garments enable row level security;
alter table public.outfits enable row level security;
alter table public.outfit_likes enable row level security;
alter table public.outfit_comments enable row level security;
alter table public.friendships enable row level security;

-- Users: own profile + friends can view
create policy "users_own" on public.users for all using (auth.uid() = id);
create policy "users_friends_view" on public.users for select using (
  exists (
    select 1 from public.friendships
    where status = 'accepted'
    and ((requester_id = auth.uid() and addressee_id = id)
      or (addressee_id = auth.uid() and requester_id = id))
  )
);

-- Garments: own + friends can view
create policy "garments_own" on public.garments for all using (auth.uid() = user_id);
create policy "garments_friends_view" on public.garments for select using (
  exists (
    select 1 from public.friendships
    where status = 'accepted'
    and ((requester_id = auth.uid() and addressee_id = user_id)
      or (addressee_id = auth.uid() and requester_id = user_id))
  )
);

-- Outfits: own + friends can view current outfit
create policy "outfits_own" on public.outfits for all using (auth.uid() = user_id);
create policy "outfits_friends_current" on public.outfits for select using (
  is_current = true and exists (
    select 1 from public.friendships
    where status = 'accepted'
    and ((requester_id = auth.uid() and addressee_id = user_id)
      or (addressee_id = auth.uid() and requester_id = user_id))
  )
);

-- Likes: authenticated users can like; anyone can read
create policy "likes_insert" on public.outfit_likes for insert with check (auth.uid() = user_id);
create policy "likes_delete" on public.outfit_likes for delete using (auth.uid() = user_id);
create policy "likes_select" on public.outfit_likes for select using (true);

-- Comments: authenticated users can post; own can delete; anyone can read
create policy "comments_insert" on public.outfit_comments for insert with check (auth.uid() = user_id);
create policy "comments_delete" on public.outfit_comments for delete using (auth.uid() = user_id);
create policy "comments_select" on public.outfit_comments for select using (true);

-- Friendships
create policy "friendships_select" on public.friendships for select
  using (auth.uid() = requester_id or auth.uid() = addressee_id);
create policy "friendships_insert" on public.friendships for insert
  with check (auth.uid() = requester_id);
create policy "friendships_update" on public.friendships for update
  using (auth.uid() = addressee_id);
create policy "friendships_delete" on public.friendships for delete
  using (auth.uid() = requester_id or auth.uid() = addressee_id);

-- Storage buckets (run in Supabase SQL editor after creating project)
-- insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true);
-- insert into storage.buckets (id, name, public) values ('garments', 'garments', true);
-- insert into storage.buckets (id, name, public) values ('outfits', 'outfits', true);

-- Storage policies
-- create policy "avatars_public_read" on storage.objects for select using (bucket_id = 'avatars');
-- create policy "avatars_auth_write" on storage.objects for insert with check (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);
-- create policy "garments_public_read" on storage.objects for select using (bucket_id = 'garments');
-- create policy "garments_auth_write" on storage.objects for insert with check (bucket_id = 'garments' and auth.uid()::text = (storage.foldername(name))[1]);
-- create policy "outfits_public_read" on storage.objects for select using (bucket_id = 'outfits');
-- create policy "outfits_auth_write" on storage.objects for insert with check (bucket_id = 'outfits' and auth.uid()::text = (storage.foldername(name))[1]);
