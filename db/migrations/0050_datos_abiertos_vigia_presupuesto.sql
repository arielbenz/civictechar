-- Vigía (0048) y Presupuesto 2027 (0047) entraron sin la marca de datos abiertos. En el sitio esa marca
-- quiere decir "usa o publica datos abiertos o públicos" (como en el formulario de carga), y las dos
-- trabajan con datos oficiales: el Boletín Oficial, el Congreso y el BCRA, y los documentos del presupuesto.

update projects
   set open_data = true
 where slug in ('vigia', 'presupuesto-2027') and not open_data;
