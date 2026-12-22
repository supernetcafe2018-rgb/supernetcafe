-- ===== v75: Total Visitors counter (dobara chalana safe) =====
create table if not exists site_stats(id int primary key, visits bigint not null default 0);
alter table site_stats enable row level security;
insert into site_stats values (1, 0) on conflict (id) do nothing;
create or replace function visit_count(p_new boolean) returns bigint
language sql security definer set search_path = public as
$$ update site_stats set visits = visits + case when p_new then 1 else 0 end where id = 1 returning visits $$;
grant execute on function visit_count(boolean) to anon, authenticated;
