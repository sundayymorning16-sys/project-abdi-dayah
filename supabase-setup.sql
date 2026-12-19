-- Abdi & Nur — Supabase setup
-- Jalankan seluruh script ini di Supabase SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.site_settings (id uuid primary key default gen_random_uuid(), music_url text, updated_at timestamptz default now());
create table if not exists public.stories (id uuid primary key default gen_random_uuid(), slug text unique not null, content text not null, updated_at timestamptz default now());
create table if not exists public.timeline (id uuid primary key default gen_random_uuid(), event_date text, title text not null, description text, created_at timestamptz default now());
create table if not exists public.albums (id uuid primary key default gen_random_uuid(), title text not null, album_date text, description text, cover_url text, sort_order int default 0, created_at timestamptz default now());
create table if not exists public.album_media (id uuid primary key default gen_random_uuid(), album_id uuid not null references public.albums(id) on delete cascade, file_url text not null, media_type text not null default 'image' check(media_type in ('image','video')), caption text, sort_order int default 0, created_at timestamptz default now());
create table if not exists public.letters (id uuid primary key default gen_random_uuid(), content text not null, signature text default 'Abdi', created_at timestamptz default now());
create table if not exists public.bucket_items (id uuid primary key default gen_random_uuid(), item text not null, completed boolean default false, sort_order int default 0, created_at timestamptz default now());
alter table public.site_settings enable row level security;
alter table public.stories enable row level security;
alter table public.timeline enable row level security;
alter table public.albums enable row level security;
alter table public.album_media enable row level security;
alter table public.letters enable row level security;
alter table public.bucket_items enable row level security;
-- Public may read; only signed-in admins may write.
do $$ declare t text; begin foreach t in array array['site_settings','stories','timeline','albums','album_media','letters','bucket_items'] loop
 execute format('drop policy if exists "Public read %1$s" on public.%1$I',t);
 execute format('create policy "Public read %1$s" on public.%1$I for select to anon, authenticated using (true)',t);
 execute format('drop policy if exists "Admin insert %1$s" on public.%1$I',t);
 execute format('create policy "Admin insert %1$s" on public.%1$I for insert to authenticated with check (true)',t);
 execute format('drop policy if exists "Admin update %1$s" on public.%1$I',t);
 execute format('create policy "Admin update %1$s" on public.%1$I for update to authenticated using (true) with check (true)',t);
 execute format('drop policy if exists "Admin delete %1$s" on public.%1$I',t);
 execute format('create policy "Admin delete %1$s" on public.%1$I for delete to authenticated using (true)',t);
end loop; end $$;
-- Public media bucket. Upload/update/delete require authenticated admin.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('memories','memories',true,524288000,array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','audio/mpeg','audio/mp4','audio/wav','audio/ogg'])
on conflict (id) do update set public=true,file_size_limit=524288000;
drop policy if exists "Public read memories" on storage.objects;
create policy "Public read memories" on storage.objects for select to anon,authenticated using (bucket_id='memories');
drop policy if exists "Admin upload memories" on storage.objects;
create policy "Admin upload memories" on storage.objects for insert to authenticated with check (bucket_id='memories');
drop policy if exists "Admin update memories" on storage.objects;
create policy "Admin update memories" on storage.objects for update to authenticated using (bucket_id='memories') with check (bucket_id='memories');
drop policy if exists "Admin delete memories" on storage.objects;
create policy "Admin delete memories" on storage.objects for delete to authenticated using (bucket_id='memories');
-- Optional starter content
insert into public.stories(slug,content) values ('beginning','<p>Di suatu malam, di bawah langit yang menjadi saksi sebuah acara api unggun, aku menemukan sosok yang begitu indah, seolah semesta sengaja menghadirkan seorang bidadari di hadapanku.</p><p>Senyumnya, wajahnya, dan segala keindahan yang terpancar darinya seketika membuat hatiku jatuh cinta pada pandangan pertama. Bahkan hujan yang turun malam itu seolah tak ingin membiarkanku hanya menjadi seorang pengagum dari kejauhan. Rintiknya terus mendesakku untuk melangkah, memberanikan diri, dan mengenalnya lebih jauh.</p><p>Tanpa kusadari, malam itu menjadi awal dari sebuah kisah yang tak pernah kubayangkan sebelumnya.</p>') on conflict(slug) do nothing;
insert into public.site_settings default values;
