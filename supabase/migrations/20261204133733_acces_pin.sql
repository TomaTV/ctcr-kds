create type role_acces as enum ('salle', 'cuisine', 'admin');

create table acces (
  restaurant_id uuid not null references restaurants (id) on delete cascade,
  role role_acces not null,
  pin_hash text not null,
  primary key (restaurant_id, role)
);

-- Un appareil = une session Supabase anonyme, rattachée à un restaurant et un rôle après saisie du PIN.
create table sessions_acces (
  user_id uuid primary key references auth.users (id) on delete cascade,
  restaurant_id uuid not null references restaurants (id) on delete cascade,
  role role_acces not null,
  created_at timestamptz not null default now()
);

alter table acces enable row level security;
alter table sessions_acces enable row level security;

create function mon_restaurant ()
returns uuid
language sql stable security definer set search_path = public
as $$ select restaurant_id from sessions_acces where user_id = auth.uid() $$;

create function mon_role ()
returns role_acces
language sql stable security definer set search_path = public
as $$ select role from sessions_acces where user_id = auth.uid() $$;

create function deverrouiller (p_pin text)
returns role_acces
language plpgsql security definer set search_path = public, extensions
as $$
declare
  v_acces acces;
begin
  if auth.uid() is null then
    raise exception 'Session manquante';
  end if;

  select * into v_acces from acces where pin_hash = crypt(p_pin, pin_hash) limit 1;
  if v_acces is null then
    raise exception 'Code incorrect';
  end if;

  insert into sessions_acces (user_id, restaurant_id, role)
  values (auth.uid(), v_acces.restaurant_id, v_acces.role)
  on conflict (user_id) do update set restaurant_id = excluded.restaurant_id, role = excluded.role, created_at = now();

  return v_acces.role;
end;
$$;

revoke execute on function deverrouiller from public, anon;
grant execute on function deverrouiller to authenticated;

create policy "lecture de sa session" on sessions_acces for select to authenticated
  using (user_id = auth.uid());

create policy "lecture du restaurant" on restaurants for select to authenticated
  using (id = mon_restaurant());

create policy "lecture de la carte" on plats for select to authenticated
  using (restaurant_id = mon_restaurant());

create policy "admin modifie la carte" on plats for update to authenticated
  using (restaurant_id = mon_restaurant() and mon_role() = 'admin')
  with check (restaurant_id = mon_restaurant());

create policy "lecture des tables" on tables_salle for select to authenticated
  using (restaurant_id = mon_restaurant());

create policy "lecture des commandes" on commandes for select to authenticated
  using (restaurant_id = mon_restaurant());

create policy "lecture des lignes" on lignes for select to authenticated
  using (exists (select 1 from commandes c where c.id = commande_id and c.restaurant_id = mon_restaurant()));

create policy "cuisine change le statut" on lignes for update to authenticated
  using (
    mon_role() in ('cuisine', 'admin')
    and exists (select 1 from commandes c where c.id = commande_id and c.restaurant_id = mon_restaurant())
  );

revoke update on lignes from authenticated;
grant update (statut, ready_at) on lignes to authenticated;

-- Seuls la salle et l'admin envoient, et seulement vers une table de leur restaurant.
create or replace function envoyer_commande (p_table_id uuid, p_items jsonb)
returns uuid
language plpgsql security definer set search_path = public
as $$
declare
  v_restaurant_id uuid;
  v_commande_id uuid;
  v_serve_at timestamptz;
  v_item record;
begin
  if mon_role() is null or mon_role() not in ('salle', 'admin') then
    raise exception 'Accès refusé';
  end if;

  select restaurant_id into v_restaurant_id from tables_salle where id = p_table_id;
  if v_restaurant_id is null or v_restaurant_id <> mon_restaurant() then
    raise exception 'Table inconnue';
  end if;

  perform 1 from plats
  where id in (select (e ->> 'plat_id')::uuid from jsonb_array_elements(p_items) as e)
  order by id
  for update;

  for v_item in
    select p.id, p.nom, p.stock, p.actif, p.restaurant_id, sum(i.quantite)::int as quantite
    from jsonb_to_recordset(p_items) as i (plat_id uuid, quantite int)
    join plats p on p.id = i.plat_id
    group by p.id
    order by p.id
  loop
    if v_item.quantite is null or v_item.quantite <= 0 then
      raise exception 'Quantité invalide : %', v_item.nom;
    end if;
    if v_item.restaurant_id <> v_restaurant_id or not v_item.actif then
      raise exception 'Plat indisponible : %', v_item.nom;
    end if;
    if v_item.stock is not null and v_item.stock < v_item.quantite then
      raise exception 'Rupture : %', v_item.nom;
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

revoke execute on function envoyer_commande from public, anon;
grant execute on function envoyer_commande to authenticated;

-- PIN de démo : salle 1111, cuisine 2222, admin 3333
insert into acces (restaurant_id, role, pin_hash)
select '00000000-0000-0000-0000-000000000001', r, extensions.crypt(p, extensions.gen_salt('bf'))
from (values ('salle'::role_acces, '1111'), ('cuisine', '2222'), ('admin', '3333')) as v (r, p)
where exists (select 1 from restaurants where id = '00000000-0000-0000-0000-000000000001');
