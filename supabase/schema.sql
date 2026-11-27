-- Run in the Supabase SQL Editor. Seed rows keep any existing admin edits.
begin;

create table if not exists public.site_settings (
  id smallint primary key default 1 check (id = 1),
  email text not null default '' check (char_length(email) <= 254),
  phone text not null default '' check (char_length(phone) <= 32),
  whatsapp_number text not null default '' check (whatsapp_number = '' or whatsapp_number ~ '^[1-9][0-9]{6,14}$'),
  instagram_handle text not null default '' check (instagram_handle = '' or instagram_handle ~ '^[A-Za-z0-9_.]{1,30}$'),
  location_en text not null default '' check (char_length(location_en) <= 160),
  location_bn text not null default '' check (char_length(location_bn) <= 160)
);

create table if not exists public.services (
  id text primary key check (id ~ '^[a-z0-9-]{1,80}$'),
  pillar text not null check (pillar in ('cinema', 'digital', 'venue', 'decor', 'catering', 'rituals')),
  title_en text not null default '' check (char_length(title_en) <= 160),
  title_bn text not null default '' check (char_length(title_bn) <= 160),
  description_en text not null default '' check (char_length(description_en) <= 1200),
  description_bn text not null default '' check (char_length(description_bn) <= 1200),
  price_min integer not null check (price_min between 0 and 10000000),
  price_max integer not null check (price_max between price_min and 10000000),
  pricing_unit text not null default 'flat' check (pricing_unit in ('flat', 'day', 'guest_day')),
  active boolean not null default true,
  sort_order integer not null default 0,
  check (length(btrim(title_en)) > 0 or length(btrim(title_bn)) > 0)
);

