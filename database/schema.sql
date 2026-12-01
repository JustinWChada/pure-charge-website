-- PureCharge Climate Systems - PostgreSQL schema
-- Full content CMS backing the PureCharge website.

create table if not exists settings (
  key   text primary key,
  value text not null default ''
);

create table if not exists page_headers (
  path    text primary key,
  eyebrow text not null default '',
  title   text not null default '',
  text    text not null default ''
);

create table if not exists services (
  id          serial primary key,
  number      text not null default '',
  label       text not null default '',
  title       text not null default '',
  description text not null default '',
  detail      text not null default '',
  image_url   text not null default '',
  icon        text not null default 'wind',
  sort_order  integer not null default 0,
  active      boolean not null default true
);

create table if not exists brands (
  id          serial primary key,
  name        text not null default '',
  label       text not null default '',
  description text not null default '',
  badge       text not null default '',
  icon_text   text not null default '',
  sort_order  integer not null default 0,
  active      boolean not null default true
);

create table if not exists equipment (
  id         serial primary key,
  capacity   text not null default '',
  price      integer not null default 0,
  room       text not null default '',
  features   text[] not null default '{}',
  popular    boolean not null default false,
  sort_order integer not null default 0,
  active     boolean not null default true
);

create table if not exists gallery (
  id         serial primary key,
  location   text not null default '',
  unit       text not null default '',
  image_url  text not null default '',
  alt        text not null default '',
  sort_order integer not null default 0,
  active     boolean not null default true
);

create table if not exists testimonials (
  id         serial primary key,
  quote      text not null default '',
  initials   text not null default '',
  name       text not null default '',
  area       text not null default '',
  sort_order integer not null default 0,
  active     boolean not null default true
);

create table if not exists customer_reviews (
  id          serial primary key,
  name        text not null,
  area        text not null default '',
  service     text not null default '',
  rating      smallint not null default 5 check (rating between 1 and 5),
  review      text not null,
  status      text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at  timestamptz not null default now(),
  reviewed_at timestamptz
);

create index if not exists customer_reviews_status_created_idx
  on customer_reviews (status, created_at desc);

create table if not exists trust_reasons (
  id          serial primary key,
  title       text not null default '',
  description text not null default '',
  icon        text not null default 'shield-check',
  sort_order  integer not null default 0,
  active      boolean not null default true
);

create table if not exists quote_requests (
  id         serial primary key,
  name       text not null,
  phone      text not null,
  area       text not null,
  service    text not null default '',
  brand      text not null default '',
  capacity   text not null default '',
  notes      text not null default '',
  status     text not null default 'new',
  created_at timestamptz not null default now()
);

create table if not exists admin_users (
  id            serial primary key,
  email         text not null unique,
  password_hash text not null,
  created_at    timestamptz not null default now()
);
