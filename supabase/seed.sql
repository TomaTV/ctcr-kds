insert into restaurants (id, nom) values
  ('00000000-0000-0000-0000-000000000001', 'Pizzeria de démo');

insert into tables_salle (restaurant_id, numero, couverts)
select '00000000-0000-0000-0000-000000000001', n, case when n % 3 = 0 then 6 else 4 end
from generate_series(1, 15) as n;

insert into plats (restaurant_id, nom, poste, prep_minutes, prix_cents, stock) values
  ('00000000-0000-0000-0000-000000000001', 'Bruschetta tomate basilic', 'froid', 6, 750, 20),
  ('00000000-0000-0000-0000-000000000001', 'Burrata et tomates anciennes', 'froid', 5, 1250, 8),
  ('00000000-0000-0000-0000-000000000001', 'Salade César', 'froid', 8, 1450, 15),
  ('00000000-0000-0000-0000-000000000001', 'Carpaccio de bœuf', 'froid', 7, 1550, 10),
  ('00000000-0000-0000-0000-000000000001', 'Pizza Margherita', 'chaud', 12, 1150, 30),
  ('00000000-0000-0000-0000-000000000001', 'Pizza Regina', 'chaud', 12, 1350, 25),
  ('00000000-0000-0000-0000-000000000001', 'Pizza 4 fromages', 'chaud', 12, 1450, 20),
  ('00000000-0000-0000-0000-000000000001', 'Pizza Calzone', 'chaud', 14, 1450, 15),
  ('00000000-0000-0000-0000-000000000001', 'Pizza Diavola', 'chaud', 12, 1400, 20),
  ('00000000-0000-0000-0000-000000000001', 'Tagliatelles carbonara', 'chaud', 14, 1450, 20),
  ('00000000-0000-0000-0000-000000000001', 'Penne all''arrabbiata', 'chaud', 12, 1250, 20),
  ('00000000-0000-0000-0000-000000000001', 'Lasagnes à la bolognaise', 'chaud', 25, 1550, 12),
  ('00000000-0000-0000-0000-000000000001', 'Risotto aux champignons', 'chaud', 22, 1650, 10),
  ('00000000-0000-0000-0000-000000000001', 'Escalope milanaise', 'chaud', 18, 1850, 10),
  ('00000000-0000-0000-0000-000000000001', 'Tiramisu', 'dessert', 3, 750, 15),
  ('00000000-0000-0000-0000-000000000001', 'Panna cotta fruits rouges', 'dessert', 3, 700, 12),
  ('00000000-0000-0000-0000-000000000001', 'Café gourmand', 'dessert', 5, 850, null);

-- PIN de démo : salle 1111, cuisine 2222, admin 3333
insert into acces (restaurant_id, role, pin_hash)
select '00000000-0000-0000-0000-000000000001', r, extensions.crypt(p, extensions.gen_salt('bf'))
from (values ('salle'::role_acces, '1111'), ('cuisine', '2222'), ('admin', '3333')) as v (r, p)
on conflict do nothing;
