-- =====================================================================
-- Petal & Post: database setup (Phase 4)
--
-- How to run it: Supabase Dashboard → SQL Editor → New query → paste this
-- whole file → Run. It is safe to run on a brand-new project.
--
-- What it creates
--   profiles         one row per person (username, display name)
--   flowers          the 12 flowers and their meanings (public reference data)
--   bouquets         every bouquet: the arrangement, the letter, who sent it
--   saved_bouquets   bouquets someone kept in their garden, with a note
--
-- How it is protected
--   1. GRANTs decide which tables the website can reach at all.
--      (New Supabase projects don't expose tables until you grant them.)
--   2. Row Level Security (RLS) decides WHICH ROWS each person can reach.
--      Every table has RLS switched on; without a matching policy, nothing
--      gets through, even with a valid key.
--   3. CHECK constraints reject bad data even if someone bypasses the app.
-- =====================================================================


-- ---------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------

create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  username     text not null unique
               constraint username_format check (username ~ '^[a-z0-9_]{3,20}$'),
  display_name text constraint display_name_length check (char_length(display_name) <= 50),
  avatar_url   text constraint avatar_url_length check (char_length(avatar_url) <= 500),
  created_at   timestamptz not null default now()
);

comment on table public.profiles is 'Public-facing details for each account. Created automatically on sign-up.';