create table if not exists public.gallery_items (
  id text primary key check (id ~ '^[a-z0-9-]{1,80}$'),
  title_en text not null default '' check (char_length(title_en) <= 160),
  title_bn text not null default '' check (char_length(title_bn) <= 160),
  description_en text not null default '' check (char_length(description_en) <= 1200),
  description_bn text not null default '' check (char_length(description_bn) <= 1200),
  category text not null check (category in ('wedding', 'decor', 'destination', 'film')),
  location_en text not null default '' check (char_length(location_en) <= 160),
  location_bn text not null default '' check (char_length(location_bn) <= 160),
  image_url text not null check (char_length(image_url) <= 2048 and image_url ~ '^(https://|/media/)'),
  embed_url text check (char_length(embed_url) <= 2048 and embed_url ~ '^https://'),
  published boolean not null default true,
  sort_order integer not null default 0,
  check (length(btrim(title_en)) > 0 or length(btrim(title_bn)) > 0)
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  request_type text not null check (request_type in ('quote', 'call')),
  language text not null check (language in ('en', 'bn')),
  event_type text not null check (event_type in ('bengaliWedding', 'destinationWedding', 'reception', 'holud', 'other')),
  event_days integer not null check (event_days between 1 and 14),
  guest_count integer not null check (guest_count between 1 and 5000),
  selected_services jsonb not null default '[]'::jsonb check (
    case when jsonb_typeof(selected_services) = 'array'
      then jsonb_array_length(selected_services) <= 60 and octet_length(selected_services::text) <= 65536
      else false
    end
  ),
  estimate_min bigint check (estimate_min >= 0),
  estimate_max bigint check (estimate_max between estimate_min and 42000000000000),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  email text check (char_length(email) <= 254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+$'),
  phone text check (char_length(phone) <= 32 and phone ~ '^[+0-9 ().-]+$' and regexp_replace(phone, '[^0-9]', '', 'g') ~ '^[0-9]{7,15}$'),
  notes text not null default '' check (char_length(notes) <= 1500),
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  check (email is not null or phone is not null),
  check (
    (request_type = 'quote' and estimate_min is not null and estimate_max is not null and jsonb_array_length(selected_services) > 0)
    or (request_type = 'call' and estimate_min is null and estimate_max is null)
  )
);

create index if not exists leads_created_id_idx on public.leads (created_at desc, id desc);

-- Build a trusted price snapshot from the public catalog at submission time.
create or replace function public.snapshot_lead_services()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  requested_count integer;
  matched_count integer;
  lower_total bigint;
  upper_total bigint;
  snapshot jsonb;
begin
  if jsonb_typeof(new.selected_services) <> 'array'
    or octet_length(new.selected_services::text) > 65536 then
    raise exception 'Invalid service selection' using errcode = '23514';
  end if;
  requested_count := jsonb_array_length(new.selected_services);
  if requested_count > 60 then
    raise exception 'Too many services' using errcode = '23514';
  end if;

  select count(*),
    coalesce(sum(s.price_min::bigint * q.quantity), 0),
    coalesce(sum(s.price_max::bigint * q.quantity), 0),
    coalesce(jsonb_agg(to_jsonb(s) - 'active' - 'sort_order' - 'description_en' - 'description_bn'
      order by s.sort_order, s.id), '[]'::jsonb)
  into matched_count, lower_total, upper_total, snapshot
  from public.services s
  cross join lateral (
    select case s.pricing_unit
      when 'day' then new.event_days::bigint
      when 'guest_day' then new.event_days::bigint * new.guest_count
      else 1::bigint
    end as quantity
  ) q
  where s.active and s.id in (select entry ->> 'id' from jsonb_array_elements(new.selected_services) entry);

  if matched_count <> requested_count or (new.request_type = 'quote' and (
    new.estimate_min is distinct from lower_total or new.estimate_max is distinct from upper_total
  )) then
    raise exception 'Service selection or estimate changed' using errcode = 'P0001';
  end if;
  new.selected_services := snapshot;
  return new;
end
$$;

revoke all on function public.snapshot_lead_services() from public, anon, authenticated;
drop trigger if exists snapshot_lead_services on public.leads;
create trigger snapshot_lead_services before insert on public.leads
  for each row execute function public.snapshot_lead_services();

alter table public.site_settings enable row level security;
alter table public.services enable row level security;
alter table public.gallery_items enable row level security;
alter table public.leads enable row level security;

-- Trusted role claims are set in Auth app_metadata by the project owner.
create or replace function public.is_studio_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role' = 'admin', false)
$$;

revoke all on function public.is_studio_admin() from public, anon, authenticated;
grant execute on function public.is_studio_admin() to authenticated;

revoke all on public.site_settings, public.services, public.gallery_items, public.leads from public, anon, authenticated;
grant select on public.site_settings, public.services, public.gallery_items to anon, authenticated;
grant insert, update, delete on public.site_settings, public.services, public.gallery_items to authenticated;
grant insert (id, request_type, language, event_type, event_days, guest_count, selected_services,
  estimate_min, estimate_max, name, email, phone, notes) on public.leads to anon, authenticated;
grant select, delete on public.leads to authenticated;
grant update (status) on public.leads to authenticated;

drop policy if exists settings_public_read on public.site_settings;
create policy settings_public_read on public.site_settings for select to anon, authenticated using (true);
drop policy if exists settings_admin_manage on public.site_settings;
create policy settings_admin_manage on public.site_settings for all to authenticated
  using ((select public.is_studio_admin())) with check ((select public.is_studio_admin()));

drop policy if exists services_public_read on public.services;
create policy services_public_read on public.services for select to anon, authenticated using (active);
drop policy if exists services_admin_manage on public.services;
create policy services_admin_manage on public.services for all to authenticated
  using ((select public.is_studio_admin())) with check ((select public.is_studio_admin()));

drop policy if exists gallery_public_read on public.gallery_items;
create policy gallery_public_read on public.gallery_items for select to anon, authenticated using (published);
drop policy if exists gallery_admin_manage on public.gallery_items;
create policy gallery_admin_manage on public.gallery_items for all to authenticated
  using ((select public.is_studio_admin())) with check ((select public.is_studio_admin()));

drop policy if exists leads_public_insert on public.leads;
create policy leads_public_insert on public.leads for insert to anon, authenticated with check (status = 'new');
drop policy if exists leads_admin_read on public.leads;
create policy leads_admin_read on public.leads for select to authenticated using ((select public.is_studio_admin()));
drop policy if exists leads_admin_update on public.leads;
create policy leads_admin_update on public.leads for update to authenticated
  using ((select public.is_studio_admin())) with check ((select public.is_studio_admin()));
drop policy if exists leads_admin_delete on public.leads;
create policy leads_admin_delete on public.leads for delete to authenticated using ((select public.is_studio_admin()));

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
    and not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'leads'
    ) then
    alter publication supabase_realtime add table public.leads;
  end if;
end
$$;

insert into public.site_settings (id, email, phone, whatsapp_number, instagram_handle, location_en, location_bn) values
  (1, '', '', '', '', 'Kolkata, West Bengal & Odisha', 'কলকাতা, পশ্চিমবঙ্গ ও ওড়িশা')
on conflict (id) do nothing;

