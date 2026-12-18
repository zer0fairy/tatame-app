-- Liga/desliga a contagem de treinos como requisito do próximo grau (Configurações).
alter table public.tatame_perfil add column if not exists usar_frequencia boolean not null default true;
