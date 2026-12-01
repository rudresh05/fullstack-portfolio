-- Restrict browser reads without deleting saved content.
begin;

alter table public.journals enable row level security;
drop policy if exists "Public read journals" on public.journals;

alter table public.settings enable row level security;
drop policy if exists "Public read settings" on public.settings;
create policy "Public read settings"
on public.settings for select
using (key in ('nav_links', 'social_links', 'skill_marquee', 'skill_groups', 'experiences', 'contact_info', 'hero_settings'));

commit;
