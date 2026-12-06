-- Logos, repos y ayuda pedida, con evidencia (ver el PR).
-- Cada update solo toca el campo si sigue vacío, así no pisa lo que se haya cargado a mano.

-- Logos: proyectos cuyo sitio tiene ícono propio, pero que el servicio de favicons no encuentra.
update projects set logo_url = v.logo from (values
  ('caza-mosquitos', 'http://cazamosquitos.com.ar/wp-content/uploads/2020/03/cropped-logo-1-192x192.png'),
  ('presupuesto-participativo-raiz', 'https://presupuestoparticipativo.ar/logo192.png'),
  ('geoportal-ciudadano', 'https://geoportalciudadano.ciudaddemendoza.gob.ar/assets/images/favicon.png'),
  ('mapa-de-calles-rotas-de-rosario', 'https://juanmonteverde.com.ar/point.webp'),
  ('habitapp', 'https://habitapp.org/assets/icon/favicon.ico'),
  ('tucalerta', 'https://tucalerta.vercel.app/favicon.svg')
) as v(slug, logo)
where projects.slug = v.slug and projects.logo_url is null;

-- Repos públicos: el sitio del proyecto enlaza al repo, o el repo apunta al sitio, o es de quien lo hace.
update projects set repo_url = v.repo from (values
  ('poblaciones', 'https://github.com/poblaciones/poblaciones'),
  ('aymurai', 'https://github.com/AymurAI/aymurai'),
  ('edia', 'https://github.com/fvialibre/edia'),
  ('tucalerta', 'https://github.com/ginona/tucalerta'),
  ('reporty', 'https://github.com/Facudominguez7/Reporty'),
  ('cota-cero', 'https://github.com/arielbenz/cotacero'),
  ('acasedona', 'https://github.com/AcaSeDona/AcaSeDona'),
  ('eter', 'https://github.com/rlyehlab/eter-monitor')
) as v(slug, repo)
where projects.slug = v.slug and projects.repo_url is null;

-- Ayuda pedida: Puenty tiene un botón "Donar" en su home.
update projects set help_wanted = array['Financiamiento']
where slug = 'puenty' and cardinality(help_wanted) = 0;
