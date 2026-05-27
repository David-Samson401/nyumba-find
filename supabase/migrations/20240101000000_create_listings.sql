-- NyumbaFind: listings table
-- Run this migration in the Supabase SQL editor or via the Supabase CLI:
--   supabase db push  (after linking your project with `supabase link`)

create table if not exists listings (
  id                 uuid        primary key default gen_random_uuid(),
  title              text        not null,
  price              integer     not null,           -- monthly rent in KES
  location           text        not null,
  water_availability text        not null
                                 check (water_availability in ('constant', 'intermittent', 'none')),
  bedrooms           integer     not null,
  created_at         timestamptz not null default now()
);

-- Optional: enable Row-Level Security (recommended for production)
-- alter table listings enable row level security;

-- Optional: allow anonymous inserts while the app has no auth layer yet
-- create policy "Anyone can insert listings"
--   on listings for insert
--   with check (true);

-- Optional: allow anonymous reads
-- create policy "Anyone can read listings"
--   on listings for select
--   using (true);
