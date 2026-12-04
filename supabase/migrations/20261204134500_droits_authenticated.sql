-- Le projet n'accorde aucun droit par défaut aux rôles de l'API : tout est explicite, la RLS filtre ensuite.
grant usage on schema public to authenticated;
grant select on restaurants, plats, tables_salle, commandes, lignes, sessions_acces to authenticated;
grant update (stock, prep_minutes, actif) on plats to authenticated;
grant update (statut, ready_at) on lignes to authenticated;
grant execute on function mon_restaurant, mon_role to authenticated;
