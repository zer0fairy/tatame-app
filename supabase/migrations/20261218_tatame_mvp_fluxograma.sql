-- Aplicada no projeto Supabase "apps-com-claude" em 2026-12-18.
-- MVP do fluxograma: só amplia valores aceitos e acrescenta colunas; nada é removido.
alter table public.tatame_treinos drop constraint tatame_treinos_tipo_check,
  add constraint tatame_treinos_tipo_check check (tipo = any (array['aula','open_mat','livre','rola','estudo','competicao']));
alter table public.tatame_treinos drop constraint tatame_treinos_source_check,
  add constraint tatame_treinos_source_check check (source = any (array['manual','claude','audio']));
alter table public.tatame_tecnicas drop constraint tatame_tecnicas_tipo_check,
  add constraint tatame_tecnicas_tipo_check check (tipo = any (array['posicao','entrada','passagem','raspagem','fuga','controle','finalizacao','recuperacao','outro']));
alter table public.tatame_tecnicas drop constraint tatame_tecnicas_status_check,
  add constraint tatame_tecnicas_status_check check (status = any (array['estudando','praticando','revisar','dominada']));
alter table public.tatame_tecnicas add constraint tatame_tecnicas_user_nome_key unique (user_id, nome);
alter table public.tatame_perfil
  add column if not exists lembretes boolean not null default true,
  add column if not exists game_plan jsonb not null default '[]'::jsonb;
create index if not exists tatame_treinos_user_feito_idx on public.tatame_treinos (user_id, feito_em desc);
create index if not exists tatame_observacoes_tecnica_idx on public.tatame_observacoes (tecnica_id);
create index if not exists tatame_observacoes_treino_idx on public.tatame_observacoes (treino_id);
