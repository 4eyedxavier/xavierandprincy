-- Optional. Public can only read published rows; you edit in the Supabase dashboard.
create table entries (id text primary key default gen_random_uuid()::text, title text not null default '', date date,
  description text default '', type text not null default 'story' check (type in ('story','photo','letter')),
  images jsonb not null default '[]', sort_order double precision not null default extract(epoch from now()), published boolean not null default false);
create table songs (id text primary key default gen_random_uuid()::text, collection text not null check (collection in ('princy','xavier')),
  title text not null default '', artist text default '', note text default '', url text default '', art text default '',
  sort_order double precision not null default extract(epoch from now()), published boolean not null default false);
alter table entries enable row level security;
alter table songs enable row level security;
create policy "read published" on entries for select using (published);
create policy "read published" on songs for select using (published);
insert into storage.buckets (id, name, public) values ('media','media',true);
