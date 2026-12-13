-- =====================================================================
-- Petal & Post: sending bouquets (Phase 5)
--
-- Run it the same way as the first file: SQL Editor → New query → paste → Run.
-- Run 0001 first (you already have), then this one, once.
--
-- Why functions? In Phase 4 we deliberately stopped the website from
-- setting `recipient_id` or `sent_at` directly. Sending goes through
-- send_bouquet() instead, which runs a list of checks inside the database
-- first. Even someone calling the API by hand can't skip them.
-- =====================================================================


-- ---------------------------------------------------------------------
-- send_bouquet: turn one of your drafts into a sent bouquet
--   p_bouquet    the draft's id
--   p_recipient  their username, or null to share by private link only
--   p_anonymous  true to hide who sent it
-- ---------------------------------------------------------------------
create function public.send_bouquet(p_bouquet uuid, p_recipient text default null, p_anonymous boolean default false)
returns table (bouquet_id uuid, link_token uuid, sent_on timestamptz, recipient_username text)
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

  if target is not null then
    select p.id into target_id from public.profiles p where p.username = target;
    if target_id is null then
      raise exception 'Nobody has the username @%. Check the spelling.', target;
    end if;
    if target_id = me then
      raise exception 'You can''t send a bouquet to yourself. Keep it in your garden instead.';
    end if;
  end if;

  -- a gentle limit against spam
  if (select count(*) from public.bouquets b where b.sender_id = me and b.sent_at > now() - interval '1 day') >= 50 then
    raise exception 'You''ve sent 50 bouquets today. Try again tomorrow.';
  end if;

  update public.bouquets b
     set recipient_id     = target_id,
         sent_at          = now(),
         is_anonymous     = coalesce(p_anonymous, false),
         sender_signature = case when coalesce(p_anonymous, false) then null else b.sender_signature end
   where b.id = p_bouquet;

  return query
    select b.id, b.share_token, b.sent_at, target
      from public.bouquets b
     where b.id = p_bouquet;
end;
$$;


-- ---------------------------------------------------------------------
-- get_shared_bouquet: what someone with a private link is allowed to see
-- The link holds a long random token, so links can't be guessed.
-- Anonymous senders stay anonymous, and drafts are never shown.
-- ---------------------------------------------------------------------
create function public.get_shared_bouquet(p_token uuid)
returns table (
  title         text,
  flower_data   jsonb,
  wrapping_data jsonb,
  letter_data   jsonb,
  message       text,
  signature     text,
  sender_name   text,
  sent_on       timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select b.title,
         b.flower_data,
         b.wrapping_data,
         b.letter_data - 'recipient',
         b.message,
         case when b.is_anonymous then null else b.sender_signature end,
         case when b.is_anonymous then null else coalesce(p.display_name, '@' || p.username) end,
         b.sent_at
    from public.bouquets b
    join public.profiles p on p.id = b.sender_id
   where b.share_token = p_token
     and b.sent_at is not null;
$$;


-- ---------------------------------------------------------------------
-- who may call what
-- ---------------------------------------------------------------------
revoke execute on function public.send_bouquet(uuid, text, boolean) from public, anon;
grant execute on function public.send_bouquet(uuid, text, boolean) to authenticated;

revoke execute on function public.get_shared_bouquet(uuid) from public;
grant execute on function public.get_shared_bouquet(uuid) to anon, authenticated;
