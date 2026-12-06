-- Fichas revisadas el 6/12/2026: links que faltaban, estados con evidencia fechada y autores.
-- Cada cambio solo se aplica si el dato sigue como estaba ese día, por si alguien lo editó antes
-- desde el panel. Los links nuevos se abrieron y respondieron bien.

-- ───── Links nuevos ─────

-- Ya no es la de Railway (daba 404): sitio propio con 12 monitores y repo con commits de nov. 2026.
-- No tiene afiliación universitaria: lo hace un investigador independiente.
update projects
set url = 'https://mapa.ecosistematransparencia.com.ar/',
    repo_url = 'https://github.com/Viny2030/Mapa_Transparencia',
    maker = 'Vicente Humberto Monteverde',
    tipo = 'Vecinos',
    status = 'Activo', reviewed_on = '2026-12-06'
where slug = 'mapa-de-transparencia-del-estado' and url is null and status = 'Sin revisar';

-- "Tu Capital Cerca" en Google Play, actualizada el 18/11/2026. Se lanzó en julio de 2023.
update projects
set url = 'https://play.google.com/store/apps/details?id=com.munidigital.catamarca',
    reviewed_on = '2026-12-06'
where slug = 'cerca' and url is null;

-- El visor funciona, pero no hay novedades desde la presentación de julio de 2023.
update projects
set url = 'https://giscopade.neuquen.gov.ar/maiten/', status = 'Sin novedades', reviewed_on = '2026-12-06'
where slug = 'maiten' and url is null and status = 'Activo';

-- Lo lanzó en marzo de 2026 Juan Monteverde (Ciudad Futura); Caren Tepp solo aparecía etiquetada
-- en el posteo viral que lo originó. Además de baches suma podas y presión de agua.
update projects
set url = 'https://juanmonteverde.com.ar/mapa',
    maker = 'Ciudad Futura (Juan Monteverde)',
    description = 'Mapa de reclamos de Ciudad Futura para marcar con fotos baches, luminarias apagadas, podas pendientes y falta de presión de agua en Rosario.',
    description_en = 'Ciudad Futura''s complaints map to report, with photos, potholes, broken street lights, pending tree pruning and low water pressure in Rosario.',
    reviewed_on = '2026-12-06'
where slug = 'mapa-de-calles-rotas-de-rosario' and url is null;

-- Sitio propio con registro de avistajes; el IDEA-CONICET lo presenta como proyecto en curso (ago. 2026).
update projects
set url = 'https://www.tucanesenmijujuy.com.ar/', reviewed_on = '2026-12-06'
where slug = 'tucanes-en-mi-jujuy' and url is null;

-- La web app sigue online; el último cambio es de 2019.
update projects
set url = 'https://habitapp.org/', reviewed_on = '2026-12-06'
where slug = 'habitapp' and url is null;

-- El proyecto no tiene sitio: el link es el libro con los resultados (EUDEM, 2021).
update projects
set url = 'https://eudem.mdp.edu.ar/admin/img/ebook/playas%20sostenibles%20en%20mar%20del%20plata_digital.pdf',
    reviewed_on = '2026-12-06'
where slug = 'playas-sostenibles' and url is null;

-- Formulario lanzado en febrero de 2025, sin novedades después. El link es el anuncio oficial
-- (el formulario de Survey123 no se pudo confirmar).
update projects
set url = 'https://www.mendoza.gov.ar/prensa/el-gobierno-incorporo-un-portal-ciudadano-para-relevar-zonas-inundadas-durante-una-contingencia-climatica/',
    status = 'Sin novedades', reviewed_on = '2026-12-06'
where slug = 'portal-de-zonas-inundadas' and url is null and status = 'Sin revisar';

-- ───── Archivados, con un link que los documenta ─────

-- El mapa fue impreso; queda el video de presentación (dic. 2014).
update projects
set url = 'https://vimeo.com/115102630', status = 'Archivado', reviewed_on = '2026-12-06'
where slug = 'mapa-abierto-de-la-villa-31' and url is null and status = 'Sin novedades';

-- El sitio ya no existe; el código sigue en GitHub. Lo hicieron cuatro voluntarios en 22 horas.
update projects
set url = 'https://github.com/AcaSeDona/AcaSeDona',
    maker = 'Voluntarios (@martujohansen, @celestineia, @rusosnith y @alemohamad)',
    reviewed_on = '2026-12-06'
where slug = 'acasedona' and url is null;

