create table public.product_variant_options (
  id integer generated always as identity primary key,
  kind text not null check (kind in ('color', 'size')),
  label text not null check (
    char_length(label) between 1 and 80 and label !~ '^[[:space:]]|[[:space:]]$'
  ),
  selected_by_default boolean not null default false
);

create unique index product_variant_options_kind_label_key
  on public.product_variant_options (kind, lower(label));

alter table public.product_variant_options enable row level security;
revoke all on table public.product_variant_options from public, anon, authenticated;
grant select, delete on table public.product_variant_options to authenticated;
grant insert (kind, label, selected_by_default), update (label, selected_by_default)
  on table public.product_variant_options to authenticated;

create policy product_variant_options_admin_access on public.product_variant_options
  for all to authenticated
  using ((select private.is_admin(auth.uid())))
  with check ((select private.is_admin(auth.uid())));

insert into public.product_variant_options (kind, label, selected_by_default) values
  ('color', 'Green', true),
  ('color', 'Black', true),
  ('color', 'White', true),
  ('color', 'Pink', false),
  ('color', 'Purple', false),
  ('size', 'Youth S', true),
  ('size', 'Youth M', true),
  ('size', 'Youth L', true),
  ('size', 'Adult S', true),
  ('size', 'Adult M', true),
  ('size', 'Adult L', true),
  ('size', 'Adult XL', true),
  ('size', 'Adult XXL', true);
