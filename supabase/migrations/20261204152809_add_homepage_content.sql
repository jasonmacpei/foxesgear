alter table public.settings
  add column if not exists homepage_copy jsonb,
  add column if not exists homepage_logo_path text;