-- El dominio ya no existe: copia de junio de 2015 en el Internet Archive.
update projects
set url = 'https://web.archive.org/web/20150615013828/http://www.mibarriopuntano.net/', reviewed_on = '2026-12-06'
where slug = 'mi-barrio-puntano' and url is null;

-- chequeado.com/tuitsborrados da 404: copia de noviembre de 2022.
update projects
set url = 'https://web.archive.org/web/20221109180713/https://chequeado.com/tuitsborrados/', reviewed_on = '2026-12-06'
where slug = 'tuits-borrados' and url is null;

-- El dominio quedó estacionado a fines de 2024 y hoy da error 500: última copia con contenido.
update projects
set url = 'https://web.archive.org/web/20240730064411/https://datosconcepcion.com.ar/', reviewed_on = '2026-12-06'
where slug = 'datos-concepcion' and url = 'https://datosconcepcion.com.ar';

-- ───── Cambios de estado ─────

-- El dominio congresointeractivo.org hoy es spam de apuestas; el Civic Tech Field Guide lo da por cerrado.
update projects set status = 'Archivado', reviewed_on = '2026-12-06'
where slug = 'congreso-interactivo' and status = 'Sin revisar';

-- Presentada en junio de 2021, sin rastros después ni ficha en Google Play. La descripción la mezclaba
-- con "Vivas Nos Queremos", otra app (esa sí de estudiantes de la UNNE).
update projects
set status = 'Archivado', place = 'Resistencia',
    description = 'App presentada en 2021 con comercios adheridos que daban refugio ante el acoso callejero, envío de la ubicación por SMS y remises manejados por mujeres.',
    description_en = 'App launched in 2021 listing shops that offered refuge from street harassment, with location sharing by SMS and women-driven car services.',
    reviewed_on = '2026-12-06'
where slug = 'juntas-nos-cuidamos' and status = 'Sin revisar';

-- Anunciada en 2022 y otra vez en septiembre de 2026, sin lanzamiento que se pueda confirmar.
update projects set status = 'Prototipo', reviewed_on = '2026-12-06'
where slug = 'mi-corrientes' and status = 'Sin revisar';

-- Releases y commits de oct. y nov. 2026; se usa en 19 juzgados. Lo hace DataGénero.
update projects set status = 'Activo', maker = 'DataGénero', reviewed_on = '2026-12-06'
where slug = 'aymurai' and status = 'Sin revisar';

-- La app de Android se actualizó el 16/11/2026.
update projects set status = 'Activo', reviewed_on = '2026-12-06'
where slug = 'geovin' and status = 'Sin revisar';

-- App actualizada en sept. 2026; 319 cuentas en noviembre. La hicieron dos estudiantes de Biología de la UNSa.
update projects
set status = 'Activo', maker = 'Fátima Lucero Suárez y José Francisco Bustamante Ocampo (Lilium Labs)',
    reviewed_on = '2026-12-06'
where slug = 'patitasmap' and status = 'Sin revisar';

-- La página oficial sigue vigente (archivos de oct. 2026).
update projects set reviewed_on = '2026-12-06'
where slug = 'boti' and status = 'Activo' and reviewed_on is null;

-- Presentado en julio de 2024; la última actualización publicada es de marzo de 2025.
update projects set status = 'Sin novedades', reviewed_on = '2026-12-06'
where slug = 'mapa-de-reclamos-ciudadanos' and status = 'Activo';

-- Única nota de mayo de 2023, sin lanzamiento después.
update projects set status = 'Sin novedades', reviewed_on = '2026-12-06'
where slug = 'separapp' and status = 'Prototipo';

-- El portal no responde y lo último es de 2021–2023.
update projects set status = 'Archivado', reviewed_on = '2026-12-06'
where slug = 'el-vecino-avisa' and status = 'Sin novedades';

-- reportaciudad.org hoy muestra un casino online: no se enlaza.
update projects set status = 'Archivado', reviewed_on = '2026-12-06'
where slug = 'reporta-ciudad' and status in ('Sin novedades', 'Pausado');

-- ───── Autores que faltaban ─────

update projects set maker = 'Enzo Notario', reviewed_on = '2026-12-06'
where slug = 'argentinadatos' and maker is null;

update projects set maker = 'Inteligencia Colaborativa para el Desarrollo (ICD)', reviewed_on = '2026-12-06'
where slug = 'radar-cultural' and maker is null;
