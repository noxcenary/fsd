create table ngos (
  id serial primary key,
  name text not null,
  email text unique not null,
  password_hash text not null,
  registration_no text unique not null,
  darpan_id text,
  city text not null,
  role text not null default 'ngo',
  status text not null default 'pending'
);
create table resources (
  id serial primary key,
  owner_id int not null references ngos(id),
  title text not null,
  category text not null,
  quantity int not null check (quantity > 0),
  pickup_location text not null,
  expiry_date date,
  status text not null default 'available',
  claimed_by int references ngos(id)
);
alter table ngos enable row level security;
alter table resources enable row level security;
alter table needs add column ngo_id int references ngos(id);
alter table needs add column status text not null default 'open';