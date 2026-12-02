-- Sale el portal "Datos Rosario": datos.rosario.gob.ar no responde desde el 1/12/2026
-- (ni por curl ni desde el navegador). Si vuelve, se carga de nuevo con un insert.
delete from open_data_portals where name = 'Datos Rosario';
