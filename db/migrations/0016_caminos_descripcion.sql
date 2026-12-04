-- Caminos de la Villa: la descripción decía que los vecinos reportan la falta de servicios, pero hoy
-- el sitio sirve para seguir la urbanización de las villas porteñas (obras en el mapa, avance por barrio).
-- Revisado el 4/12/2026. Solo cambia si sigue la descripción anterior.
update projects
set description = 'Seguimiento de la urbanización de las villas porteñas: cada obra en el mapa, cuánto avanzó cada barrio y la información para participar.',
    description_en = 'Tracks the redevelopment of Buenos Aires villas: each public work on a map, how far each neighborhood has come and the information to take part.'
where slug = 'caminos-de-la-villa'
  and description = 'Mapas de los barrios populares porteños donde los vecinos reportan la falta de servicios y siguen las obras.';
