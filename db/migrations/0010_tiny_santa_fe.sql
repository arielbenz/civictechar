-- Suma Tiny Santa Fe (https://tinysantafe.com), revisado el 2/12/2026: el sitio responde
-- y el desafío diario está andando. Lo hace Nicolás Cavallin (https://x.com/NicolasCavallin); el sitio no lo dice.
insert into projects
  (slug, name, province_id, place, is_national, tipo, tema, description, url, maker,
   status, reviewed_on, repo_url, open_data, review)
values
  ('tiny-santa-fe', 'Tiny Santa Fe', 'santa-fe', 'Santa Fe', false, 'Vecinos', 'Patrimonio',
   'Mapa ilustrado de la ciudad para recorrer sus lugares emblemáticos, con un desafío diario: cinco lugares nuevos para ubicar en el mapa.',
   'https://tinysantafe.com', 'Nicolás Cavallin', 'Activo', '2026-12-02', null, false, 'publicado')
on conflict (slug) do nothing;
