-- Correcciones de fichas publicadas el 10/12/2026, al armar los posts de los proyectos nuevos.
-- Cada una solo si la ficha sigue como estaba: no pisa lo que se haya cambiado desde el panel.

-- Remo litoral es una comunidad que arma encuentros en Santa Fe y Paraná: no es de alcance nacional
-- ni de ciencia ciudadana. Va en Santa Fe (la provincia de la ciudad que nombra primero) y como
-- Vecinos (un grupo de personas sin organización).
update projects
   set province_id = 'santa-fe', is_national = false, place = 'Santa Fe y Paraná', tipo = 'Vecinos'
 where slug = 'remo-litoral' and is_national and tipo = 'Ciencia ciudadana';

-- Tildes en los nombres. El slug queda igual, así la dirección de la ficha no cambia.
update projects set name = '¿En qué anda LegisCABA?'
 where slug = 'en-que-anda-legiscaba' and name = '¿En que anda LegisCABA?';

update projects set name = '¿Cuánto deben?'
 where slug = 'cuanto-deben' and name = '¿Cuanto deben?';
