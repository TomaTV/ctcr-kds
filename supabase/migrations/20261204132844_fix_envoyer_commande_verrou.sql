create or replace function envoyer_commande (p_table_id uuid, p_items jsonb)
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
