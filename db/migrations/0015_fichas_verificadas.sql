-- Fichas revisadas a mano el 4/12/2026, después de la auditoría del sitio. Eran "Activo" sin fecha
-- de verificación, o tenían links que terminaban en el archivo histórico de la Ciudad.
-- Cada update solo cambia la ficha si sigue como estaba, por si alguien la actualizó antes.

-- ───── Siguen activas: fecha de verificación y, donde hizo falta, link nuevo ─────

-- La página oficial de la Ciudad la sigue promocionando; la app se actualizó en agosto de 2025.
-- El link de BA 147 terminaba en buenosaires.gob.ar/gcaba_historico.
update projects
set url = 'https://buenosaires.gob.ar/innovacionytransformaciondigital/ba-colaborativa',
    reviewed_on = '2026-12-04'
where slug = 'ba-colaborativa' and url = 'https://buenosaires.gob.ar/ba-147';

-- 462 datasets, algunos actualizados el 2 y el 3/12/2026. La dirección vieja va al archivo histórico.
update projects
set url = 'https://data.buenosaires.gob.ar', reviewed_on = '2026-12-04'
where slug = 'buenos-aires-data' and url = 'https://buenosaires.gob.ar/datosabiertos';

-- Reclamos cargados el mismo 4/12/2026 y artículos de noviembre.
update projects set reviewed_on = '2026-12-04'
where slug = 'ciudad-abierta' and status = 'Activo' and reviewed_on is null;

-- Notas publicadas el 2 y el 3/12/2026. La descripción anterior no decía qué hace.
update projects
set url = 'https://www.desconfio.org',
    description = 'Combate la desinformación con chequeos, capacitación en verificación para periodistas, alfabetización mediática y herramientas con IA.',
    description_en = 'Fights disinformation with fact-checks, verification training for journalists, media literacy and AI-powered tools.',
    reviewed_on = '2026-12-04'
where slug = 'desconfio' and url = 'https://desconfio.org';

-- 24 municipios de Córdoba con edición 2026; algunos votando en diciembre.
update projects set reviewed_on = '2026-12-04'
where slug = 'presupuesto-participativo-raiz' and status = 'Activo' and reviewed_on is null;

-- Votación del Presupuesto Participativo 2027 abierta hasta el 16/12/2026.
update projects set reviewed_on = '2026-12-04'
where slug = 'rosario-participa' and status = 'Activo' and reviewed_on is null;

-- Boti queda como está: el link responde y la página sigue en el sitio nuevo de la Ciudad,
-- pero no encontramos una señal con fecha para darlo por verificado.

-- ───── Cambian de estado ─────

-- El último commit real del software es de mayo de 2020 (lo que vino después son PRs automáticos).
-- Democracia en Red sigue activa, con otra suite: DemocraciaOS (democraciaos.org).
update projects set status = 'Archivado', reviewed_on = '2026-12-04'
where slug = 'democracyos' and status = 'Activo';

-- El sitio responde, pero no tiene nada posterior a 2024, el repo está frenado desde 2019 y
-- la última nota de ACIJ sobre el proyecto es de 2022.
update projects set status = 'Sin novedades', reviewed_on = '2026-12-04'
where slug = 'caminos-de-la-villa' and status = 'Activo';

-- Los mapas siguen cargando, pero la página que los presentaba quedó en el archivo histórico
-- de la Ciudad y no hay fechas de actualización. El link va directo al buscador.
update projects
set url = 'https://epok.buenosaires.gob.ar/mapasadmin/mapa_embebido/buscador_de_accesibilidad',
    status = 'Sin novedades',
    reviewed_on = '2026-12-04'
where slug = 'mapa-colaborativo-ba'
  and url = 'https://buenosaires.gob.ar/vicejefatura/ba-discapacidad/mapa-colaborativo-ba';

-- ───── Otros datos ─────

-- Lo hace la Fundación Poder Ciudadano. Sigue con http://: el sitio no acepta https.
update projects set tipo = 'ONG'
where slug = 'dinero-y-politica' and tipo is null;

-- El portal de datos abiertos de CABA (sección "Datos abiertos para construir").
update open_data_portals set url = 'https://data.buenosaires.gob.ar'
where province_id = 'caba' and url = 'https://buenosaires.gob.ar/datosabiertos';