insert into public.services (id, pillar, title_en, title_bn, description_en, description_bn, price_min, price_max, pricing_unit, active, sort_order) values
  ('candid-photo', 'cinema', 'Candid Photography', 'ক্যান্ডিড ফটোগ্রাফি', 'Unposed moments from the rituals to the dance floor.', 'আচার থেকে নাচের আসর, সব স্বতঃস্ফূর্ত মুহূর্তের ছবি।', 18000, 28000, 'day', true, 110),
  ('traditional-photo', 'cinema', 'Traditional Photography', 'ট্র্যাডিশনাল ফটোগ্রাফি', 'Family portraits and complete ritual coverage.', 'পরিবারের প্রতিকৃতি ও সমস্ত আচার-অনুষ্ঠানের ছবি।', 10000, 16000, 'day', true, 120),
  ('cinematic-film', 'cinema', 'Cinematic Film', 'সিনেম্যাটিক ফিল্ম', 'A wedding film woven from vows, voices and rituals.', 'মন্ত্র, আপনজনের কথা ও আচার নিয়ে বিয়ের চলচ্চিত্র।', 28000, 45000, 'day', true, 130),
  ('drone', 'cinema', 'Drone Coverage', 'ড্রোন কভারেজ', 'Aerial views where venue permissions allow.', 'ভেন্যুর অনুমতি সাপেক্ষে আকাশ থেকে ধারণ করা দৃশ্য।', 9000, 16000, 'day', true, 140),
  ('same-day-reel', 'cinema', 'Same-Day Edit Reel', 'একই দিনে এডিট করা রিল', 'A highlight reel ready during the celebration.', 'অনুষ্ঠানের দিনেই তৈরি হয়ে যাবে স্মরণের ছোট্ট রিল।', 12000, 20000, 'flat', true, 150),
  ('pre-wedding', 'cinema', 'Pre-Wedding Shoot', 'প্রি-ওয়েডিং শুট', 'A relaxed portrait session before the wedding.', 'বিয়ের আগে পছন্দের জায়গায় স্বচ্ছন্দ এক ফটোসেশন।', 22000, 38000, 'flat', true, 160),
  ('microsite', 'digital', 'Interactive Wedding Microsite', 'ইন্টার‌্যাক্টিভ বিয়ের ওয়েবসাইট', 'A custom wedding site with schedule, travel details and RSVPs.', 'বিয়ের নির্ঘণ্ট, যাতায়াতের তথ্য ও উপস্থিতি জানানোর সুবিধাসহ নিজস্ব সাইট।', 18000, 35000, 'flat', true, 210),
  ('e-card', 'digital', 'Animated Video E-Card', 'অ্যানিমেটেড ভিডিও আমন্ত্রণপত্র', 'A short animated invitation styled to your event.', 'আপনার অনুষ্ঠানের সাজের সঙ্গে মিলিয়ে ছোট্ট অ্যানিমেটেড আমন্ত্রণ।', 4500, 9000, 'flat', true, 220),
  ('save-date', 'digital', 'Digital Save-the-Date', 'ডিজিটাল সেভ-দ্য-ডেট', 'A shareable announcement for your wedding date.', 'সহজেই পাঠানো যায় এমন বিয়ের তারিখের ঘোষণা।', 2500, 5500, 'flat', true, 230),
  ('venue-search', 'venue', 'Banquet, Rajbari & Resort Shortlisting', 'ব্যাঙ্কোয়েট, রাজবাড়ি ও রিসর্ট বাছাই', 'Venue shortlisting, visits and contract negotiation.', 'ভেন্যু বাছাই, পরিদর্শন ও চুক্তির দরদাম।', 15000, 30000, 'flat', true, 310),
  ('guest-logistics', 'venue', 'Guest Stay & Logistics', 'অতিথিদের থাকা ও যাতায়াত', 'Room blocks, arrivals and local transfers coordination.', 'ঘর সংরক্ষণ, অতিথিদের আগমন ও স্থানীয় গাড়ির সমন্বয়।', 16000, 32000, 'day', true, 320),
  ('mandap', 'decor', 'Biye Mandap & Chadnatola', 'বিয়ের মণ্ডপ ও ছাদনাতলা', 'A ceremony setting with flowers, fabric and ritual details.', 'ফুল, কাপড় ও আচারের উপকরণে সাজানো বিয়ের আসর।', 42000, 85000, 'flat', true, 410),
  ('reception', 'decor', 'Reception Stage & Lighting', 'রিসেপশন মঞ্চ ও আলো', 'Stage design and layered lighting for the reception.', 'বউভাত বা রিসেপশনের জন্য মঞ্চ ও আলোর সাজ।', 46000, 95000, 'flat', true, 420),
  ('holud', 'decor', 'Gaye Holud Marigold & Banana Leaf Theme', 'গাঁদা ও কলাপাতায় গায়ে হলুদ', 'Marigold strings, banana leaves and an intimate ceremony backdrop.', 'গাঁদার মালা ও কলাপাতায় ঘরোয়া হলুদের আসর।', 22000, 45000, 'flat', true, 430),
  ('alpona', 'decor', 'Alpona & Entrance Styling', 'আলপনা ও প্রবেশপথের সাজ', 'Hand-drawn alpona, lamps and a welcoming entrance.', 'হাতে আঁকা আলপনা, প্রদীপ ও অতিথিদের জন্য সাজানো প্রবেশপথ।', 8500, 18000, 'flat', true, 440),
  ('bhuri-bhoj', 'catering', 'Bengali Bhuri Bhoj', 'বাঙালি ভুরিভোজ', 'A Bengali feast with seasonal fish, pulao and mishti.', 'মরশুমি মাছ, পোলাও আর মিষ্টির বাঙালি ভোজ।', 950, 1550, 'guest_day', true, 510),
  ('buffet', 'catering', 'Multi-Cuisine Buffet', 'মাল্টি-কুইজিন বুফে', 'A buffet spanning regional and international favourites.', 'দেশি-বিদেশি পছন্দের খাবারে সাজানো বুফে।', 1150, 1900, 'guest_day', true, 520),
  ('live-counters', 'catering', 'Live Chaat, Mocktail & Mishti Counters', 'লাইভ চাট, মকটেল ও মিষ্টির কাউন্টার', 'Made-to-order snacks, drinks and sweets.', 'অর্ডার অনুযায়ী তৈরি চাট, পানীয় ও মিষ্টি।', 220, 420, 'guest_day', true, 530),
  ('artists', 'rituals', 'Shehnai, Dhak & Folk Artists', 'শেহনাই, ঢাক ও লোকশিল্পী', 'Live performers for welcomes, processions and rituals.', 'অভ্যর্থনা, শোভাযাত্রা ও আচারের জন্য সরাসরি পরিবেশনা।', 12000, 28000, 'day', true, 610),
  ('makeup', 'rituals', 'Makeup Artist Coordination', 'মেকআপ শিল্পীর সমন্বয়', 'Artist shortlisting and schedule coordination for the wedding party.', 'বিয়ের জন্য মেকআপ শিল্পী বাছাই ও সময়সূচির সমন্বয়।', 6500, 14000, 'flat', true, 620),
  ('purohit', 'rituals', 'Purohit & Ritual Samagri', 'পুরোহিত ও পূজার সামগ্রী', 'A purohit and the agreed supplies for your family rituals.', 'পারিবারিক আচার অনুযায়ী পুরোহিত ও নির্ধারিত পূজার সামগ্রী।', 8500, 18000, 'flat', true, 630),
  ('event-manager', 'rituals', 'Full Day-Of Event Manager', 'সারাদিনের ইভেন্ট ম্যানেজার', 'On-site management of vendors, cues and the day’s timeline.', 'ভেন্ডর, সংকেত ও দিনের সময়সূচির সরাসরি ব্যবস্থাপনা।', 18000, 35000, 'day', true, 640)
