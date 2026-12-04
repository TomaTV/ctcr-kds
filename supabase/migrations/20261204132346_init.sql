create type poste as enum ('chaud', 'froid', 'dessert');
create type statut_commande as enum ('envoyee', 'servie', 'annulee');
create type statut_ligne as enum ('en_attente', 'en_cours', 'pret', 'servi');

create table restaurants (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  created_at timestamptz not null default now()
);

create table plats (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants (id) on delete cascade,
  nom text not null,
  poste poste not null,
  prep_minutes int not null check (prep_minutes > 0),
  prix_cents int not null check (prix_cents >= 0),
  stock int check (stock >= 0),
  actif boolean not null default true,
  created_at timestamptz not null default now()
);

comment on column plats.stock is 'Portions restantes. null = non suivi.';

create table tables_salle (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants (id) on delete cascade,
  numero int not null,
  couverts int not null default 4,
  unique (restaurant_id, numero)
);

create table commandes (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants (id) on delete cascade,
  table_id uuid not null references tables_salle (id),
  statut statut_commande not null default 'envoyee',
  serve_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table lignes (
  id uuid primary key default gen_random_uuid(),
  commande_id uuid not null references commandes (id) on delete cascade,
  plat_id uuid not null references plats (id),
  quantite int not null default 1 check (quantite > 0),
  statut statut_ligne not null default 'en_attente',
  start_at timestamptz not null,
  ready_at timestamptz
);

create index on plats (restaurant_id);
create index on commandes (restaurant_id, created_at);
create index on lignes (commande_id);

alter table restaurants enable row level security;
alter table plats enable row level security;
alter table tables_salle enable row level security;
alter table commandes enable row level security;
alter table lignes enable row level security;

-- Envoi d'une commande en cuisine : vérifie et déduit le stock, calcule l'heure de lancement
-- de chaque plat pour que toute la table soit servie en même temps (cf. src/lib/timing.js).
-- items : [{"plat_id": "...", "quantite": 2}, ...]
create function envoyer_commande (p_table_id uuid, p_items jsonb)
returns uuid
language plpgsql
as $$
declare
  v_restaurant_id uuid;
  v_commande_id uuid;
  v_serve_at timestamptz;
  v_item record;
begin
  select restaurant_id into v_restaurant_id from tables_salle where id = p_table_id;
  if v_restaurant_id is null then
    raise exception 'Table inconnue';
  end if;

  for v_item in
    select p.id, p.nom, p.stock, p.actif, p.restaurant_id, sum(i.quantite)::int as quantite
    from jsonb_to_recordset(p_items) as i (plat_id uuid, quantite int)
    join plats p on p.id = i.plat_id
    group by p.id
    order by p.id
    for update of p
  loop
    if v_item.restaurant_id <> v_restaurant_id or not v_item.actif then
      raise exception 'Plat indisponible : %', v_item.nom;
    end if;
    if v_item.stock is not null and v_item.stock < v_item.quantite then
      raise exception 'Rupture : %', v_item.nom using errcode = 'P0001';
    end if;
    update plats set stock = stock - v_item.quantite where id = v_item.id and stock is not null;
  end loop;

  select now() + make_interval(mins => max(p.prep_minutes)) into v_serve_at
  from jsonb_to_recordset(p_items) as i (plat_id uuid, quantite int)
  join plats p on p.id = i.plat_id;

  if v_serve_at is null then
    raise exception 'Commande vide';
  end if;

  insert into commandes (restaurant_id, table_id, serve_at)
  values (v_restaurant_id, p_table_id, v_serve_at)
  returning id into v_commande_id;

  insert into lignes (commande_id, plat_id, quantite, start_at)
  select v_commande_id, p.id, i.quantite, v_serve_at - make_interval(mins => p.prep_minutes)
  from jsonb_to_recordset(p_items) as i (plat_id uuid, quantite int)
  join plats p on p.id = i.plat_id;

  return v_commande_id;
end;
$$;

revoke execute on function envoyer_commande from public, anon, authenticated;

alter publication supabase_realtime add table plats, commandes, lignes;
