-- Tres proyectos nuevos, revisados el 29/12/2026.
--
--   - ¿A dónde va?: de Matías Valdez (presentado en X el 26/12/2026). Usa datos del Ministerio de Economía y el
--     INDEC. El repositorio es público, pero no tiene licencia, así que va sin repo_url.
--   - El Caballito: el sitio no está firmado. Lo presentó Juli Micó en X el 09/12/2026 como proyecto propio.
--     Datos del INDEC, el BCRA y datos.gob.ar.
--   - Conci: asistente por WhatsApp del Concejo Deliberante de San Salvador de Jujuy, presentado en diciembre de
--     2026. No tiene sitio propio: va el link a la nota oficial. No se probó la conversación.
--
-- No carga nada si ya existe el mismo slug o link.

insert into projects (slug, name, province_id, place, is_national, tipo, tema, status, url,
                      open_data, maker, description, description_en, reviewed_on, review)
select v.slug, v.name, v.province_id, v.place, v.is_national, v.tipo::project_type, v.tema,
       'Activo'::project_status, v.url, v.open_data, v.maker, v.description, v.description_en,
       date '2026-12-29', 'publicado'
  from (values
  ('a-donde-va', '¿A dónde va?', null, 'Alcance nacional', true, 'Vecinos', 'Transparencia',
   'https://matiasvaldez1.github.io/a-donde-va/', true, 'Matías Valdez',
   'Muestra en qué gastó cada provincia de cada $100, en un mapa y con comparaciones entre provincias. Usa datos oficiales, dice de dónde sale cada monto y aclara que gastar más no es lo mismo que gestionar mejor.',
   'Shows how each Argentine province spent every 100 pesos, on a map and with side-by-side comparisons. Uses official data, says where each amount comes from and notes that spending more is not the same as managing better.'),
  ('el-caballito', 'El Caballito', null, 'Alcance nacional', true, 'Vecinos', 'Datos abiertos',
   'https://el-caballito.vercel.app', true, 'Juli Micó',
   'La situación del país explicada en frases simples y gráficos: precios, empleo, pobreza, dólar, comercio y cuentas del Estado. Usa datos oficiales, muestra la fuente de cada uno y avisa cuando está atrasada.',
   'Argentina''s situation in plain sentences and charts: prices, jobs, poverty, the dollar, trade and public accounts. Uses official data, shows the source of each figure and warns when it is out of date.'),
  ('conci-concejo-jujuy', 'Conci', 'jujuy', 'San Salvador de Jujuy', false, 'Gobierno', 'Inteligencia artificial',
   'https://cdjujuy.gob.ar/lanzamiento/conci-el-asistente-de-ia-para-conocer-ordenanzas-y-el-trabajo-legislativo/',
   false, 'Concejo Deliberante de San Salvador de Jujuy',
   'Asistente de IA por WhatsApp del Concejo Deliberante de San Salvador de Jujuy. Sirve para consultar ordenanzas, saber quiénes son los concejales y qué proyectos presentaron, y mandar sugerencias.',
   'AI assistant on WhatsApp run by the city council of San Salvador de Jujuy. Use it to look up local ordinances, find out who the council members are and what they have proposed, and send suggestions.')
  ) as v(slug, name, province_id, place, is_national, tipo, tema, url, open_data, maker, description, description_en)
 where not exists (
   select 1 from projects p
    where p.slug = v.slug or lower(rtrim(p.url, '/')) = lower(rtrim(v.url, '/')));
