-- Adónde redirige el link de un proyecto cuando termina en otro sitio (lo guarda el robot semanal).
-- Sirve para avisar una sola vez por destino: un dominio vencido puede quedar en manos de otro y
-- mandar a spam aunque responda 200, y el robot antes lo daba por vivo.
alter table projects add column if not exists link_moved_to text;

-- Links revisados a mano el 4/12/2026 (auditoría del sitio).

-- democracyos.org venció y ahora redirige a sitios de descargas que no tienen nada que ver.
-- El software sigue publicado (y con actividad) en GitHub.
update projects set url = 'https://github.com/DemocracyOS/democracyos'
where slug = 'democracyos' and url = 'https://democracyos.org';

-- El subdominio waia.untdf.edu.ar ya no existe; la app sigue publicada en la App Store.
update projects set url = 'https://apps.apple.com/ar/app/waia/id1563279838'
where slug = 'waia' and url = 'https://waia.untdf.edu.ar';

-- El certificado HTTPS venció el 1/1/2025: con https el navegador muestra una advertencia de seguridad.
-- Por http el sitio responde bien. Volver a https cuando lo renueven.
update projects set url = 'http://cazamosquitos.com.ar'
where slug = 'caza-mosquitos' and url = 'https://cazamosquitos.com.ar';

-- El sitio de Railway da 404. Sin link, la ficha invita a quien lo conozca a pasarlo.
update projects set url = null
where slug = 'mapa-de-transparencia-del-estado'
  and url = 'https://mapatransparencia-production.up.railway.app';

-- La UNC mudó el presupuesto participativo a un dominio propio.
update projects set url = 'https://presupuestoparticipativo.ar'
where slug = 'presupuesto-participativo-raiz'
  and url = 'https://presupuestoparticipativo.unc.edu.ar';
