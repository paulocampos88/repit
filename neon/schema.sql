-- Repit — schema para o Neon (histórico, favoritos e trechos por usuário).
-- Antes de rodar: ative o Auth e a Data API no painel do Neon, pois são eles
-- que criam a tabela neon_auth."user", a função auth.uid() e a role "authenticated".
-- Rode no SQL Editor do Neon. Pode rodar de novo com segurança.

begin;

-- ─── Histórico de visualização ─────────────────────────────────────
create table if not exists public.history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references neon_auth."user" (id) on delete cascade,
  video_id text not null,
  title text,
  thumbnail_url text,
  loop_start numeric,
  loop_end numeric,
  speed numeric,
  watched_at timestamptz not null default now(),
  unique (user_id, video_id)
);

create index if not exists history_user_watched_idx
  on public.history (user_id, watched_at desc);

alter table public.history enable row level security;

drop policy if exists "history_select_own" on public.history;
create policy "history_select_own" on public.history
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "history_insert_own" on public.history;
create policy "history_insert_own" on public.history
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "history_update_own" on public.history;
create policy "history_update_own" on public.history
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "history_delete_own" on public.history;
create policy "history_delete_own" on public.history
  for delete to authenticated using ((select auth.uid()) = user_id);

-- ─── Favoritos ──────────────────────────────────────────────────────
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references neon_auth."user" (id) on delete cascade,
  video_id text not null,
  title text,
  thumbnail_url text,
  created_at timestamptz not null default now(),
  unique (user_id, video_id)
);

create index if not exists favorites_user_created_idx
  on public.favorites (user_id, created_at desc);

alter table public.favorites enable row level security;

drop policy if exists "favorites_select_own" on public.favorites;
create policy "favorites_select_own" on public.favorites
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "favorites_insert_own" on public.favorites;
create policy "favorites_insert_own" on public.favorites
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "favorites_update_own" on public.favorites;
create policy "favorites_update_own" on public.favorites
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "favorites_delete_own" on public.favorites;
create policy "favorites_delete_own" on public.favorites
  for delete to authenticated using ((select auth.uid()) = user_id);

-- ─── Trechos favoritos (clipes de um vídeo) ────────────────────────
-- Diferente de "favorites": aqui o mesmo vídeo pode aparecer várias vezes,
-- um registro por trecho salvo (início/fim diferentes).
create table if not exists public.clips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references neon_auth."user" (id) on delete cascade,
  video_id text not null,
  title text,
  thumbnail_url text,
  label text,
  start_time numeric not null,
  end_time numeric not null,
  speed numeric,
  created_at timestamptz not null default now()
);

create index if not exists clips_user_created_idx
  on public.clips (user_id, created_at desc);

alter table public.clips enable row level security;

drop policy if exists "clips_select_own" on public.clips;
create policy "clips_select_own" on public.clips
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "clips_insert_own" on public.clips;
create policy "clips_insert_own" on public.clips
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "clips_update_own" on public.clips;
create policy "clips_update_own" on public.clips
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "clips_delete_own" on public.clips;
create policy "clips_delete_own" on public.clips
  for delete to authenticated using ((select auth.uid()) = user_id);

-- ─── Permissões da Data API ─────────────────────────────────────────
-- Só usuários logados acessam, e apenas estas três tabelas. A role
-- "anonymous" não recebe nenhuma permissão.
grant usage on schema public to authenticated;
grant select, insert, update, delete
  on public.history, public.favorites, public.clips to authenticated;

commit;

-- Se a Data API não enxergar as tabelas, clique em "Refresh schema cache"
-- na tela da Data API do painel.
