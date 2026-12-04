insert into restaurants (id, nom) values
  ('00000000-0000-0000-0000-000000000001', 'Brasserie de démo');

insert into tables_salle (restaurant_id, numero, couverts)
select '00000000-0000-0000-0000-000000000001', n, case when n % 3 = 0 then 6 else 4 end
from generate_series(1, 15) as n;

insert into plats (restaurant_id, nom, poste, prep_minutes, prix_cents, stock) values
  ('00000000-0000-0000-0000-000000000001', 'Bœuf bourguignon', 'chaud', 40, 2200, 12),
  ('00000000-0000-0000-0000-000000000001', 'Entrecôte frites', 'chaud', 20, 2600, 20),
  ('00000000-0000-0000-0000-000000000001', 'Confit de canard', 'chaud', 25, 2300, 10),
  ('00000000-0000-0000-0000-000000000001', 'Croque-monsieur', 'chaud', 10, 1300, null),
  ('00000000-0000-0000-0000-000000000001', 'Soupe à l''oignon', 'chaud', 15, 900, 15),
  ('00000000-0000-0000-0000-000000000001', 'Œuf mayonnaise', 'froid', 5, 700, null),
  ('00000000-0000-0000-0000-000000000001', 'Poireaux vinaigrette', 'froid', 5, 800, 10),
  ('00000000-0000-0000-0000-000000000001', 'Salade de chèvre chaud', 'froid', 12, 1500, 14),
  ('00000000-0000-0000-0000-000000000001', 'Tartare de bœuf', 'froid', 10, 1900, 8),
  ('00000000-0000-0000-0000-000000000001', 'Mousse au chocolat', 'dessert', 5, 800, null),
  ('00000000-0000-0000-0000-000000000001', 'Crème brûlée', 'dessert', 8, 850, 12),
  ('00000000-0000-0000-0000-000000000001', 'Profiteroles', 'dessert', 10, 950, 6);
