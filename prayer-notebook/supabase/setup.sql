-- My Prayer Pages: where accounts keep their pages. Paste all of it in Supabase's SQL editor and press Run.
-- Safe to run again: it keeps the pages that are already saved.
-- The two tables cannot be read or changed directly. The app can only use the three functions below,
-- and each one works only on the pages of the person who is signed in.

create table if not exists public.people (
  user_id uuid primary key references auth.users (id) on delete cascade,
  agreed_at timestamptz not null default now(),
  agreed_to text not null,             -- the version of the privacy page they agreed to
  rev bigint not null default 0        -- goes up by one at each change
);

create table if not exists public.pages (
  user_id uuid not null references public.people (user_id) on delete cascade,
  kind text not null check (kind in ('c', 's', 'e', 'i')),   -- category, person or project, page, handwriting or voice of a page
  id text not null check (id ~ '^[A-Za-z0-9]{1,40}$'),
  rev bigint not null,
  data jsonb,                          -- empty once deleted: the words are gone, only the id stays
  saved_at timestamptz not null default now(),
  primary key (user_id, kind, id)
);
create index if not exists pages_by_rev on public.pages (user_id, rev);

alter table public.people enable row level security;
alter table public.pages enable row level security;
revoke all on public.people, public.pages from public, anon, authenticated;

-- Remembers when someone agreed to have their pages saved online.
create or replace function public.agree(version text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'signin' using errcode = '42501'; end if;
  insert into public.people (user_id, agreed_to) values (auth.uid(), left(version, 40))
  on conflict (user_id) do update set agreed_to = excluded.agreed_to, agreed_at = now()
    where public.people.agreed_to <> excluded.agreed_to;
end $$;

-- Saves the changes of one phone, then gives back everything that is new since its last visit.
-- A change made from an old copy is not saved: the phone gets the newer copy back and decides.
create or replace function public.sync(since bigint, changes jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  r bigint; c jsonb; d jsonb; found_rows jsonb; n int; all_n int; last bigint;
begin
  if me is null then raise exception 'signin' using errcode = '42501'; end if;
  if jsonb_typeof(changes) is distinct from 'array' or jsonb_array_length(changes) > 200 then
    raise exception 'bad changes' using errcode = '22023';
  end if;
  select p.rev into r from public.people p where p.user_id = me for update;  -- one phone at a time
  if not found then raise exception 'consent' using errcode = '42501'; end if;
  if since is null or since > r then since := 0; end if;

  for c in select value from jsonb_array_elements(changes) loop
    d := nullif(c -> 'data', 'null'::jsonb);
    if d is not null and (jsonb_typeof(d) <> 'object' or octet_length(d::text) > case when c ->> 'k' = 'i' then 1700000 else 400000 end) then
      raise exception 'too big' using errcode = '22023';
    end if;
    r := r + 1;
    update public.pages p set data = d, rev = r, saved_at = now()
      where p.user_id = me and p.kind = c ->> 'k' and p.id = c ->> 'id' and p.rev = (c ->> 'rev')::bigint;
    if not found then
      insert into public.pages (user_id, kind, id, rev, data) values (me, c ->> 'k', c ->> 'id', r, d)
      on conflict do nothing;
    end if;
  end loop;
  if jsonb_array_length(changes) > 0 then
    if (select count(*) from public.pages p where p.user_id = me) > 50000 then
      raise exception 'too many' using errcode = '22023';
    end if;
    update public.people p set rev = r where p.user_id = me;
  end if;

  -- up to 300 at a time, and about one megabyte, so that slow phones can keep up
  select coalesce(jsonb_agg(jsonb_build_object('k', q.kind, 'id', q.id, 'rev', q.rev, 'data', q.data) order by q.rev)
           filter (where q.size <= 1000000 or q.nr = 1), '[]'::jsonb),
         count(*) filter (where q.size <= 1000000 or q.nr = 1), count(*),
         max(q.rev) filter (where q.size <= 1000000 or q.nr = 1)
    into found_rows, n, all_n, last
    from (select w.*, row_number() over (order by w.rev) nr, sum(coalesce(octet_length(w.data::text), 0)) over (order by w.rev) size
          from (select p.kind, p.id, p.rev, p.data from public.pages p
                where p.user_id = me and p.rev > since order by p.rev limit 300) w) q;
  return jsonb_build_object('rows', found_rows, 'rev', coalesce(last, since), 'more', n < all_n or n = 300);
end $$;

-- Deletes the account and every page saved in it.
create or replace function public.delete_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'signin' using errcode = '42501'; end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke all on function public.agree(text), public.sync(bigint, jsonb), public.delete_account() from public, anon;
grant execute on function public.agree(text), public.sync(bigint, jsonb), public.delete_account() to authenticated;
