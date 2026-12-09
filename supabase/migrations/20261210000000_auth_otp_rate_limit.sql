-- Plan 1.6: password-reset codes and sign-in rate limits live in the database, so they
-- work across Vercel's many short-lived server instances (memory is per instance).
-- Safe to run more than once.

create table if not exists public.auth_otps (
  identifier  text primary key,
  hashed_otp  text not null,
  expires_at  timestamptz not null,
  attempts    smallint not null default 0
);
alter table public.auth_otps enable row level security;

create table if not exists public.rate_limit_hits (
  key       text primary key,
  hits      integer not null,
  reset_at  timestamptz not null
);
alter table public.rate_limit_hits enable row level security;

-- One atomic step: count a hit for `p_key` in a window of `p_window_ms`, starting a new
-- window when the old one has ended. Returns the count so far and when the window ends.
create or replace function public.rate_limit_hit(p_key text, p_window_ms integer)
returns table (hits integer, reset_at timestamptz)
language sql
security definer
set search_path = public
as $$
  insert into public.rate_limit_hits as r (key, hits, reset_at)
  values (p_key, 1, now() + make_interval(secs => p_window_ms / 1000.0))
  on conflict (key) do update
    set hits = case when r.reset_at <= now() then 1 else r.hits + 1 end,
        reset_at = case when r.reset_at <= now() then now() + make_interval(secs => p_window_ms / 1000.0) else r.reset_at end
  returning r.hits, r.reset_at;
$$;
revoke all on function public.rate_limit_hit(text, integer) from public, anon, authenticated;
