-- Helix knowledge assistant schema
create extension if not exists vector with schema extensions;

create schema if not exists private;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null,
  title text not null default 'Employee',
  department text not null check (department in ('engineering', 'hr', 'operations')),
  role text not null default 'employee' check (role in ('employee', 'admin')),
  created_at timestamptz not null default now()
);

create table public.connectors (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  description text not null,
  status text not null default 'connected' check (status in ('connected', 'syncing', 'error')),
  last_synced_at timestamptz not null default now(),
  document_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.documents (
  id bigint generated always as identity primary key,
  title text not null,
  source text not null check (source in ('jira', 'github', 'drive', 'outlook', 'kb', 'upload')),
  url text not null,
  team text not null check (team in ('engineering', 'hr', 'operations', 'company')),
  visibility text not null default 'company' check (visibility in ('company', 'department')),
  summary text not null default '',
  content text not null,
  owner_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.document_chunks (
  id bigint generated always as identity primary key,
  document_id bigint not null references public.documents (id) on delete cascade,
  heading text,
  content text not null,
  chunk_index integer not null default 0,
  fts tsvector generated always as (
    to_tsvector('english', coalesce(heading, '') || ' ' || coalesce(content, ''))
  ) stored,
  embedding extensions.vector(1536),
  created_at timestamptz not null default now()
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null default 'New conversation',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  citations jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table public.knowledge_gaps (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  question text not null,
  status text not null default 'open' check (status in ('open', 'captured')),
  created_at timestamptz not null default now()
);

create table public.ingest_jobs (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  document_id bigint references public.documents (id) on delete set null,
  filename text,
  status text not null default 'queued' check (status in ('queued', 'processing', 'ready', 'failed')),
  error text,
  created_at timestamptz not null default now()
);

create index profiles_department_idx on public.profiles (department);
create index documents_source_idx on public.documents (source);
create index documents_team_idx on public.documents (team);
create index documents_visibility_idx on public.documents (visibility);
create index documents_owner_id_idx on public.documents (owner_id);
create index documents_updated_at_idx on public.documents (updated_at desc);
create index document_chunks_document_id_idx on public.document_chunks (document_id);
create index document_chunks_fts_idx on public.document_chunks using gin (fts);
create index document_chunks_embedding_idx on public.document_chunks using hnsw (embedding extensions.vector_cosine_ops);
create index conversations_user_id_idx on public.conversations (user_id);
create index messages_conversation_id_idx on public.messages (conversation_id);
create index knowledge_gaps_user_id_idx on public.knowledge_gaps (user_id);
create index ingest_jobs_user_id_idx on public.ingest_jobs (user_id);
create index ingest_jobs_document_id_idx on public.ingest_jobs (document_id);

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, title, department, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_app_meta_data ->> 'full_name', split_part(coalesce(new.email, 'employee'), '@', 1)),
    coalesce(new.raw_app_meta_data ->> 'title', 'Employee'),
    coalesce(new.raw_app_meta_data ->> 'department', 'engineering'),
    coalesce(new.raw_app_meta_data ->> 'role', 'employee')
  );
  return new;
end;
$$;

revoke all on function private.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

create or replace function public.can_read_document(doc public.documents)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select
    (select auth.uid()) is not null
    and (
      doc.visibility = 'company'
      or exists (
        select 1
        from public.profiles p
        where p.id = (select auth.uid())
          and (p.role = 'admin' or p.department = doc.team)
      )
    );
$$;

create or replace function public.hybrid_search(
  query_text text,
  query_embedding extensions.vector(1536),
  match_count integer default 8
)
returns table (
  chunk_id bigint,
  document_id bigint,
  title text,
  heading text,
  content text,
  source text,
  url text,
  team text,
  score double precision
)
language sql
stable
security invoker
set search_path = public, extensions
as $$
  with visible as (
    select
      c.id,
      c.document_id,
      c.heading,
      c.content,
      c.fts,
      c.embedding,
      d.title,
      d.source,
      d.url,
      d.team
    from public.document_chunks c
    join public.documents d on d.id = c.document_id
    where public.can_read_document(d)
      and c.embedding is not null
  ),
  full_text as (
    select
      visible.id,
      row_number() over (
        order by ts_rank_cd(visible.fts, websearch_to_tsquery('english', query_text)) desc
      ) as rank_ix
    from visible
    where visible.fts @@ websearch_to_tsquery('english', query_text)
    order by rank_ix
    limit least(match_count, 30) * 2
  ),
  semantic as (
    select
      visible.id,
      row_number() over (order by visible.embedding <=> query_embedding) as rank_ix
    from visible
    order by visible.embedding <=> query_embedding
    limit least(match_count, 30) * 2
  )
  select
    visible.id as chunk_id,
    visible.document_id,
    visible.title,
    visible.heading,
    visible.content,
    visible.source,
    visible.url,
    visible.team,
    (
      coalesce(1.0 / (50 + full_text.rank_ix), 0.0)
      + coalesce(1.0 / (50 + semantic.rank_ix), 0.0)
    ) as score
  from full_text
  full outer join semantic on full_text.id = semantic.id
  join visible on visible.id = coalesce(full_text.id, semantic.id)
  order by score desc
  limit least(match_count, 30);
$$;

alter table public.profiles enable row level security;
alter table public.connectors enable row level security;
alter table public.documents enable row level security;
alter table public.document_chunks enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.knowledge_gaps enable row level security;
alter table public.ingest_jobs enable row level security;

create policy profiles_select_authenticated
  on public.profiles for select to authenticated
  using (true);

create policy profiles_update_own
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy connectors_select_authenticated
  on public.connectors for select to authenticated
  using (true);

create policy documents_select_visible
  on public.documents for select to authenticated
  using (public.can_read_document(documents));

create policy documents_insert_own
  on public.documents for insert to authenticated
  with check ((select auth.uid()) = owner_id);

create policy documents_update_own
  on public.documents for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy document_chunks_select_visible
  on public.document_chunks for select to authenticated
  using (
    exists (
      select 1
      from public.documents d
      where d.id = document_chunks.document_id
        and public.can_read_document(d)
    )
  );

create policy document_chunks_insert_own
  on public.document_chunks for insert to authenticated
  with check (
    exists (
      select 1
      from public.documents d
      where d.id = document_chunks.document_id
        and d.owner_id = (select auth.uid())
    )
  );

create policy conversations_select_own
  on public.conversations for select to authenticated
  using (
    (select auth.uid()) = user_id
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );

create policy conversations_insert_own
  on public.conversations for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy conversations_update_own
  on public.conversations for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy messages_select_own
  on public.messages for select to authenticated
  using (
    exists (
      select 1 from public.conversations c
      where c.id = messages.conversation_id
        and c.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );

create policy messages_insert_own
  on public.messages for insert to authenticated
  with check (
    exists (
      select 1 from public.conversations c
      where c.id = messages.conversation_id
        and c.user_id = (select auth.uid())
    )
  );

create policy knowledge_gaps_select_own_or_admin
  on public.knowledge_gaps for select to authenticated
  using (
    (select auth.uid()) = user_id
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );

create policy knowledge_gaps_insert_own
  on public.knowledge_gaps for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy ingest_jobs_select_own
  on public.ingest_jobs for select to authenticated
  using ((select auth.uid()) = user_id);

create policy ingest_jobs_insert_own
  on public.ingest_jobs for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy ingest_jobs_update_own
  on public.ingest_jobs for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant usage on schema public to anon, authenticated, service_role;
grant select on public.profiles to authenticated;
grant update on public.profiles to authenticated;
grant select on public.connectors to authenticated;
grant select, insert, update on public.documents to authenticated;
grant select, insert on public.document_chunks to authenticated;
grant select, insert, update on public.conversations to authenticated;
grant select, insert on public.messages to authenticated;
grant select, insert on public.knowledge_gaps to authenticated;
grant select, insert, update on public.ingest_jobs to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.can_read_document(public.documents) to authenticated;
grant execute on function public.hybrid_search(text, extensions.vector, integer) to authenticated;

grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on function public.can_read_document(public.documents) to service_role;
grant execute on function public.hybrid_search(text, extensions.vector, integer) to service_role;

insert into storage.buckets (id, name, public)
values ('knowledge-uploads', 'knowledge-uploads', false)
on conflict (id) do nothing;

create policy knowledge_uploads_select_own
  on storage.objects for select to authenticated
  using (
    bucket_id = 'knowledge-uploads'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy knowledge_uploads_insert_own
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'knowledge-uploads'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy knowledge_uploads_update_own
  on storage.objects for update to authenticated
  using (
    bucket_id = 'knowledge-uploads'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'knowledge-uploads'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
