-- =====================================================================
-- Petal & Post: message capsules (Phase 8)
--
-- Run it after 0001–0004: SQL Editor → New query → paste → Run.
--
-- A capsule is a bouquet you send now that arrives later. Nothing runs in
-- the background to "deliver" it: the bouquet is stored with a
-- `scheduled_at` time, and the inbox, unread count, garden and links simply
-- don't show it until that moment has passed.
-- =====================================================================


-- send_bouquet gains a fourth, optional input: when it should arrive.
-- (Changing a function's inputs means replacing it.)
drop function public.send_bouquet(uuid, text, boolean);

create function public.send_bouquet(
  p_bouquet    uuid,
  p_recipient  text default null,
  p_anonymous  boolean default false,
  p_deliver_at timestamptz default null
)
returns table (bouquet_id uuid, link_token uuid, sent_on timestamptz, recipient_username text, arrives_on timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me        uuid := (select auth.uid());
  draft     public.bouquets%rowtype;
  target_id uuid;
  target    text := nullif(lower(trim(coalesce(p_recipient, ''))), '');
begin
  if me is null then
    raise exception 'Sign in to send flowers.';
  end if;

  select * into draft from public.bouquets b where b.id = p_bouquet for update;
  if not found or draft.sender_id <> me then
    raise exception 'That bouquet could not be found.';
  end if;
  if draft.sent_at is not null then
    raise exception 'This bouquet has already been sent.';
  end if;
  if draft.title is null or draft.message is null then
    raise exception 'Give the bouquet a name and write a message before sending.';
  end if;

  if p_deliver_at is not null then
    if p_deliver_at < now() + interval '5 minutes' then
      raise exception 'Choose a delivery time at least a few minutes from now.';
    end if;
    if p_deliver_at > now() + interval '366 days' then
      raise exception 'Capsules can be scheduled up to a year ahead.';
    end if;
  end if;

  if target is not null then
    select p.id into target_id from public.profiles p where p.username = target;
    if target_id is null then
      raise exception 'Nobody has the username @%. Check the spelling.', target;
    end if;
    if target_id = me then
      raise exception 'You can''t send a bouquet to yourself. Keep it in your garden instead.';
    end if;
  end if;

  if (select count(*) from public.bouquets b where b.sender_id = me and b.sent_at > now() - interval '1 day') >= 50 then
    raise exception 'You''ve sent 50 bouquets today. Try again tomorrow.';
  end if;

  update public.bouquets b
     set recipient_id     = target_id,
         sent_at          = now(),
         scheduled_at     = p_deliver_at,
         is_anonymous     = coalesce(p_anonymous, false),
         sender_signature = case when coalesce(p_anonymous, false) then null else b.sender_signature end
   where b.id = p_bouquet;

  return query
    select b.id, b.share_token, b.sent_at, target, coalesce(b.scheduled_at, b.sent_at)
      from public.bouquets b
     where b.id = p_bouquet;
end;
$$;


-- Private links stay sealed until the capsule opens: before then, the link
-- only says who it's from (unless anonymous) and when it opens.
drop function public.get_shared_bouquet(uuid);

create function public.get_shared_bouquet(p_token uuid)
returns table (
  title         text,
  flower_data   jsonb,
  wrapping_data jsonb,
  letter_data   jsonb,
  message       text,
  signature     text,
  sender_name   text,
  sent_on       timestamptz,
  opens_on      timestamptz,
  is_sealed     boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select case when sealed then null else b.title end,
         case when sealed then null else b.flower_data end,
         case when sealed then null else b.wrapping_data end,
         case when sealed then null else b.letter_data - 'recipient' end,
         case when sealed then null else b.message end,
         case when sealed or b.is_anonymous then null else b.sender_signature end,
         case when b.is_anonymous then null else coalesce(p.display_name, '@' || p.username) end,
         coalesce(b.scheduled_at, b.sent_at),
         coalesce(b.scheduled_at, b.sent_at),
         sealed
    from public.bouquets b
    join public.profiles p on p.id = b.sender_id
    cross join lateral (select b.scheduled_at is not null and b.scheduled_at > now() as sealed) s
   where b.share_token = p_token
     and b.sent_at is not null;
$$;


revoke execute on function public.send_bouquet(uuid, text, boolean, timestamptz) from public, anon;
grant execute on function public.send_bouquet(uuid, text, boolean, timestamptz) to authenticated;
revoke execute on function public.get_shared_bouquet(uuid) from public;
grant execute on function public.get_shared_bouquet(uuid) to anon, authenticated;