-- When someone signs up, Supabase adds a row to auth.users. This trigger
-- copies the username they chose (sent as sign-up metadata) into profiles.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    lower(new.raw_user_meta_data ->> 'username'),
    nullif(trim(new.raw_user_meta_data ->> 'display_name'), '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Lets the sign-up form check a username before the account exists.
-- It answers only true/false, so it can't be used to list people.
create function public.username_available(candidate text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select candidate ~ '^[a-z0-9_]{3,20}$'
     and not exists (select 1 from public.profiles where username = candidate);
$$;


-- ---------------------------------------------------------------------
-- flowers (reference data, readable by everyone)
-- ---------------------------------------------------------------------

create table public.flowers (
  id        text primary key,
  name      text not null,
  meaning   text not null,
  image_url text,
  category  text not null
);

insert into public.flowers (id, name, meaning, category) values
  ('rose',        'Rose',           'Love, in all its quiet and loud forms.',                'love'),
  ('tulip',       'Tulip',          'Uncomplicated, open-hearted affection.',                'love'),
  ('sunflower',   'Sunflower',      'Loyalty, and turning towards the people who warm you.', 'joy'),
  ('daisy',       'Daisy',          'Innocence, cheer, and loyal friendship.',               'friendship'),
  ('peony',       'Peony',          'A happy life and good fortune to come.',                'joy'),
  ('lily',        'Lily',           'Renewal, and a fresh page.',                            'calm'),
  ('lavender',    'Lavender',       'Devotion, calm, and a deep breath.',                    'calm'),
  ('cherry',      'Cherry blossom', 'The beauty of moments that do not last.',               'remembrance'),
  ('forgetmenot', 'Forget-me-not',  'Remembrance. I will hold on to this.',                  'remembrance'),
  ('babysbreath', 'Baby''s breath', 'Everlasting, sincere affection.',                       'love'),
  ('hydrangea',   'Hydrangea',      'Heartfelt gratitude for being understood.',             'gratitude'),
  ('carnation',   'Carnation',      'Admiration that has lasted a long time.',               'gratitude');


-- ---------------------------------------------------------------------
-- bouquets
-- ---------------------------------------------------------------------
-- A bouquet starts as a draft (sent_at is empty) that only its maker can see.
-- Sending (Phase 5) sets recipient_id and sent_at.

create table public.bouquets (
  id               uuid primary key default gen_random_uuid(),
  sender_id        uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  recipient_id     uuid references public.profiles (id) on delete set null,
  title            text constraint title_length check (char_length(title) between 1 and 60),
  flower_data      jsonb not null,  -- the stems: [{ id, type, variant, x, y, rotation, scale }]
  wrapping_data    jsonb not null,  -- { paper, ribbon: { style, color } }
  letter_data      jsonb,           -- how the letter looks: { theme, paper, font, stamp, seal, corners, recipient }
  message          text constraint message_length check (char_length(message) <= 1000),
  sender_signature text constraint signature_length check (char_length(sender_signature) <= 40),
  is_anonymous     boolean not null default false,
  is_opened        boolean not null default false,
  share_token      uuid not null unique default gen_random_uuid(), -- for private links (Phase 5)
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  sent_at          timestamptz,
  scheduled_at     timestamptz,

  constraint flower_data_is_list check (jsonb_typeof(flower_data) = 'array'),
  constraint flower_count check (jsonb_array_length(flower_data) between 1 and 40),
  constraint wrapping_is_object check (jsonb_typeof(wrapping_data) = 'object'),
  constraint letter_is_object check (letter_data is null or jsonb_typeof(letter_data) = 'object'),
  constraint sent_needs_letter check (sent_at is null or (title is not null and message is not null)),
  constraint not_to_self check (recipient_id is null or recipient_id <> sender_id)
);

create index bouquets_sender_idx on public.bouquets (sender_id, created_at desc);
create index bouquets_recipient_idx on public.bouquets (recipient_id, sent_at desc);

-- keep updated_at honest
create function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger bouquets_touch before update on public.bouquets
  for each row execute function public.touch_updated_at();


-- ---------------------------------------------------------------------
-- saved_bouquets (the Forever Garden, Phase 7)
-- ---------------------------------------------------------------------

create table public.saved_bouquets (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  bouquet_id uuid not null references public.bouquets (id) on delete cascade,
  note       text constraint note_length check (char_length(note) <= 500),
  saved_at   timestamptz not null default now(),
  unique (user_id, bouquet_id)
);

-- Can the signed-in person see this bouquet (they made it, or it was sent to them)?
-- Policies on saved_bouquets use this so a stranger can't save someone else's bouquet.
create function public.can_see_bouquet(target uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.bouquets b
    where b.id = target
      and (b.sender_id = (select auth.uid())
           or (b.recipient_id = (select auth.uid()) and b.sent_at is not null))
  );
$$;


-- =====================================================================
-- Row Level Security
-- (select auth.uid()) is the id of whoever is signed in; null for visitors.
-- =====================================================================

alter table public.profiles       enable row level security;
alter table public.flowers        enable row level security;
alter table public.bouquets       enable row level security;
alter table public.saved_bouquets enable row level security;

-- profiles: any signed-in person can look people up (needed to send flowers);
-- you can only edit your own. Rows are created by the sign-up trigger only.
create policy "Signed-in people can see profiles"
  on public.profiles for select to authenticated
  using (true);

create policy "People can edit their own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- flowers: read-only for everyone
create policy "Anyone can read flowers"
  on public.flowers for select to anon, authenticated
  using (true);

-- bouquets: for now, only the maker can see or change them.
-- Recipients get their own, privacy-preserving way in during Phases 5 and 6
-- (so an anonymous sender's id is never handed to the recipient).
create policy "Makers can see their bouquets"
  on public.bouquets for select to authenticated
  using (sender_id = (select auth.uid()));

create policy "Makers can create bouquets as themselves"
  on public.bouquets for insert to authenticated
  with check (sender_id = (select auth.uid()) and sent_at is null);

create policy "Makers can edit drafts"
  on public.bouquets for update to authenticated
  using (sender_id = (select auth.uid()) and sent_at is null)
  with check (sender_id = (select auth.uid()) and sent_at is null);

create policy "Makers can delete drafts"
  on public.bouquets for delete to authenticated
  using (sender_id = (select auth.uid()) and sent_at is null);

-- saved_bouquets: entirely private to their owner
create policy "People see their own saved bouquets"
  on public.saved_bouquets for select to authenticated
  using (user_id = (select auth.uid()));

create policy "People save bouquets they can see"
  on public.saved_bouquets for insert to authenticated
  with check (user_id = (select auth.uid()) and public.can_see_bouquet(bouquet_id));

create policy "People edit their own notes"
  on public.saved_bouquets for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "People remove their own saved bouquets"
  on public.saved_bouquets for delete to authenticated
  using (user_id = (select auth.uid()));


-- =====================================================================
-- Grants: which tables and functions the website may reach at all.
-- Start from nothing, then open exactly what is needed.
-- =====================================================================

revoke all on public.profiles, public.flowers, public.bouquets, public.saved_bouquets from anon, authenticated;

grant select on public.flowers to anon, authenticated;

grant select on public.profiles to authenticated;
grant update (display_name, avatar_url) on public.profiles to authenticated; -- usernames can't be changed

grant select, delete on public.bouquets to authenticated;
grant insert (title, flower_data, wrapping_data, letter_data, message, sender_signature, is_anonymous, scheduled_at)
  on public.bouquets to authenticated;  -- sender_id always comes from the default: whoever is signed in
grant update (title, flower_data, wrapping_data, letter_data, message, sender_signature, is_anonymous, scheduled_at)
  on public.bouquets to authenticated;  -- not sender_id, sent_at or is_opened

grant select, insert, delete on public.saved_bouquets to authenticated;
grant update (note) on public.saved_bouquets to authenticated;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.can_see_bouquet(uuid) from public, anon;
grant execute on function public.can_see_bouquet(uuid) to authenticated;
revoke execute on function public.username_available(text) from public;
grant execute on function public.username_available(text) to anon, authenticated;
