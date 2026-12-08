-- Temas ordenados: de 40 a 20. Había 26 temas con uno o dos proyectos, que llenaban el filtro del mapa
-- y caían en páginas de tema sin indexar (piden 3 o más, ver TEMA_MIN_INDEX en src/lib/temas.ts).
-- Cada tema suelto pasa al más cercano; la lista que ofrecen el formulario y la IA es TEMAS
-- en src/lib/types.ts. Al 8/12/2026, cada cambio toca los proyectos anotados.
-- Solo cambia proyectos con ese tema exacto: si alguien ya lo corrigió a mano, no se toca.

update projects set tema = v.nuevo
  from (values
    ('Calles',                    'Reclamos'),           -- mapa-de-calles-rotas-de-rosario
    ('Datos sociales',            'Datos abiertos'),     -- geoportal-socio-territorial
    ('Espacios verdes',           'Ambiente'),           -- maiten
    ('Reciclaje',                 'Ambiente'),           -- separapp
    ('Legislativo',               'Participación'),      -- congreso-interactivo
    ('Elecciones',                'Participación'),      -- yo-voto-informado
    ('Ríos',                      'Inundaciones'),       -- cazadores-de-crecidas
    ('Emergencias',               'Inundaciones'),       -- acasedona (donaciones por las inundaciones de 2015)
    ('Memoria',                   'Patrimonio'),         -- mapa-de-entrerrianos-desaparecidos, mapa-de-homenajes-a-malvinas
    ('Historia',                  'Patrimonio'),         -- santa-fe-mi-barrio
    ('Financiamiento político',   'Transparencia'),      -- dinero-y-politica
    ('Aves',                      'Biodiversidad'),      -- ebird-argentina
    ('Semillas',                  'Biodiversidad'),      -- bioleft
    ('Género',                    'Seguridad'),          -- juntas-nos-cuidamos (refugio ante el acoso callejero)
    ('Vivienda',                  'Vivienda y barrios'), -- habitapp
    ('Espacio urbano',            'Vivienda y barrios'), -- caries-urbanas
    ('Barrios populares',         'Vivienda y barrios'), -- caminos-de-la-villa, mapa-abierto-de-la-villa-31
    ('Economía del conocimiento', 'Trabajo'),            -- mapa-tecnologico-rionegrino
    ('Tránsito',                  'Transporte'),         -- cortes-de-calle
    ('Frontera',                  'Transporte'),         -- puenty (espera en los puentes a Encarnación y Foz)
    ('Vinchucas',                 'Salud'),              -- geovin
    ('Mascotas',                  'Animales'),           -- chicho-ar
    ('Alimentación',              'Inclusión'),          -- mapa-de-la-solidaridad (merenderos)
    ('Otro',                      'Cultura')             -- radar-cultural
  ) as v(viejo, nuevo)
 where projects.tema = v.viejo;
