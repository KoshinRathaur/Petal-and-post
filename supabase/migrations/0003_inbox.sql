-- =====================================================================
-- Petal & Post: the inbox (Phase 6)
--
-- Run it after 0001 and 0002: SQL Editor → New query → paste → Run.
--
-- Recipients never read the bouquets table directly. Instead they get
-- get_inbox(), which returns only bouquets sent to them and hides the
-- sender's name, username and signature whenever the bouquet was sent
-- anonymously. So "anonymous" really means anonymous, even to someone
-- poking at the API with their own key.
-- =====================================================================


-- ---------------------------------------------------------------------
-- get_inbox: bouquets sent to me, newest first.
-- Pass an id to get just that one (used when opening an envelope).
-- Bouquets scheduled for later (Phase 8) stay hidden until their time.
-- ---------------------------------------------------------------------
create function public.get_inbox(p_id uuid default null)
returns table (
  id              uuid,
  title           text,
  flower_data     jsonb,
  wrapping_data   jsonb,
  letter_data     jsonb,
  message         text,
  signature       text,
  sender_name     text,
  sender_username text,
  is_anonymous    boolean,
  sent_on         timestamptz,
  is_opened       boolean,
  is_kept         boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select b.id,
         b.title,
         b.flower_data,
         b.wrapping_data,
         b.letter_data - 'recipient',
         b.message,
         case when b.is_anonymous then null else b.sender_signature end,
         case when b.is_anonymous then null else coalesce(p.display_name, '@' || p.username) end,
         case when b.is_anonymous then null else p.username end,
         b.is_anonymous,
         coalesce(b.scheduled_at, b.sent_at),
         b.is_opened,
         exists (
           select 1 from public.saved_bouquets s
            where s.bouquet_id = b.id and s.user_id = (select auth.uid())
         )
    from public.bouquets b
    join public.profiles p on p.id = b.sender_id
   where b.recipient_id = (select auth.uid())
     and b.sent_at is not null
     and (b.scheduled_at is null or b.scheduled_at <= now())
     and (p_id is null or b.id = p_id)
   order by coalesce(b.scheduled_at, b.sent_at) desc
   limit 200;
$$;


-- ---------------------------------------------------------------------
-- mark_opened: the recipient broke the seal.
-- Only the recipient can do this, and only for bouquets that have arrived.
-- ---------------------------------------------------------------------
create function public.mark_opened(p_bouquet uuid)
returns boolean
language sql
security definer
set search_path = ''
as $$
  update public.bouquets b
     set is_opened = true
   where b.id = p_bouquet
     and b.recipient_id = (select auth.uid())
     and b.sent_at is not null
     and (b.scheduled_at is null or b.scheduled_at <= now())
  returning true;
$$;


-- ---------------------------------------------------------------------
-- unread_count: for the little badge next to "Inbox"
-- ---------------------------------------------------------------------
create function public.unread_count()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::int
    from public.bouquets b
   where b.recipient_id = (select auth.uid())
     and b.sent_at is not null
     and not b.is_opened
     and (b.scheduled_at is null or b.scheduled_at <= now());
$$;


revoke execute on function public.get_inbox(uuid) from public, anon;
revoke execute on function public.mark_opened(uuid) from public, anon;
revoke execute on function public.unread_count() from public, anon;
grant execute on function public.get_inbox(uuid) to authenticated;
grant execute on function public.mark_opened(uuid) to authenticated;
grant execute on function public.unread_count() to authenticated;