on conflict (id) do nothing;

insert into public.gallery_items (id, title_en, title_bn, description_en, description_bn, category, location_en, location_bn, image_url, embed_url, published, sort_order) values
  ('rajbari-wedding', 'A Rajbari Wedding', 'রাজবাড়ির বিয়ে', 'An evening of sindoor red, heirloom Banarasi and candlelight in North Kolkata.', 'উত্তর কলকাতায় সিঁদুর লাল, সাবেকি বেনারসি আর প্রদীপের আলোয় এক সন্ধ্যা।', 'wedding', 'North Kolkata', 'উত্তর কলকাতা', '/media/rajbari-wedding.webp', null, true, 10),
  ('gaye-holud', 'Marigold Mornings', 'গাঁদা ফুলের সকাল', 'Gaye holud in a courtyard dressed with genda, banana leaves and brass.', 'গাঁদা, কলাপাতা ও পিতলের পাত্রে সাজানো উঠোনে গায়ে হলুদ।', 'decor', 'West Bengal', 'পশ্চিমবঙ্গ', '/media/gaye-holud.webp', null, true, 20),
  ('odisha-coast', 'Vows by the Sea', 'সমুদ্রের ধারে অঙ্গীকার', 'A quiet coastal mandap with ivory flowers and a view of the Bay of Bengal.', 'সাদা ফুলে সাজানো শান্ত উপকূলের মণ্ডপ, সামনে বঙ্গোপসাগর।', 'destination', 'Odisha coast', 'ওড়িশার উপকূল', '/media/odisha-coast.webp', null, true, 30)
on conflict (id) do nothing;

-- Optional film draft. Replace the illustrative video and cover before publishing.
insert into public.gallery_items
  (id, title_en, title_bn, description_en, description_bn, category, image_url, embed_url, published, sort_order)
values
  ('sample-film', 'Wedding Film Preview', 'বিয়ের চলচ্চিত্রের নমুনা',
    'Replace this sample link with a public wedding film or reel.', 'এই লিঙ্কের বদলে প্রকাশ্য বিয়ের চলচ্চিত্র বা রিলের লিঙ্ক দিন।',
    'film', '/media/bengali-wedding.webp', 'https://www.youtube.com/embed/M7lc1UVf-VE', false, 40)
on conflict (id) do nothing;

commit;
