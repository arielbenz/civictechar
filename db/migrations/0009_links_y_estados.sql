-- Links encontrados y verificados el 2/12/2026 (issue #3) y estados de proyectos "Sin revisar" (issue #4).
-- Cada link respondió ese día y el título de la página coincide con el proyecto.

-- Google Play (también está en App Store). El municipio la está integrando a Mi Docta.
update projects set url = 'https://play.google.com/store/apps/details?id=com.munidigital.municiudadano_cordoba' where slug = 'app-ciudadana' and url is null;
-- Google Play.
update projects set url = 'https://play.google.com/store/apps/details?id=ar.gob.smt.ciudadana' where slug = 'ciudad-smt' and url is null;
-- Sitio propio.
update projects set url = 'https://ciudadabierta.org/' where slug = 'ciudad-abierta' and url is null;
-- El geoportal.
update projects set url = 'https://geoportalciudadano.ciudaddemendoza.gob.ar/' where slug = 'geoportal-ciudadano' and url is null;
-- Página oficial de la IDE, que lleva al GeoNode.
update projects set url = 'https://www.santarosa.gob.ar/ide/' where slug = 'ide-santa-rosa' and url is null;
-- Página oficial del programa: el mapa (mapatecnologico.rionegro.gov.ar) daba 503 el 2/12/2026.
update projects set url = 'https://rionegro.gov.ar/programa/220/mapa-tecnologico' where slug = 'mapa-tecnologico-rionegrino' and url is null;
update projects set url = 'https://puenty.com.ar/' where slug = 'puenty' and url is null;
update projects set url = 'https://reporty.com.ar/' where slug = 'reporty' and url is null;
update projects set url = 'https://serviciosgo.sde.gob.ar/' where slug = 'serviciosgo' and url is null;
update projects set url = 'https://yoresuelvo.gob.ar/' where slug = 'yo-resuelvo' and url is null;
update projects set url = 'https://www.mapamyas.org/' where slug = 'mapa-de-homenajes-a-malvinas' and url is null;
-- El uMap, linkeado desde la nota de la FTS-UNER.
update projects set url = 'https://umap.openstreetmap.fr/es/map/mapa-desaparecides-entrerrianes_938119' where slug = 'mapa-de-entrerrianos-desaparecidos' and url is null;
update projects set url = 'https://participa.rosario.gob.ar/' where slug = 'rosario-participa' and url is null;
-- Página oficial de "App Santa Fe", el nombre con el que salió.
update projects set url = 'https://santafeciudad.gov.ar/appsantafe/' where slug = 'la-muni-en-tu-celu' and url is null;
-- El Google My Maps.
update projects set url = 'https://www.google.com/maps/d/viewer?mid=172qqI1iHc0C49d73gwc51xv_skBwm04' where slug = 'mapa-vecinal-del-delito' and url is null;
update projects set url = 'https://www.cazadoresdecrecidas.unc.edu.ar/' where slug = 'cazadores-de-crecidas' and url is null;
-- Solo responde por http.
update projects set url = 'http://dineroypolitica.org/' where slug = 'dinero-y-politica' and url is null;
-- Repositorio del hacklab.
update projects set url = 'https://github.com/rlyehlab/eter-monitor' where slug = 'eter' and url is null;
-- App Store.
update projects set url = 'https://apps.apple.com/ar/app/rga-ciudadana/id1520445739' where slug = 'rga-ciudadana' and url is null;
update projects set url = 'https://www.unidosconstruimos.com.ar/' where slug = 'unidos-construimos' and url is null;
update projects set url = 'https://vla-real.ar/' where slug = 'vla-real' and url is null;
-- Página del proyecto en FARN.
update projects set url = 'https://farn.org.ar/coact-justicia-ambiental/' where slug = 'coact' and url is null;

-- Estados que eran "Sin revisar", con lo que se pudo comprobar.
-- Funcionan y tienen actividad en 2026.
update projects set status = 'Activo', reviewed_on = '2026-12-02' where slug in ('rga-ciudadana', 'unidos-construimos', 'vla-real') and status = 'Sin revisar';
-- El sitio sigue, pero sin novedades: Cazadores de Crecidas desde 2020 y ETER desde 2020 (último cambio en el repo).
update projects set status = 'Pausado', reviewed_on = '2026-12-02' where slug in ('cazadores-de-crecidas', 'eter') and status = 'Sin revisar';
-- Dinero y Política: datos de las elecciones 2007-2011. Mi barrio puntano: el dominio ya no existe.
-- Tuits borrados: chequeado.com/tuitsborrados da 404 (Politwoops dejó de funcionar en 2023).
update projects set status = 'Archivado', reviewed_on = '2026-12-02' where slug in ('dinero-y-politica', 'mi-barrio-puntano', 'tuits-borrados') and status = 'Sin revisar';

-- Quién los hace, según el propio sitio de cada proyecto.
update projects set maker = 'Fundación Poder Ciudadano (desarrollo: GarageLab)' where slug = 'dinero-y-politica' and maker is null;
update projects set maker = 'Universidad Nacional de Córdoba (FCEFyN) y CONICET' where slug = 'cazadores-de-crecidas' and maker is null;
