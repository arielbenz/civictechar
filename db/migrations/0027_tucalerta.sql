-- TucAlerta, revisado el 6/12/2026.
-- El sitio (tucalerta.vercel.app) abre, pero su servidor en Railway
-- (tucalertaapi-production.up.railway.app) responde "Application not found" en todas las rutas:
-- no se pueden ver ni cargar alertas, y la página muestra "0 alertas activas".
-- El repo (github.com/ginona/tucalerta) se armó del 20 al 26/1/2026 y el último commit es del 19/2/2026.
-- Pausado y no Archivado: tiene menos de un año, el código es público y es para la temporada de lluvias.
-- El tema era "Seguridad", pero según su README y el sitio es para inundaciones y cortes de luz.

update projects set
  status = 'Pausado',
  reviewed_on = '2026-12-06',
  tema = 'Inundaciones',
  description = 'Alertas ciudadanas sobre un mapa de Tucumán para avisar inundaciones y cortes de luz, con votos para confirmarlas y vencimiento a las 24 horas.',
  description_en = 'Citizen alerts on a map of Tucumán to report floods and power cuts, with votes to confirm them and expiry after 24 hours.'
where slug = 'tucalerta' and status = 'Sin revisar';
