-- =====================================================================
-- Petal & Post: the Forever Garden (Phase 7)
--
-- Run it after 0001–0003: SQL Editor → New query → paste → Run.
--
-- Your garden holds every bouquet you've received (once opened) and every
-- bouquet you've sent. Any of them can be a favourite and carry a private note. Favourites
-- and notes live in saved_bouquets, which only you can see.
-- =====================================================================


-- ---------------------------------------------------------------------
-- get_garden: everything in my garden, newest first.
-- Pass an id to get just one (used by the memory page).
-- As in the inbox, anonymous senders stay anonymous.
-- ---------------------------------------------------------------------
create function public.get_garden(p_id uuid default null)
returns table (
  id             uuid,
  kind           text,        -- 'received' or 'sent'
  title          text,
  flower_data    jsonb,
  wrapping_data  jsonb,
  letter_data    jsonb,
  message        text,
  signature      text,
  other_name     text,        -- who sent it to me, or who I sent it to
  other_username text,
  is_anonymous   boolean,
  happened_on    timestamptz, -- when it arrived, or when I sent it
  share_token    uuid,        -- only for bouquets I sent
  is_favourite   boolean,
  note           text,
  noted_on       timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  with me as (select (select auth.uid()) as uid)
  select b.id,
         case when b.sender_id = me.uid then 'sent' else 'received' end,
         b.title,
         b.flower_data,
         b.wrapping_data,
         case when b.sender_id = me.uid then b.letter_data else b.letter_data - 'recipient' end,
         b.message,
         case when b.sender_id <> me.uid and b.is_anonymous then null else b.sender_signature end,
         case
           when b.sender_id = me.uid then coalesce(rp.display_name, '@' || rp.username)
           when b.is_anonymous then null
           else coalesce(sp.display_name, '@' || sp.username)
         end,
         case
           when b.sender_id = me.uid then rp.username
           when b.is_anonymous then null
           else sp.username
         end,
         b.is_anonymous,
         case when b.sender_id = me.uid then b.sent_at else coalesce(b.scheduled_at, b.sent_at) end,
         case when b.sender_id = me.uid then b.share_token else null end,
         s.id is not null,
         s.note,
         s.saved_at
    from public.bouquets b
    cross join me
    join public.profiles sp on sp.id = b.sender_id
    left join public.profiles rp on rp.id = b.recipient_id
    left join public.saved_bouquets s on s.bouquet_id = b.id and s.user_id = me.uid
   where b.sent_at is not null
     and (
           b.sender_id = me.uid
        -- received bouquets join the garden once opened, so the envelope keeps its surprise
        or (b.recipient_id = me.uid and b.is_opened and (b.scheduled_at is null or b.scheduled_at <= now()))
     )
     and (p_id is null or b.id = p_id)
   order by 12 desc
   limit 300;
$$;


-- A bouquet scheduled for later shouldn't be keepable before it arrives,
-- so this tightens the helper from the first file.
create or replace function public.can_see_bouquet(target uuid)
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
           or (b.recipient_id = (select auth.uid())
               and b.sent_at is not null
               and (b.scheduled_at is null or b.scheduled_at <= now())))
  );
$$;


-- ---------------------------------------------------------------------
-- set_garden_note: write (or clear) my private note on a bouquet.
-- Writing a note also makes it a favourite, so it's easy to find again.
-- ---------------------------------------------------------------------
create function public.set_garden_note(p_bouquet uuid, p_note text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  cleaned text := nullif(trim(coalesce(p_note, '')), '');
begin
  if (select auth.uid()) is null then
    raise exception 'Sign in to write notes.';
  end if;
  if not public.can_see_bouquet(p_bouquet) then
    raise exception 'That bouquet isn''t in your garden.';
  end if;
  if char_length(cleaned) > 500 then
    raise exception 'Notes can be up to 500 characters.';
  end if;

  insert into public.saved_bouquets (user_id, bouquet_id, note)
  values ((select auth.uid()), p_bouquet, cleaned)
  on conflict (user_id, bouquet_id) do update set note = excluded.note;

  return cleaned;
end;
$$;


revoke execute on function public.get_garden(uuid) from public, anon;
revoke execute on function public.set_garden_note(uuid, text) from public, anon;
grant execute on function public.get_garden(uuid) to authenticated;
grant execute on function public.set_garden_note(uuid, text) to authenticated;
