-- Agenda fixa das turmas: dias da semana (0 = segunda … 6 = domingo) e horário. Só acrescenta.
alter table public.tatame_turmas
  add column dias_semana smallint[] not null default '{}' check (dias_semana <@ array[0,1,2,3,4,5,6]::smallint[]),
  add column horario text;
