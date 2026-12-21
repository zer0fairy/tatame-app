-- Tatame para professores: turmas, aulas planejadas e blocos de aula. Só acrescenta; nada é alterado ou removido.
create table public.tatame_turmas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id),
  criado_em timestamptz not null default now(),
  nome text not null check (char_length(nome) between 1 and 80),
  nivel text not null default 'todos' check (nivel in ('iniciante','intermediario','avancado','todos','kids')),
  dias text,
  unique (user_id, nome)
);
create table public.tatame_aulas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id),
  criado_em timestamptz not null default now(),
  turma_id uuid references public.tatame_turmas(id) on delete set null,
  data date not null,
  tema text not null check (char_length(tema) between 1 and 120),
  ciclo text,
  duracao_min integer not null default 60 check (duracao_min between 10 and 300),
  status text not null default 'planejada' check (status in ('planejada','dada')),
  notas text
);
create table public.tatame_aula_blocos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id),
  aula_id uuid not null references public.tatame_aulas(id) on delete cascade,
  ordem integer not null default 0,
  tipo text not null check (tipo in ('aquecimento','tecnica','drill','sparring','calma','outro')),
  duracao_min integer not null default 10 check (duracao_min between 1 and 180),
  tecnica_ids uuid[] not null default '{}',
  nota text
);
create index tatame_aulas_user_data_idx on public.tatame_aulas (user_id, data desc);
create index tatame_blocos_aula_idx on public.tatame_aula_blocos (aula_id, ordem);
alter table public.tatame_turmas enable row level security;
alter table public.tatame_aulas enable row level security;
alter table public.tatame_aula_blocos enable row level security;
create policy turmas_dono on public.tatame_turmas for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy aulas_dono on public.tatame_aulas for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy blocos_dono on public.tatame_aula_blocos for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
