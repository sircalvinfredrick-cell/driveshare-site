-- Run this once in the Supabase SQL editor.
-- It lets visitors who are not logged in see live cars (without plates, logbook or insurance details).

create or replace function public.public_cars()
returns jsonb
language sql
security definer
set search_path = public
stable
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', c.id,
    'city', c.city,
    'type', c.type,
    'daily', c.daily,
    'data', c.data - 'plate' - 'logbookNo' - 'insExpiry' - 'ownerName'
  )), '[]'::jsonb)
  from public.cars c
  where c.status = 'live';
$$;

grant execute on function public.public_cars() to anon, authenticated;

-- Lets visitors see which dates are taken (dates only, no names).
-- Skip this line if busy_ranges is already open to everyone.
grant execute on function public.busy_ranges() to anon;
