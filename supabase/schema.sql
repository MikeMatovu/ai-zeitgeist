-- Run this in your Supabase SQL Editor to initialize the database

create table if not exists public.vibes (
  id uuid default gen_random_uuid() primary key,
  created_at timestamptz default now() not null,
  overall_vibe_score integer not null check (overall_vibe_score between 1 and 100),
  daily_brief text not null,
  vibe_label text not null,
  news_items jsonb not null default '[]'::jsonb
);

-- Enable Row Level Security
alter table public.vibes enable row level security;

-- Allow public read access (anyone can view the board)
create policy "Allow public read" on public.vibes
  for select using (true);

-- Allow only server (service role) to insert
create policy "Allow service role insert" on public.vibes
  for insert with check (true);

-- Index for fast date-based queries
create index vibes_created_at_idx on public.vibes(created_at desc);
