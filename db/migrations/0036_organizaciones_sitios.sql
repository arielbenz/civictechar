-- Organizaciones: sitio y descripción (relevamiento del 9/12/2026). Cada sitio se abrió ese día y cada
-- descripción sale de la fuente anotada arriba de su fila. Solo completa lo que está vacío: no pisa lo que
-- ya esté cargado o se haya editado desde el panel.
-- Quedaron afuera tres dudosas (Destapiadas, Lilium Labs y la Municipalidad de Leandro N. Alem) y quedan sin
-- sitio las que no tienen uno propio o está caído: Congreso Interactivo y GarageLab (sus dominios hoy son
-- de apuestas), Datos Concepción (error 500), la UNR (no respondió), Río Negro INNOVA (disuelta por la
-- Ley 5738), God Studio, MP La Dignidad, RedCicladores y Fundación Ushuaia XXI (sin sitio propio).
-- Poder Ciudadano y Fundación Conocimiento Abierto tienen el certificado HTTPS vencido: el sitio es el
-- oficial igual.

update organizations o
   set url = coalesce(o.url, v.url),
       description = coalesce(o.description, v.description)
  from (values
  -- abrimos-info: https://abrimos.info
  ('abrimos-info', 'https://abrimos.info'::text, 'Organización fundada en México que arma infraestructura digital con información pública para las democracias de América Latina.'::text),
  -- acij: https://acij.org.ar
  ('acij', 'https://acij.org.ar'::text, 'Asociación Civil por la Igualdad y la Justicia: trabaja contra la pobreza y la discriminación y por instituciones democráticas y transparentes.'::text),
  -- adc: https://adc.org.ar
  ('adc', 'https://adc.org.ar'::text, 'Organización de la sociedad civil fundada en 1995 que defiende y promueve los derechos civiles en la Argentina y América Latina.'::text),
  -- asteroid: https://www.descubre.vc/en/asteroid
  ('asteroid', 'https://www.asteroidtechs.com/es'::text, 'Emprendimiento argentino que desarrolla tecnología para la accesibilidad, como la app Háblalo para personas con dificultades para comunicarse.'::text),
  -- aves-argentinas: https://www.avesargentinas.org.ar/quienes-somos
  ('aves-argentinas', 'https://www.avesargentinas.org.ar'::text, 'Entidad civil sin fines de lucro que trabaja para revalorizar el vínculo de las personas con la naturaleza y desarrolla proyectos de conservación.'::text),
  -- camara-de-diputados: https://www.hcdn.gob.ar
  ('camara-de-diputados', 'https://www.hcdn.gob.ar'::text, 'Cámara baja del Congreso de la Nación Argentina.'::text),
  -- cele-universidad-de-palermo: https://www.palermo.edu/cele/
  ('cele-universidad-de-palermo', 'https://www.palermo.edu/cele/'::text, 'Centro de la Facultad de Derecho de la Universidad de Palermo que investiga sobre libertad de expresión y acceso a la información.'::text),
  -- chequeado: https://chequeado.com
  ('chequeado', 'https://chequeado.com'::text, 'Organización que verifica el discurso público y trabaja para mejorar la calidad del debate en la Argentina.'::text),
  -- ciudad-futura: https://ciudadfutura.com.ar
  ('ciudad-futura', 'https://ciudadfutura.com.ar'::text, 'Espacio político de la provincia de Santa Fe que hace trabajo territorial y legislativo.'::text),
  -- colossus-lab: https://www.colossuslab.org
  ('colossus-lab', 'https://www.colossuslab.org'::text, 'Laboratorio de participación ciudadana que aplica IA, gobierno abierto y análisis de datos a la democracia en la Argentina.'::text),
  -- concejo-municipal-de-santa-fe: https://www.concejosantafe.gov.ar
  ('concejo-municipal-de-santa-fe', 'https://www.concejosantafe.gov.ar'::text, 'Órgano legislativo de la ciudad de Santa Fe.'::text),
  -- congreso-interactivo: https://elauditor.info/gestionpublica/lanzan-un-monitor-parlamentario_a5c9cd75f1aa4d13d86ae38e3
  ('congreso-interactivo', null::text, 'ONG que pone a disposición de la ciudadanía información sobre el trabajo del Congreso Nacional.'::text),
  -- conicet: https://www.conicet.gov.ar
  ('conicet', 'https://www.conicet.gov.ar'::text, 'Organismo nacional dedicado a la promoción de la ciencia y la tecnología en la Argentina.'::text),
  -- consejo-de-la-magistratura: https://consejomagistratura.gov.ar
  ('consejo-de-la-magistratura', 'https://consejomagistratura.gov.ar'::text, 'Órgano del Poder Judicial de la Nación que interviene en la selección de magistrados y en su disciplina.'::text),
  -- cooperativa-animus: https://rionegro.gov.ar/articulo/28958/bariloche-tiene-su-primera-cooperativa-de-software
  ('cooperativa-animus', 'https://animus.coop/es'::text, 'Cooperativa de software con base en Bariloche que desarrolla sistemas para empresas y organismos públicos.'::text),
  -- datagenero: https://datagenero.org/quienes-somos/
  ('datagenero', 'https://datagenero.org'::text, 'Observatorio de datos feminista y latinoamericano, nacido en la Argentina en 2020, que trabaja con datos e IA con perspectiva de género.'::text),
  -- datos-concepcion: https://escueladedatos.online/experiencia/datos-para-fiscalizar-a-municipios-en-argentina/
  ('datos-concepcion', null::text, 'Organización de Concepción del Uruguay, Entre Ríos, que promueve los datos abiertos a nivel local.'::text),
  -- democracia-en-red: https://www.democraciaenred.org
  ('democracia-en-red', 'https://www.democraciaenred.org'::text, 'Organización que crea espacios para que la ciudadanía participe en la toma de decisiones públicas.'::text),
  -- directorio-legislativo: https://directoriolegislativo.org/es/quienes-somos/
  ('directorio-legislativo', 'https://directoriolegislativo.org/es/'::text, 'Organización con sede en la Argentina y Estados Unidos que trabaja para fortalecer los poderes legislativos y las instituciones democráticas de América Latina.'::text),
  -- encuentro: https://encuentrosantafe.com.ar/quienes-somos-2/
  ('encuentro', 'https://encuentrosantafe.com.ar'::text, 'Organización política sin fines de lucro de la ciudad de Santa Fe que elabora proyectos para transformar la ciudad.'::text),
  -- farn: https://farn.org.ar
  ('farn', 'https://farn.org.ar'::text, 'ONG ambiental que desde 1985 promueve el desarrollo sustentable a través de la política, el derecho y la organización institucional.'::text),
  -- fundacion-cenit: https://cenit.unsam.edu.ar/about/
  ('fundacion-cenit', 'https://cenit.unsam.edu.ar'::text, 'Centro de investigación interdisciplinario sobre conocimiento, innovación y desarrollo sostenible; desde 2018 forma parte de la Escuela de Economía y Negocios de la UNSAM.'::text),
  -- fundacion-conocimiento-abierto: https://conocimientoabierto.org
  ('fundacion-conocimiento-abierto', 'https://conocimientoabierto.org'::text, 'Fundación que busca fortalecer la democracia digital, la participación ciudadana y el acceso a la información.'::text),
  -- fundacion-transparencia-activa: https://transparenciaactiva.org.ar
  ('fundacion-transparencia-activa', 'https://transparenciaactiva.org.ar'::text, 'Fundación que promueve el acceso a la información pública con asistencia, herramientas tecnológicas, litigio estratégico y capacitación.'::text),
  -- fundacion-ushuaia-xxi: https://www.instagram.com/p/B8TuMrPJIGI/
  ('fundacion-ushuaia-xxi', null::text, 'Fundación de Ushuaia que trabaja en la puesta en valor del patrimonio cultural fueguino.'::text),
  -- fundacion-via-libre: https://www.vialibre.org.ar
  ('fundacion-via-libre', 'https://www.vialibre.org.ar'::text, 'Fundación que defiende derechos fundamentales en el entorno digital y promueve la cultura libre.'::text),
  -- fundacion-vida-silvestre-argentina: https://www.vidasilvestre.org.ar
  ('fundacion-vida-silvestre-argentina', 'https://www.vidasilvestre.org.ar'::text, 'Organización de conservación de la naturaleza que representa a WWF en la Argentina.'::text),
  -- gobierno-de-corrientes: https://www.corrientes.gob.ar
  ('gobierno-de-corrientes', 'https://www.corrientes.gob.ar'::text, 'Gobierno de la provincia de Corrientes.'::text),
  -- gobierno-de-entre-rios: https://www.entrerios.gov.ar
  ('gobierno-de-entre-rios', 'https://www.entrerios.gov.ar'::text, 'Gobierno de la provincia de Entre Ríos.'::text),
  -- gobierno-de-jujuy: https://jujuy.gob.ar
  ('gobierno-de-jujuy', 'https://jujuy.gob.ar'::text, 'Gobierno de la provincia de Jujuy.'::text),
  -- gobierno-de-la-ciudad-de-buenos-aires: https://buenosaires.gob.ar
  ('gobierno-de-la-ciudad-de-buenos-aires', 'https://buenosaires.gob.ar'::text, 'Gobierno de la Ciudad Autónoma de Buenos Aires.'::text),
  -- gobierno-de-la-pampa: https://www.lapampa.gob.ar
  ('gobierno-de-la-pampa', 'https://www.lapampa.gob.ar'::text, 'Gobierno de la provincia de La Pampa.'::text),
  -- gobierno-de-la-provincia-de-buenos-aires: https://www.gba.gob.ar
  ('gobierno-de-la-provincia-de-buenos-aires', 'https://www.gba.gob.ar'::text, 'Gobierno de la provincia de Buenos Aires.'::text),
  -- gobierno-del-chaco: https://chaco.gob.ar
  ('gobierno-del-chaco', 'https://chaco.gob.ar'::text, 'Gobierno de la provincia del Chaco.'::text),
  -- gobierno-del-neuquen: https://www.neuquen.gob.ar
  ('gobierno-del-neuquen', 'https://www.neuquen.gob.ar'::text, 'Gobierno de la provincia del Neuquén.'::text),
  -- gobierno-de-mendoza: https://www.mendoza.gob.ar
  ('gobierno-de-mendoza', 'https://www.mendoza.gob.ar'::text, 'Gobierno de la provincia de Mendoza.'::text),
  -- gobierno-de-misiones: https://misiones.gob.ar
  ('gobierno-de-misiones', 'https://misiones.gob.ar'::text, 'Gobierno de la provincia de Misiones.'::text),
  -- gobierno-de-rio-negro: https://rionegro.gov.ar
  ('gobierno-de-rio-negro', 'https://rionegro.gov.ar'::text, 'Gobierno de la provincia de Río Negro.'::text),
  -- gobierno-de-salta: https://www.salta.gob.ar
  ('gobierno-de-salta', 'https://www.salta.gob.ar'::text, 'Gobierno de la provincia de Salta.'::text),
  -- gobierno-de-san-juan: https://sj.sanjuan.gob.ar
  ('gobierno-de-san-juan', 'https://sj.sanjuan.gob.ar'::text, 'Gobierno de la provincia de San Juan.'::text),
  -- gobierno-de-santa-cruz: https://www.santacruz.gob.ar
  ('gobierno-de-santa-cruz', 'https://www.santacruz.gob.ar'::text, 'Gobierno de la provincia de Santa Cruz.'::text),
  -- gobierno-de-santiago-del-estero: https://www.sde.gob.ar
  ('gobierno-de-santiago-del-estero', 'https://www.sde.gob.ar'::text, 'Gobierno de la provincia de Santiago del Estero.'::text),
  -- gobierno-de-tucuman: https://www.tucuman.gob.ar
  ('gobierno-de-tucuman', 'https://www.tucuman.gob.ar'::text, 'Gobierno de la provincia de Tucumán.'::text),
  -- gobierno-nacional: https://www.argentina.gob.ar
  ('gobierno-nacional', 'https://www.argentina.gob.ar'::text, 'Gobierno nacional de la República Argentina.'::text),
  -- god-studio: https://economis.com.ar/reporty-la-nueva-plataforma-digital-para-centralizar-reclamos-ciudadanos/
  ('god-studio', null::text, 'Equipo que desarrolló Reporty, una plataforma para reportar problemas urbanos y seguir su resolución.'::text),
  -- inteligencia-colaborativa-para-el-desarrollo: https://www.inteligenciacolaborativa.org
  ('inteligencia-colaborativa-para-el-desarrollo', 'https://www.inteligenciacolaborativa.org'::text, 'ONG de investigadores de distintas disciplinas, residentes en la Argentina, que trabaja en desarrollo social, económico, político y ambiental.'::text),
  -- cornell-lab-of-ornithology: https://www.birds.cornell.edu/home/
  ('cornell-lab-of-ornithology', 'https://www.birds.cornell.edu'::text, 'Laboratorio de la Universidad Cornell, en Estados Unidos, que estudia y conserva las aves con ciencia participativa, como eBird.'::text),
  -- lavaca: https://lavaca.org
  ('lavaca', 'https://lavaca.org'::text, 'Cooperativa de trabajo que edita una agencia de noticias de libre circulación.'::text),
  -- mp-la-dignidad: https://www.instagram.com/mp.ladignidad/
  ('mp-la-dignidad', null::text, 'Movimiento Popular La Dignidad: organización social y política con base en la Ciudad de Buenos Aires.'::text),
  -- municipalidad-de-cordoba: https://www.cordoba.gob.ar
  ('municipalidad-de-cordoba', 'https://www.cordoba.gob.ar'::text, 'Gobierno municipal de la ciudad de Córdoba.'::text),
  -- municipalidad-de-corrientes: https://ciudaddecorrientes.gov.ar
  ('municipalidad-de-corrientes', 'https://ciudaddecorrientes.gov.ar'::text, 'Gobierno municipal de la ciudad de Corrientes.'::text),
  -- municipalidad-de-formosa: https://www.formosatuciudad.gob.ar
  ('municipalidad-de-formosa', 'https://www.formosatuciudad.gob.ar'::text, 'Gobierno municipal de la ciudad de Formosa.'::text),
  -- municipalidad-de-godoy-cruz: https://www.godoycruz.gob.ar
  ('municipalidad-de-godoy-cruz', 'https://www.godoycruz.gob.ar'::text, 'Gobierno municipal de Godoy Cruz, Mendoza.'::text),
  -- municipalidad-de-la-ciudad-de-mendoza: https://ciudaddemendoza.gob.ar
  ('municipalidad-de-la-ciudad-de-mendoza', 'https://ciudaddemendoza.gob.ar'::text, 'Gobierno municipal de la ciudad de Mendoza.'::text),
  -- municipalidad-de-la-ciudad-de-san-juan: https://municipiosanjuan.gob.ar
  ('municipalidad-de-la-ciudad-de-san-juan', 'https://municipiosanjuan.gob.ar'::text, 'Gobierno municipal de la ciudad de San Juan.'::text),
  -- municipalidad-de-lujan-de-cuyo: https://lujandecuyo.gob.ar
  ('municipalidad-de-lujan-de-cuyo', 'https://lujandecuyo.gob.ar'::text, 'Gobierno municipal de Luján de Cuyo, Mendoza.'::text),
  -- municipalidad-de-neuquen: https://www.neuquencapital.gov.ar
  ('municipalidad-de-neuquen', 'https://www.neuquencapital.gov.ar'::text, 'Gobierno municipal de la ciudad de Neuquén.'::text),
  -- municipalidad-de-parana: https://www.parana.gob.ar
  ('municipalidad-de-parana', 'https://www.parana.gob.ar'::text, 'Gobierno municipal de la ciudad de Paraná, Entre Ríos.'::text),
  -- municipalidad-de-posadas: https://posadas.gob.ar
  ('municipalidad-de-posadas', 'https://posadas.gob.ar'::text, 'Gobierno municipal de la ciudad de Posadas, Misiones.'::text),
  -- municipalidad-de-rio-grande: https://www.riogrande.gob.ar
  ('municipalidad-de-rio-grande', 'https://www.riogrande.gob.ar'::text, 'Gobierno municipal de la ciudad de Río Grande, Tierra del Fuego.'::text),
  -- municipalidad-de-rosario: https://www.rosario.gob.ar
  ('municipalidad-de-rosario', 'https://www.rosario.gob.ar'::text, 'Gobierno municipal de la ciudad de Rosario, Santa Fe.'::text),
  -- municipalidad-de-salta: https://municipalidadsalta.gob.ar
  ('municipalidad-de-salta', 'https://municipalidadsalta.gob.ar'::text, 'Gobierno municipal de la ciudad de Salta.'::text),
  -- municipalidad-de-san-fernando-del-valle-de-catamarca: https://www.catamarcaciudad.gob.ar
  ('municipalidad-de-san-fernando-del-valle-de-catamarca', 'https://www.catamarcaciudad.gob.ar'::text, 'Gobierno municipal de San Fernando del Valle de Catamarca.'::text),
  -- municipalidad-de-san-miguel-de-tucuman: https://www.smt.gob.ar
  ('municipalidad-de-san-miguel-de-tucuman', 'https://www.smt.gob.ar'::text, 'Gobierno municipal de San Miguel de Tucumán.'::text),
  -- municipalidad-de-santa-fe: https://santafeciudad.gov.ar
  ('municipalidad-de-santa-fe', 'https://santafeciudad.gov.ar'::text, 'Gobierno municipal de la ciudad de Santa Fe.'::text),
  -- municipalidad-de-santa-rosa: https://www.santarosa.gob.ar
  ('municipalidad-de-santa-rosa', 'https://www.santarosa.gob.ar'::text, 'Gobierno municipal de la ciudad de Santa Rosa, La Pampa.'::text),
  -- municipalidad-de-santiago-del-estero: https://www.santiagociudad.gov.ar
  ('municipalidad-de-santiago-del-estero', 'https://www.santiagociudad.gov.ar'::text, 'Gobierno municipal de la ciudad de Santiago del Estero.'::text),
  -- municipalidad-de-ushuaia: https://www.ushuaia.gob.ar
  ('municipalidad-de-ushuaia', 'https://www.ushuaia.gob.ar'::text, 'Gobierno municipal de la ciudad de Ushuaia, Tierra del Fuego.'::text),
  -- municipalidad-de-vicente-lopez: https://www.vicentelopez.gov.ar
  ('municipalidad-de-vicente-lopez', 'https://www.vicentelopez.gov.ar'::text, 'Gobierno municipal del partido de Vicente López, provincia de Buenos Aires.'::text),
  -- municipalidad-de-villa-mercedes: https://villamercedes.gob.ar
  ('municipalidad-de-villa-mercedes', 'https://villamercedes.gob.ar'::text, 'Gobierno municipal de la ciudad de Villa Mercedes, San Luis.'::text),
  -- municipio-de-bahia-blanca: https://www.bahia.gob.ar
  ('municipio-de-bahia-blanca', 'https://www.bahia.gob.ar'::text, 'Gobierno municipal del partido de Bahía Blanca, provincia de Buenos Aires.'::text),
  -- municipio-de-general-pueyrredon: https://www.mardelplata.gob.ar
  ('municipio-de-general-pueyrredon', 'https://www.mardelplata.gob.ar'::text, 'Gobierno municipal del partido de General Pueyrredon (Mar del Plata), provincia de Buenos Aires.'::text),
  -- newsdata: https://newsdata.com.ar/quienes-somos/
  ('newsdata', 'https://newsdata.com.ar'::text, 'Proyecto de periodismo de datos con un boletín quincenal y herramientas como el Radar de Datos Abiertos.'::text),
  -- observatorio-del-derecho-a-la-ciudad: https://observatoriociudad.org
  ('observatorio-del-derecho-a-la-ciudad', 'https://observatoriociudad.org'::text, 'Organización social, independiente e interdisciplinaria que promueve el paradigma del derecho a la ciudad.'::text),
  -- pnud-argentina: https://www.undp.org/es/argentina
  ('pnud-argentina', 'https://www.undp.org/es/argentina'::text, 'Oficina en la Argentina del Programa de las Naciones Unidas para el Desarrollo; trabaja en desarrollo inclusivo, ambiente y gobernabilidad democrática.'::text),
  -- poder-ciudadano: https://poderciudadano.org/mision-y-vision/
  ('poder-ciudadano', 'https://www.poderciudadano.org'::text, 'Fundación apartidaria que trabaja por el fortalecimiento de la democracia y la transparencia; es el capítulo argentino de Transparency International.'::text),
  -- redisenar: https://redisen.ar
  ('redisenar', 'https://redisen.ar'::text, 'Comunidad de diseño que explora la intersección entre diseño, clima, tecnología y sociedad.'::text),
  -- red-mapbiomas-argentina: https://argentina.mapbiomas.org
  ('red-mapbiomas-argentina', 'https://argentina.mapbiomas.org'::text, 'Red de ONG, universidades, institutos de investigación y empresas que genera datos abiertos sobre los cambios en el uso y la cobertura del suelo en la Argentina.'::text),
  -- red-mar-del-plata-entre-todos: https://mardelplataentretodos.org/que-es-mar-del-plata-entre-todos/
  ('red-mar-del-plata-entre-todos', 'https://mardelplataentretodos.org'::text, 'Red de monitoreo ciudadano que promueve la participación en los asuntos urbanos de Mar del Plata.'::text),
  -- rio-negro-innova: https://www.boletinoficial.gob.ar/detalleAviso/primera/342413/20260527
  ('rio-negro-innova', null::text, 'Agencia del gobierno de Río Negro dedicada a la innovación y la economía del conocimiento; la Ley provincial 5738 dispuso su disolución.'::text),
  -- rlyeh-hacklab: https://medium.com/read-write-participate/a-green-approach-to-open-source-in-buenos-aires-3331861a1bc1
  ('rlyeh-hacklab', 'https://github.com/rlyehlab'::text, 'Hacklab de la Ciudad de Buenos Aires donde se desarrollan proyectos de tecnología y ciencia abiertas, como el monitor de calidad del aire ETER.'::text),
  -- rockingdata: https://rockingdata.ai
  ('rockingdata', 'https://rockingdata.ai'::text, 'Empresa de Buenos Aires que desarrolla soluciones de inteligencia artificial, machine learning y datos, y capacita equipos en esos temas.'::text),
  -- socialtic: https://socialtic.org
  ('socialtic', 'https://socialtic.org'::text, 'Organización sin fines de lucro de México que investiga, capacita y acompaña el uso de tecnología digital e información con fines sociales.'::text),
  -- the-things-network-santa-rosa: https://www.thethingsnetwork.org/community/santa-rosa/
  ('the-things-network-santa-rosa', 'https://www.thethingsnetwork.org/community/santa-rosa/'::text, 'Comunidad que busca dar conectividad de Internet de las Cosas a toda Santa Rosa, La Pampa, con una red armada por sus habitantes.'::text),
  -- turba: https://www.periodicovas.com/adolescentes-crearon-el-primer-mapa-abierto-de-la-villa-31-ignorada-en-los-registros-oficiales/
  ('turba', 'https://turba31.wixsite.com/turba'::text, 'Agrupación de profesionales de distintas disciplinas que hace talleres de urbanismo participativo en la Villa 31.'::text),
  -- universidad-catolica-argentina: https://uca.edu.ar
  ('universidad-catolica-argentina', 'https://uca.edu.ar'::text, 'Universidad privada con sede central en la Ciudad de Buenos Aires.'::text),
  -- universidad-catolica-de-cordoba: https://www.ucc.edu.ar
  ('universidad-catolica-de-cordoba', 'https://www.ucc.edu.ar'::text, 'Universidad privada de Córdoba, gestionada por la Compañía de Jesús.'::text),
  -- universidad-nacional-de-cordoba: https://www.unc.edu.ar
  ('universidad-nacional-de-cordoba', 'https://www.unc.edu.ar'::text, 'Universidad pública con sede en la ciudad de Córdoba.'::text),
  -- universidad-nacional-de-entre-rios: https://uner.edu.ar
  ('universidad-nacional-de-entre-rios', 'https://uner.edu.ar'::text, 'Universidad pública de la provincia de Entre Ríos.'::text),
  -- universidad-nacional-de-jujuy: https://www.unju.edu.ar
  ('universidad-nacional-de-jujuy', 'https://www.unju.edu.ar'::text, 'Universidad pública con sede en San Salvador de Jujuy.'::text),
  -- universidad-nacional-de-la-plata: https://unlp.edu.ar
  ('universidad-nacional-de-la-plata', 'https://unlp.edu.ar'::text, 'Universidad pública con sede en La Plata, provincia de Buenos Aires.'::text),
  -- universidad-nacional-del-comahue: https://www.uncoma.edu.ar
  ('universidad-nacional-del-comahue', 'https://www.uncoma.edu.ar'::text, 'Universidad pública de la región del Comahue, con sedes en Neuquén y Río Negro.'::text),
  -- universidad-nacional-del-litoral: https://www.unl.edu.ar
  ('universidad-nacional-del-litoral', 'https://www.unl.edu.ar'::text, 'Universidad pública con sede en la ciudad de Santa Fe.'::text),
  -- universidad-nacional-de-mar-del-plata: https://www.mdp.edu.ar
  ('universidad-nacional-de-mar-del-plata', 'https://www.mdp.edu.ar'::text, 'Universidad pública con sede en Mar del Plata.'::text),
  -- universidad-nacional-de-rio-negro: https://www.unrn.edu.ar
  ('universidad-nacional-de-rio-negro', 'https://www.unrn.edu.ar'::text, 'Universidad pública de la provincia de Río Negro.'::text),
  -- universidad-nacional-de-rosario: https://unr.edu.ar/
  ('universidad-nacional-de-rosario', null::text, 'Universidad pública creada en 1968, con sede en Rosario, Santa Fe.'::text),
  -- universidad-nacional-de-santiago-del-estero: https://www.unse.edu.ar
  ('universidad-nacional-de-santiago-del-estero', 'https://www.unse.edu.ar'::text, 'Universidad pública con sede en Santiago del Estero.'::text),
  -- universidad-nacional-de-tierra-del-fuego: https://www.untdf.edu.ar
  ('universidad-nacional-de-tierra-del-fuego', 'https://www.untdf.edu.ar'::text, 'Universidad pública de la provincia de Tierra del Fuego, Antártida e Islas del Atlántico Sur.'::text),
  -- utn-frt: https://frt.utn.edu.ar
  ('utn-frt', 'https://frt.utn.edu.ar'::text, 'Facultad Regional Tucumán de la Universidad Tecnológica Nacional.'::text),
  -- wingu: https://www.winguweb.org
  ('wingu', 'https://www.winguweb.org'::text, 'ONG que acompaña a organizaciones sociales de América Latina y el Caribe con tecnología, datos y formación.'::text)
  ) as v(slug, url, description)
 where o.slug = v.slug;
