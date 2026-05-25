create extension if not exists pgcrypto;

create table if not exists animals (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid,
  name text not null,
  species text not null,
  morph text,
  sex text not null default 'unknown',
  status text not null default 'active',
  photo_url text,
  acquired_date date,
  hatch_date date,
  location text,
  sire_id uuid references animals(id),
  dam_id uuid references animals(id),
  clutch_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint animals_sex_check check (sex in ('male', 'female', 'unknown')),
  constraint animals_status_check check (status in ('active', 'watch', 'shedding', 'retired', 'deceased'))
);

create table if not exists animal_genes (
  id uuid primary key default gen_random_uuid(),
  animal_id uuid not null references animals(id) on delete cascade,
  name text not null,
  kind text not null,
  confidence text not null default 'not_recorded',
  source_note text,
  created_at timestamptz not null default now(),
  constraint animal_genes_kind_check check (kind in ('visible', 'het', 'possible_het')),
  constraint animal_genes_confidence_check check (
    confidence in ('not_recorded', 'seller_reported', 'proved_by_breeding', 'documented', 'inferred')
  )
);

create table if not exists husbandry_logs (
  id uuid primary key default gen_random_uuid(),
  animal_id uuid not null references animals(id) on delete cascade,
  record_type text not null,
  recorded_at timestamptz not null,
  payload jsonb not null default '{}'::jsonb,
  note text,
  created_at timestamptz not null default now(),
  constraint husbandry_logs_record_type_check check (
    record_type in ('feeding', 'weight', 'length', 'waste', 'shed', 'cleaning', 'health')
  )
);

create table if not exists breeding_events (
  id uuid primary key default gen_random_uuid(),
  animal_id uuid references animals(id) on delete cascade,
  event_type text not null,
  event_date date not null,
  related_animal_id uuid references animals(id),
  payload jsonb not null default '{}'::jsonb,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists animal_files (
  id uuid primary key default gen_random_uuid(),
  animal_id uuid not null references animals(id) on delete cascade,
  file_url text not null,
  file_type text not null,
  linked_entity_type text,
  linked_entity_id uuid,
  label text,
  created_at timestamptz not null default now()
);

create table if not exists share_links (
  id uuid primary key default gen_random_uuid(),
  animal_id uuid not null references animals(id) on delete cascade,
  token text not null unique,
  scope jsonb not null default '{}'::jsonb,
  disabled_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists ownership_transfer_requests (
  id uuid primary key default gen_random_uuid(),
  animal_id uuid not null references animals(id) on delete cascade,
  from_owner_id uuid,
  to_contact text,
  share_link_id uuid references share_links(id),
  status text not null default 'draft',
  payload jsonb not null default '{}'::jsonb,
  requested_at timestamptz,
  completed_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ownership_transfer_requests_status_check check (
    status in ('draft', 'sent', 'accepted', 'cancelled', 'expired')
  )
);

create index if not exists animals_owner_id_idx on animals(owner_id);
create index if not exists husbandry_logs_animal_recorded_at_idx on husbandry_logs(animal_id, recorded_at desc);
create index if not exists breeding_events_animal_event_date_idx on breeding_events(animal_id, event_date desc);
create index if not exists animal_files_animal_id_idx on animal_files(animal_id);
create index if not exists share_links_token_idx on share_links(token);
create index if not exists ownership_transfer_requests_animal_id_idx on ownership_transfer_requests(animal_id);
