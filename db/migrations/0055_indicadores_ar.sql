-- indicadores.ar, encontrado en argentino.dev, abierto y revisado el 29/12/2026.
--
--   - Al pie dice "Hecho por BAUI" (baui.ar, empresa de software de Buenos Aires): va como Emprendimiento.
--   - El sitio se llama "Indicadores Argentina". Acá figura con su dirección, para no confundirlo con
--     "Indicadores de Argentina" (indicadores-de-argentina), que es otro proyecto.
--   - Las leyes, los contratos, los boletines y el gasto se ven gratis y sin cuenta. También tiene servicios
--     para empresas (seguimiento y puntaje de clientes) y un buscador de personas: por eso el link va a la
--     sección de leyes y la descripción habla solo de la parte pública.
--
-- No carga nada si ya existe el mismo slug o link.

insert into projects (slug, name, province_id, place, is_national, tipo, tema, status, url,
                      open_data, maker, description, description_en, reviewed_on, review)
select 'indicadores-ar', 'indicadores.ar', null, 'Alcance nacional', true, 'Emprendimiento'::project_type,
       'Transparencia', 'Activo'::project_status, 'https://indicadores.ar/legislacion', true, 'BAUI',
       'Explica las leyes en lenguaje simple y dice si siguen vigentes y qué les cambiaron. También muestra a quién le compra el Estado, en qué se gastan los impuestos y un resumen con IA de los boletines oficiales.',
       'Explains Argentine laws in plain language and shows whether they are still in force and what changed. Also covers who the government buys from, how taxes are spent and AI summaries of the official gazettes.',
       date '2026-12-29', 'publicado'
 where not exists (
   select 1 from projects p
    where p.slug = 'indicadores-ar'
       or lower(rtrim(p.url, '/')) in ('https://indicadores.ar', 'https://indicadores.ar/legislacion'));
