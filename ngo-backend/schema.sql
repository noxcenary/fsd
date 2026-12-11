-- NGO ReSource database schema (Supabase / PostgreSQL).
-- Safe to run more than once: every object uses IF NOT EXISTS.
-- Apply with: python -m scripts.init_db  (from ngo-backend/)

create table if not exists ngos (
  id serial primary key,
  name text not null,
  email text unique not null,
  password_hash text not null,
  registration_no text unique not null,
  darpan_id text,
  phone text,
  city text not null,
  role text not null default 'ngo',
  status text not null default 'pending'
);

create table if not exists resources (
  id serial primary key,
  owner_id int not null references ngos(id),
  title text not null,
  category text not null,
  quantity int not null check (quantity > 0),
  pickup_location text not null,
  expiry_date date,
  status text not null default 'available',
  claimed_by int references ngos(id),
  owner_completed boolean not null default false,
  claimer_completed boolean not null default false
);

create table if not exists needs (
  id serial primary key,
  ngo_id int references ngos(id),
  ngo_name text not null,
  item text not null,
  category text not null,
  quantity int,
  urgency text not null default 'medium',
  city text,
  source_url text,
  is_demo boolean not null default false,
  status text not null default 'open'
);

create table if not exists documents (
  id serial primary key,
  ngo_id int not null references ngos(id),
  doc_type text not null,
  filename text not null,
  content bytea not null,
  uploaded_at timestamptz default now(),
  unique (ngo_id, doc_type)
);

create index if not exists resources_owner_id_idx on resources (owner_id);
create index if not exists resources_status_idx on resources (status);
create index if not exists resources_claimed_by_idx on resources (claimed_by);
create index if not exists needs_ngo_id_idx on needs (ngo_id);
create index if not exists needs_status_idx on needs (status);
create index if not exists needs_category_idx on needs (category);
create index if not exists documents_ngo_id_idx on documents (ngo_id);

-- Backfill new columns when applying schema.sql to an existing database.
alter table ngos add column if not exists phone text;
alter table resources add column if not exists owner_completed boolean not null default false;
alter table resources add column if not exists claimer_completed boolean not null default false;

-- The API connects as the database owner, so RLS does not block it. These
-- settings prevent direct anon-key access if the Supabase project is ever
-- exposed to the browser.
alter table ngos enable row level security;
alter table resources enable row level security;
alter table needs enable row level security;
alter table documents enable row level security;
