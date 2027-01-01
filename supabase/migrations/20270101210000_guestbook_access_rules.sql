-- ============================================================================
-- Who may do what on the paint wall and the notes board
-- ============================================================================
--
-- The tables shipped denying everybody except the service-role key. That had
-- two problems. The public pages read with the publishable key, so they would
-- have failed the moment the tables existed. And the moderation functions ran
-- as service role without asking who was calling, so "admin only" was only
-- true of the page, not of the functions behind it.
--
-- The rules now live here, the way they already do for projects and scores:
--
--   anyone   adds a row, and reads the public columns of visible rows
--   admin    reads everything and moderates
--   nobody   else can see an email address. It is not in the column grants, so
--            asking for it is an error rather than an empty result.

-- ---------------------------------------------------------------------------
-- Visitors
-- ---------------------------------------------------------------------------

grant select (
  id, created_at, artist_name, title, image, width, height, strokes, seconds,
  rating, rating_note, featured, hidden
) on public.paintings to anon, authenticated;

grant insert (artist_name, artist_email, title, image, width, height, strokes, seconds)
  on public.paintings to anon, authenticated;

grant select (id, created_at, author_name, title, body, tint, pinned, hidden)
  on public.notes to anon, authenticated;

grant insert (author_name, author_email, title, body, tint)
  on public.notes to anon, authenticated;

drop policy if exists "Visible paintings are public" on public.paintings;
create policy "Visible paintings are public" on public.paintings
  for select to anon, authenticated using (hidden = false);

drop policy if exists "Anyone can hang a painting" on public.paintings;
create policy "Anyone can hang a painting" on public.paintings
  for insert to anon, authenticated
  with check (hidden = false and featured = false and rating is null);

drop policy if exists "Visible notes are public" on public.notes;
create policy "Visible notes are public" on public.notes
  for select to anon, authenticated using (hidden = false);

drop policy if exists "Anyone can post a note" on public.notes;
create policy "Anyone can post a note" on public.notes
  for insert to anon, authenticated with check (hidden = false and pinned = false);

-- ---------------------------------------------------------------------------
-- Admins
-- ---------------------------------------------------------------------------
--
-- Column grants are per role, not per person, so an admin cannot be given the
-- email column without giving it to every signed-in account. These functions
-- check the role themselves and hand the full rows over.

create or replace function public.admin_list_paintings()
returns setof public.paintings
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.user_roles r where r.user_id = auth.uid() and r.role::text = 'admin'
  ) then
    raise exception 'Admins only' using errcode = '42501';
  end if;
  return query
    select * from public.paintings p
    order by p.rating asc nulls first, p.created_at desc limit 500;
end $$;

create or replace function public.admin_list_notes()
returns setof public.notes
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.user_roles r where r.user_id = auth.uid() and r.role::text = 'admin'
  ) then
    raise exception 'Admins only' using errcode = '42501';
  end if;
  return query select * from public.notes n order by n.created_at desc limit 500;
end $$;

revoke all on function public.admin_list_paintings() from public, anon;
revoke all on function public.admin_list_notes() from public, anon;
grant execute on function public.admin_list_paintings() to authenticated;
grant execute on function public.admin_list_notes() to authenticated;

grant update (rating, rating_note, featured, hidden), delete on public.paintings to authenticated;
grant update (pinned, hidden), delete on public.notes to authenticated;

-- An update or delete can only reach rows a select policy lets through, so
-- admins also need to see hidden ones.
drop policy if exists "Admins see every painting" on public.paintings;
create policy "Admins see every painting" on public.paintings
  for select to authenticated using (exists (
    select 1 from public.user_roles r
    where r.user_id = (select auth.uid()) and r.role::text = 'admin'));

drop policy if exists "Admins curate paintings" on public.paintings;
create policy "Admins curate paintings" on public.paintings
  for update to authenticated
  using (exists (select 1 from public.user_roles r
    where r.user_id = (select auth.uid()) and r.role::text = 'admin'))
  with check (true);

drop policy if exists "Admins delete paintings" on public.paintings;
create policy "Admins delete paintings" on public.paintings
  for delete to authenticated using (exists (select 1 from public.user_roles r
    where r.user_id = (select auth.uid()) and r.role::text = 'admin'));

drop policy if exists "Admins see every note" on public.notes;
create policy "Admins see every note" on public.notes
  for select to authenticated using (exists (select 1 from public.user_roles r
    where r.user_id = (select auth.uid()) and r.role::text = 'admin'));

drop policy if exists "Admins moderate notes" on public.notes;
create policy "Admins moderate notes" on public.notes
  for update to authenticated
  using (exists (select 1 from public.user_roles r
    where r.user_id = (select auth.uid()) and r.role::text = 'admin'))
  with check (true);

drop policy if exists "Admins delete notes" on public.notes;
create policy "Admins delete notes" on public.notes
  for delete to authenticated using (exists (select 1 from public.user_roles r
    where r.user_id = (select auth.uid()) and r.role::text = 'admin'));

-- ---------------------------------------------------------------------------
-- Flood guard
-- ---------------------------------------------------------------------------
--
-- Open boards get found by scripts. This is a ceiling for the whole table, not
-- a per-person limit: a busy evening never reaches it, a loop does at once.

create or replace function public.guestbook_flood_guard()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare recent integer;
begin
  execute format(
    'select count(*) from public.%I where created_at > now() - interval ''10 minutes''',
    tg_table_name) into recent;
  if recent >= 40 then
    raise exception 'The board is very busy. Try again in a few minutes.' using errcode = 'P0001';
  end if;
  return new;
end $$;

revoke all on function public.guestbook_flood_guard() from public, anon, authenticated;

drop trigger if exists paintings_flood_guard on public.paintings;
create trigger paintings_flood_guard before insert on public.paintings
  for each row execute function public.guestbook_flood_guard();

drop trigger if exists notes_flood_guard on public.notes;
create trigger notes_flood_guard before insert on public.notes
  for each row execute function public.guestbook_flood_guard();
