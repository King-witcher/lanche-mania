-- uuidv7() is built in only from Postgres 18 on. Hosts still on 17 (Supabase)
-- get an equivalent, so the `default uuidv7()` of every module works there.
-- The prefix sorts before all other migrations because they depend on it.
-- On 18+ this does nothing.
do $migration$
begin
  if to_regprocedure('pg_catalog.uuidv7()') is null then
    -- Same layout as the native one: 48 bits of milliseconds, version 7, the
    -- fraction of the millisecond in 12 bits (keeps ids created one after the
    -- other in order), then the variant and random bits of a v4 uuid.
    create function public.uuidv7() returns uuid
    language sql volatile parallel safe
    set search_path = ''
    as $function$
      select (
        lpad(to_hex(t.us / 1000), 12, '0')
        || to_hex(28672 + (t.us % 1000) * 4096 / 1000) -- 28672 = 0x7000
        || substr(replace(gen_random_uuid()::text, '-', ''), 17)
      )::uuid
      from (select (extract(epoch from clock_timestamp()) * 1000000)::bigint as us) as t
    $function$;
  end if;
end
$migration$;
