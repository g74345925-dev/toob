create table if not exists public.toob_comments (
    id uuid primary key default gen_random_uuid(),
    video_src text not null check (char_length(video_src) between 1 and 300),
    parent_id uuid references public.toob_comments(id) on delete cascade,
    author_id uuid not null,
    author_name text not null check (char_length(btrim(author_name)) between 1 and 40),
    body text not null check (char_length(btrim(body)) between 1 and 2000),
    avatar_src text not null default 'images/teto.png'
        check (
            char_length(avatar_src) <= 180000
            and (
                avatar_src ~ '^data:image/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$'
                or (
                    avatar_src like 'images/%'
                    and position('..' in avatar_src) = 0
                    and char_length(avatar_src) <= 300
                )
            )
        ),
    created_at timestamptz not null default now()
);

create index if not exists toob_comments_video_created_idx
    on public.toob_comments (video_src, created_at desc);
create index if not exists toob_comments_parent_created_idx
    on public.toob_comments (parent_id, created_at);

create or replace function public.toob_validate_reply_parent()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
    parent_video_src text;
    parent_parent_id uuid;
begin
    if new.parent_id is null then
        return new;
    end if;

    select video_src, parent_id
      into parent_video_src, parent_parent_id
      from public.toob_comments
     where id = new.parent_id;

    if not found
       or parent_video_src <> new.video_src
       or parent_parent_id is not null then
        raise exception 'Replies must reference a top-level comment on the same video.';
    end if;

    return new;
end;
$$;

drop trigger if exists toob_comments_validate_reply_parent on public.toob_comments;
create trigger toob_comments_validate_reply_parent
before insert or update of parent_id, video_src on public.toob_comments
for each row execute function public.toob_validate_reply_parent();

revoke all on function public.toob_validate_reply_parent() from public, anon, authenticated;

create table if not exists public.toob_comment_reactions (
    comment_id uuid not null references public.toob_comments(id) on delete cascade,
    actor_id uuid not null,
    reaction text not null check (reaction in ('like', 'heartbreak')),
    created_at timestamptz not null default now(),
    primary key (comment_id, actor_id)
);

create table if not exists public.toob_video_reactions (
    video_src text not null check (char_length(video_src) between 1 and 300),
    actor_id uuid not null,
    reaction text not null check (reaction in ('like', 'heartbreak')),
    created_at timestamptz not null default now(),
    primary key (video_src, actor_id)
);

create index if not exists toob_video_reactions_video_idx
    on public.toob_video_reactions (video_src, reaction);

alter table public.toob_comments enable row level security;
alter table public.toob_comment_reactions enable row level security;
alter table public.toob_video_reactions enable row level security;

drop policy if exists "Anyone can read Toob comments" on public.toob_comments;
create policy "Anyone can read Toob comments"
    on public.toob_comments for select
    using (true);

drop policy if exists "Guests can post Toob comments" on public.toob_comments;
create policy "Guests can post Toob comments"
    on public.toob_comments for insert
    to authenticated
    with check (
        auth.uid() = author_id
        and (auth.jwt() ->> 'is_anonymous') = 'true'
        and char_length(btrim(author_name)) between 1 and 40
        and char_length(btrim(body)) between 1 and 2000
        and char_length(avatar_src) <= 180000
        and (
            avatar_src ~ '^data:image/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$'
            or (
                avatar_src like 'images/%'
                and position('..' in avatar_src) = 0
                and char_length(avatar_src) <= 300
            )
        )
    );

drop policy if exists "Anyone can read Toob comment reactions" on public.toob_comment_reactions;
create policy "Anyone can read Toob comment reactions"
    on public.toob_comment_reactions for select
    using (true);

drop policy if exists "Guests can add their Toob comment reactions" on public.toob_comment_reactions;
create policy "Guests can add their Toob comment reactions"
    on public.toob_comment_reactions for insert
    to authenticated
    with check (
        auth.uid() = actor_id
        and (auth.jwt() ->> 'is_anonymous') = 'true'
    );

drop policy if exists "Guests can change their Toob comment reactions" on public.toob_comment_reactions;
create policy "Guests can change their Toob comment reactions"
    on public.toob_comment_reactions for update
    to authenticated
    using (auth.uid() = actor_id and (auth.jwt() ->> 'is_anonymous') = 'true')
    with check (auth.uid() = actor_id and (auth.jwt() ->> 'is_anonymous') = 'true');

drop policy if exists "Guests can remove their Toob comment reactions" on public.toob_comment_reactions;
create policy "Guests can remove their Toob comment reactions"
    on public.toob_comment_reactions for delete
    to authenticated
    using (auth.uid() = actor_id and (auth.jwt() ->> 'is_anonymous') = 'true');

drop policy if exists "Anyone can read Toob video reactions" on public.toob_video_reactions;
create policy "Anyone can read Toob video reactions"
    on public.toob_video_reactions for select
    using (true);

drop policy if exists "Guests can add their Toob video reactions" on public.toob_video_reactions;
create policy "Guests can add their Toob video reactions"
    on public.toob_video_reactions for insert
    to authenticated
    with check (
        auth.uid() = actor_id
        and (auth.jwt() ->> 'is_anonymous') = 'true'
    );

drop policy if exists "Guests can change their Toob video reactions" on public.toob_video_reactions;
create policy "Guests can change their Toob video reactions"
    on public.toob_video_reactions for update
    to authenticated
    using (auth.uid() = actor_id and (auth.jwt() ->> 'is_anonymous') = 'true')
    with check (auth.uid() = actor_id and (auth.jwt() ->> 'is_anonymous') = 'true');

drop policy if exists "Guests can remove their Toob video reactions" on public.toob_video_reactions;
create policy "Guests can remove their Toob video reactions"
    on public.toob_video_reactions for delete
    to authenticated
    using (auth.uid() = actor_id and (auth.jwt() ->> 'is_anonymous') = 'true');

grant usage on schema public to anon, authenticated;
grant select on public.toob_comments to anon, authenticated;
grant insert on public.toob_comments to authenticated;
grant select, insert, update, delete on public.toob_comment_reactions to anon, authenticated;
grant select, insert, update, delete on public.toob_video_reactions to anon, authenticated;

do $$
begin
    if not exists (
        select 1
          from pg_publication_tables
         where pubname = 'supabase_realtime'
           and schemaname = 'public'
           and tablename = 'toob_comments'
    ) then
        alter publication supabase_realtime add table public.toob_comments;
    end if;

    if not exists (
        select 1
          from pg_publication_tables
         where pubname = 'supabase_realtime'
           and schemaname = 'public'
           and tablename = 'toob_comment_reactions'
    ) then
        alter publication supabase_realtime add table public.toob_comment_reactions;
    end if;

    if not exists (
        select 1
          from pg_publication_tables
         where pubname = 'supabase_realtime'
           and schemaname = 'public'
           and tablename = 'toob_video_reactions'
    ) then
        alter publication supabase_realtime add table public.toob_video_reactions;
    end if;
end;
$$;
