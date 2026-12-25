import json
# ---------- las 10 temporadas ----------
T=[
 dict(id='rotativa',nombre='La rotativa en blanco',lugar='Orbe · Plaza de la Rotativa',guia='kiko',quien='Kiko Parkour',titulo='Aprendiz de Kiko',
  entrada='Eres la última persona que contrató EMSAY y no tienes nada: ni bici, ni casco, ni nombre en el tablero. La revista amaneció en blanco y alguien tiene que salir a buscar las palabras. Kiko Parkour te presta su acera.',
  reto='«Si hay muro, hay camino. Aguanta 600 metros sin caerte y te digo colega».',
  cierre='Kiko borra «practicante» del tablero de EMSAY y escribe tu nombre con tiza. Es la primera vez que alguien lo hace.',
  marca=('distancia',600,'Recorre 600 m en una sola carrera sin fin'),
  pedidos=[('metros',4000,'Recorre 4 km por la ciudad'),('entregas',12,'Haz 12 entregas'),('saltos',40,'Salta 40 veces')]),
 dict(id='neon',nombre='Neón sobre ruedas',lugar='Orbe · Avenida Neón',guia='pati',quien='La Patinadora',titulo='Voz de la Avenida Neón',
  entrada='De noche, los titulares perdidos se esconden en los avisos luminosos. La Patinadora lleva quince años leyéndolos de corrido y nunca ha soltado una página.',
  reto='«Esto no es una carrera, es una conversación. A ver si me sigues el hilo: 5.000 puntos sin tartamudear».',
  cierre='La Avenida Neón apaga sus avisos un segundo y los vuelve a prender con el titular de mañana. Lo encontraste tú.',
  marca=('puntos',5000,'Suma 5.000 puntos en una sola carrera'),
  pedidos=[('rozadas',30,'Pasa rozando a 30 personas sin tocarlas'),('esquinas',10,'Dobla en 10 esquinas'),('metros',8000,'Recorre 8 km por la ciudad')]),
 dict(id='cartas',nombre='Cartas con dirección borrada',lugar='Orbe · Centro',guia='correo',quien='Doña Correo',titulo='Mano derecha de Doña Correo',
  entrada='Los sobres quedaron sin dirección. Doña Correo los reparte de memoria: sabe quién vive detrás de cada buzón y cómo se llama su perro.',
  reto='«Una carta a tiempo vale por dos, mijo. Tráeme doce entregadas en una sola salida y le cuento a la Editora».',
  cierre='Doña Correo te entrega su bolso de cuero, el que cargó treinta años. Pesa. Adentro hay una carta para ti que dice «todavía no».',
  marca=('entregas',12,'Haz 12 entregas en una sola carrera'),
  pedidos=[('perfectas',20,'Haz 20 entregas perfectas'),('perdidas',5,'Rescata 5 páginas perdidas'),('encargos',2,'Cumple 2 encargos al paso')]),
 dict(id='sabana',nombre='Pulmón de sabana',lugar='Orbe · Sabana Dorada',guia='tito',quien='Entrenador Tito',titulo='Pulmón de la Sabana',
  entrada='La edición del interior sale antes de que amanezca y no hay carro que llegue. Tito corre a tu lado con un silbato y un termo de aguapanela.',
  reto='«Respira, pedalea, repite. Dos mil quinientos metros de una, sin sentarte».',
  cierre='Tito apaga el cronómetro antes de que termines. «Ya no hace falta medirte», dice, y te regala el silbato.',
  marca=('distancia',2500,'Recorre 2.500 m en una sola carrera'),
  pedidos=[('impulsos',300,'Usa el impulso 300 veces'),('metros',15000,'Recorre 15 km por la ciudad'),('rachas',3,'Asegura 3 rachas')]),
 dict(id='freno',nombre='El arte de frenar',lugar='Orbe · Puente del Río Mundo',guia='freno',quien='Maestra Freno',titulo='Pulso de Maestra Freno',
  entrada='Un titular mal frenado casi atropella a un pato. La ciudad pide calma, y Maestra Freno te enseña lo que nadie quiere aprender: a parar.',
  reto='«Dos semáforos respetados en una sola carrera. Con prisa los pasa cualquiera; en rojo se ve quién reparte bien».',
  cierre='El Puente del Río Mundo cambia su letrero: «Aquí frena el mejor repartidor de Orbe». El pato asiente.',
  marca=('civico',2,'Respeta 2 semáforos en una sola carrera'),
  pedidos=[('civicos',6,'Respeta 6 semáforos en rojo'),('entregas',60,'Haz 60 entregas'),('pistas',3,'Encuentra 3 pistas del Señor Lugares')]),
 dict(id='barandas',nombre='Barandas en flor',lugar='Orbe · Barrio Sakura',guia='ollie',quien='Ollie',titulo='Línea limpia de Ollie',
  entrada='En el Barrio Sakura las páginas quedaron pegadas en las barandas, como pétalos. Ollie dice que solo se despegan deslizando.',
  reto='«Cada baranda es una página en blanco. Escríbeme 12.000 puntos en una sola línea».',
  cierre='Ollie firma tu tabla con el marcador que nunca presta. La firma dice: «Ahora yo te sigo a ti».',
  marca=('puntos',12000,'Suma 12.000 puntos en una sola carrera'),
  pedidos=[('baranda',400,'Desliza 400 m por barandas'),('trucos',25,'Haz 25 trucos'),('perdidas',10,'Rescata 10 páginas perdidas')]),
 dict(id='valle',nombre='EMSAY cruza el mar',lugar='Valle de Aburrá · Centro',guia='lugares',quien='Señor Lugares',titulo='Corresponsal del Valle',
  entrada='EMSAY abre sede en tierra firme y te manda a ti. El Señor Lugares, el que firmaba las notas, por fin da la cara: el valle tiene diez municipios y ninguno sabe todavía quién eres.',
  reto='«Una ciudad nueva no se conquista, se saluda. Haz 20 entregas en una sola carrera y te presento».',
  cierre='En la sede nueva hay una pared vacía para los retratos de los grandes. El Señor Lugares clava una puntilla. «Esa es la tuya», dice. «Falta el retrato».',
  marca=('entregas',20,'Haz 20 entregas en una sola carrera'),
  pedidos=[('album',6,'Pega 6 estampas del álbum del valle'),('metros',35000,'Recorre 35 km por la ciudad'),('misiones',6,'Cumple 6 misiones de la historia')]),
 dict(id='cielo',nombre='El cielo también se reparte',lugar='Guatapé y Puerto Nórdico',guia='cometa',quien='Capitana Cometa',titulo='Ala de Capitana Cometa',
  entrada='Hay lectores donde no llega la calle: en islas, en azoteas, en la punta de una piedra. Capitana Cometa abre la ruta aérea y busca copiloto.',
  reto='«¿Atajo? Mejor por arriba. Pero primero muéstrame 5.000 metros con los pies en la tierra».',
  cierre='La Capitana te lanza sus llaves desde el aire. Caen justo en tu mano. «Eso no se enseña», grita, y se pierde en una nube.',
  marca=('distancia',5000,'Recorre 5.000 m en una sola carrera'),
  pedidos=[('duelos',6,'Gana 6 duelos a rivales en la vía'),('poderes',25,'Recoge 25 poderes'),('perdidas',20,'Rescata 20 páginas perdidas')]),
 dict(id='relampago',nombre='El Relámpago de la Tinta',lugar='Orbe y el valle, de noche',guia='relampago',quien='El Relámpago de la Tinta',titulo='Trueno',
  entrada='Alguien entrega antes que tú. Siempre. Deja una gota de tinta en cada buzón y se ríe media cuadra adelante. Fue el mejor repartidor de EMSAY y dejó la revista el día que dejaron de anotar su nombre.',
  reto='«Bonita bici. Veinticuatro mil puntos es lo que yo hago calentando. ¿Vienes o te lo cuento?».',
  cierre='El Relámpago frena por primera vez y se quita el casco. No pide revancha: pide trabajo. Lo contratas tú, y es la primera firma de EMSAY que lleva tu nombre.',
  marca=('puntos',24000,'Suma 24.000 puntos en una sola carrera'),
  pedidos=[('rachas',10,'Asegura 10 rachas'),('perfectas',120,'Haz 120 entregas perfectas'),('duelos',14,'Gana 14 duelos a rivales en la vía')]),
 dict(id='primera',nombre='La primera edición',lugar='Orbe · Kilómetro Cero',guia='gus',quien='Don Gustavo',titulo='La Primera Edición',
  entrada='Don Gustavo fundó EMSAY en una bicicleta antigua. Te espera en el Kilómetro Cero con la nota que empezó todo: «Las palabras se fueron a rodar». La letra es suya. Las soltó él, para encontrar a quien las trajera de vuelta.',
  reto='«La revista nunca fue mía. Es de quien la reparte. Da la vuelta completa, 6.000 metros, y firma tú la portada».',
  cierre='La rotativa vuelve a cantar. En la portada no hay foto: hay un espejo de tinta, y abajo tu nombre. En la acera, una persona recién llegada, sin bici ni casco, te pregunta por dónde se empieza. Le prestas tu acera.',
  marca=('distancia',6000,'Recorre 6.000 m en una sola carrera'),
  pedidos=[('perdidas',40,'Rescata 40 páginas perdidas'),('metros',90000,'Recorre 90 km por la ciudad'),('entregas',400,'Haz 400 entregas')]),
]
# las ediciones: el dibujo del mundo y la tinta de la interfaz (juego/src/acabado.js y comic.css)
E=[
 ('ed_rotativa','Edición Rotativa','#12201b','#f4c430','#a8442b','#f6ecd8',dict(trama=.34,talla=4.2,raya=.0,corte=0)),
 ('ed_neon','Edición Neón','#1a0f33','#ff3fa4','#16b8c4','#f3e9ff',dict(trama=.30,talla=3.6,raya=.12,corte=0)),
 ('ed_estampilla','Edición Estampilla','#2a1a12','#c9762b','#0e6378','#f5e6c8',dict(trama=.0,talla=4,raya=.42,corte=0)),
 ('ed_sabana','Edición Sabana','#3a1d08','#f2a71b','#d1481f','#fff1cf',dict(trama=.46,talla=5.4,raya=0,corte=0)),
 ('ed_plano','Edición Plano','#0b2447','#8fd3ff','#2563a8','#e8f3fb',dict(trama=.0,talla=4,raya=.34,corte=3)),
 ('ed_petalo','Edición Pétalo','#3b1530','#f58fb5','#5f8f4e','#fff0f3',dict(trama=.38,talla=4.8,raya=0,corte=0)),
 ('ed_ladrillo','Edición Ladrillo','#24110b','#f4c430','#b5452a','#fbe9d7',dict(trama=.22,talla=4,raya=.24,corte=0)),
 ('ed_zocalo','Edición Zócalo','#10243a','#ffd23a','#d23b3b','#fdf6e3',dict(trama=.0,talla=4,raya=.0,corte=4)),
 ('ed_trueno','Edición Trueno','#050507','#f7f7f2','#d3122a','#f2f0ea',dict(trama=.55,talla=5,raya=.3,corte=3)),
 ('ed_domingo','Edición del Domingo','#2a1c05','#f7c548','#17382f','#fff7dd',dict(trama=.4,talla=4.4,raya=.14,corte=0)),
]
# ---------- el vestuario ----------  id, cat, nombre, datos, precio en páginas, precio USD, causa
V=[]
def v(cat,id,nombre,pag,usd,causa,**d): V.append(dict(id=id,cat=cat,nombre=nombre,precio=pag,usd=usd,causa=causa,**d))
v('casco','tc_papel','Gorro de prensa',500,.49,'Doblado con la única página que quedó impresa el domingo en blanco.',forma='papel',color='#f4efe0')
v('casco','tc_visera','Visera de linotipista',700,.49,'La usaban en el taller para que la luz no les borrara los ojos.',forma='visera',color='#2f8f5b')
v('casco','tc_audifonos','Audífonos de cabina',1200,.49,'La Patinadora los presta con una condición: volumen bajo en los cruces.',forma='audifonos',color='#ff3fa4')
v('casco','tc_boina','Boina de corresponsal',1500,.49,'Quien la lleva escribe la noticia en vez de solo cargarla.',forma='boina',color='#7b2d26')
v('casco','tc_aviador','Gorro de aviador postal',2600,.99,'Del primer vuelo del correo entre Orbe y tierra firme.',forma='aviador',color='#7a4a24')
v('casco','tc_minero','Casco con linterna',2200,.49,'Para entregar cuando la Sabana todavía no amanece.',forma='linterna',color='#e2a018')
v('casco','tc_sombrero','Sombrero de caña',2800,.99,'Un lector del interior lo cambió por una suscripción de por vida.',forma='sombrero',color='#ead9a8')
v('casco','tc_antena','Casco de radio',3200,.99,'Con él te habla el Señor Lugares sin que se caiga la señal.',forma='antena',color='#3c5a78')
v('casco','tc_orejas','Capucha de zorro',3000,.99,'Tejida por el Barrio Sakura para quien despegó las barandas.',forma='orejas',color='#d9662a')
v('casco','tc_alado','Casco alado',4800,.99,'Capitana Cometa dice que las alas no sirven de nada. Nunca se lo quita.',forma='alado',color='#dfe6ea')
v('casco','tc_trueno','Casco del Relámpago',6500,1.99,'El que se quitó la noche que dejó de correr contra ti.',forma='rayo',color='#101014')
v('casco','tc_corona','Corona de la Primera Edición',9000,1.99,'De papel, como debe ser: una corona de EMSAY se tiene que poder reciclar.',forma='corona',color='#f7c548')
v('ropa','tr_overol','Overol de taller',600,.49,'El primer uniforme de EMSAY. El tuyo ya venía manchado.',colores=['#2e5e7e','#2e5e7e'],patron='tirantes',tinta='#f4c430')
v('ropa','tr_neon','Chaqueta de avisos',1400,.49,'Cose letreros apagados y préndelos al correr.',colores=['#241046','#16122b'],patron='banda',tinta='#ff3fa4',brilla=True)
v('ropa','tr_estampilla','Saco de estampillas',1800,.49,'Cada parche es una carta que Doña Correo no pudo devolver.',colores=['#c9a26a','#4a3423'],patron='parches',tinta='#0e6378')
v('ropa','tr_atleta','Camiseta de la Sabana',1600,.49,'El número lo escogió Tito: es la hora a la que madrugas.',colores=['#f2a71b','#5a2c10'],patron='numero',tinta='#fff7dd')
v('ropa','tr_vial','Uniforme de cruce',1700,.49,'Los carros frenan antes. Los patos también.',colores=['#0b2447','#0b2447'],patron='equis',tinta='#8fd3ff',brilla=True)
v('ropa','tr_kimono','Chaqueta de pétalos',2400,.99,'Se florece un poco más con cada baranda.',colores=['#f7c6d7','#3b1530'],patron='pecas',tinta='#d2447c')
v('ropa','tr_ruana','Ruana del valle',2600,.99,'La Editora no sabía que arriba, en Las Palmas, hace frío. Ahora sí.',colores=['#8a3b22','#2b2d33'],patron='ruana',tinta='#f4c430')
v('ropa','tr_silletero','Camisa de feria',2500,.99,'En agosto el valle carga flores a la espalda; tú, revistas.',colores=['#fdf6e3','#1f1f24'],patron='pecas',tinta='#d23b3b')
v('ropa','tr_piloto','Chaqueta de piloto',3600,.99,'Cuero gastado por el viento de Puerto Nórdico.',colores=['#6b3f21','#2e3b2f'],patron='solapa',tinta='#efe2c4')
v('ropa','tr_marinero','Franela del embalse',2300,.49,'Huele a lancha y a páginas mojadas.',colores=['#f4f6f5','#1d3b5c'],patron='rayas',tinta='#1d3b5c')
v('ropa','tr_noir','Gabardina de medianoche',4200,.99,'Para seguir a alguien que siempre llega antes.',colores=['#2b2a2e','#141416'],patron='gabardina',tinta='#d3122a')
v('ropa','tr_rayo','Traje del Relámpago',6000,1.99,'Te lo dio doblado, sin una arruga. No lo había lavado: olía a tinta.',colores=['#0d0d12','#0d0d12'],patron='rayo',tinta='#f7d747',brilla=True)
v('ropa','tr_editor','Traje de editor',5200,.99,'Para el día que la portada la firmes tú.',colores=['#17382f','#17382f'],patron='solapa',tinta='#f7c548')
v('ropa','tr_tipografo','Delantal de tipógrafo',2000,.49,'En los bolsillos quedan dos letras de plomo: una es la tuya.',colores=['#e8dfc8','#3a3a40'],patron='delantal',tinta='#6b4a2c')
v('espalda','te_rollo','Rollo de bobina',900,.49,'Papel de la rotativa, por si las palabras vuelven de golpe.',forma='rollo',color='#f4efe0')
v('espalda','te_capa','Capa de titulares',2200,.99,'La cosieron en la Avenida Neón con las noticias que nadie leyó.',forma='capa',color='#ff3fa4')
v('espalda','te_bolso','Bolso de Doña Correo',2400,.99,'Treinta años de cuero. Aquí todavía cabe una carta más.',forma='bolso',color='#8a5a32')
v('espalda','te_termo','Termo de aguapanela',1500,.49,'Tito jura que es la mitad del entrenamiento.',forma='termo',color='#d1481f')
v('espalda','te_senal','Señal de PARE',2000,.49,'Maestra Freno se la quitó a un cruce que ya aprendió.',forma='senal',color='#c62828')
v('espalda','te_tabla','Tabla a la espalda',2600,.99,'Ollie la firmó. No se usa: se muestra.',forma='tabla',color='#f58fb5')
v('espalda','te_silleta','Silleta de flores',4000,.99,'Hecha en Santa Elena para la primera feria con EMSAY.',forma='silleta',color='#e9879f')
v('espalda','te_alas','Alas de papel',5200,1.99,'Con ellas la Capitana reconoce a los suyos desde una nube.',forma='alas',color='#fdf6e3')
v('espalda','te_rayo','Trueno a la espalda',6200,1.99,'Un relámpago de lata que suena cuando ganas.',forma='rayo',color='#f7d747')
v('espalda','te_reloj','Reloj del Kilómetro Cero',5600,.99,'Va cinco minutos adelantado. Nadie se atreve a corregirlo.',forma='reloj',color='#c49a2c')
v('espalda','te_pluma','Pluma de portada',7500,1.99,'Mide lo que tú. Con ella se firman las primeras ediciones.',forma='pluma',color='#17382f')
for id,n,c,p,u,b,ca in [
 ('tp_tinta','Tinta fresca','#1b2a2f',700,.49,0,'Se seca al rodar.'),('tp_fucsia','Fucsia de aviso','#ff3fa4',1500,.49,1,'Alumbra lo justo para leer un buzón.'),
 ('tp_sello','Rojo de sello','#a3202c',1300,.49,0,'El que dice «urgente».'),('tp_mostaza','Amarillo sabana','#e2a018',1600,.49,0,'Se ve desde tres lomas.'),
 ('tp_plano','Azul de plano','#2563a8',1800,.49,0,'Con él se dibujaron los puentes de Orbe.'),('tp_cerezo','Rosa cerezo','#f58fb5',1900,.49,0,'Del Barrio Sakura, en abril.'),
 ('tp_guayacan','Oro de guayacán','#f4c430',2600,.49,0,'Cuando florecen en el valle, nadie llega a tiempo a ninguna parte.'),('tp_trueno','Blanco trueno','#f7f7f2',4200,.99,1,'El color del Relámpago antes de volverse sombra.'),
 ('tp_domingo','Verde primera edición','#17382f',5000,.99,0,'La pintura de la bicicleta de Don Gustavo.')]:
  v('pintura',id,n,p,u,ca,color=c,**({'especial':True} if b else {}))
for id,n,ti,pal,p,u,ca in [
 ('tt_letras','Letras sueltas','papel',['#12201b','#f4efe0','#a8442b'],900,.49,'Las que se te caen de la edición de hoy.'),
 ('tt_avisos','Luz de avisos','polvo',['#ff3fa4','#16b8c4','#f3e9ff'],2200,.49,'Lo que queda de la Avenida Neón a cuarenta por hora.'),
 ('tt_sellos','Sellos de correo','papel',['#0e6378','#c9762b','#f5e6c8'],2000,.49,'Doña Correo barre detrás de ti. Con cariño.'),
 ('tt_petalos','Lluvia de pétalos','papel',['#f58fb5','#fff0f3','#d2447c'],2600,.49,'Las barandas florecidas te siguen un rato.'),
 ('tt_nubes','Rastro de nubes','polvo',['#ffffff','#dfe9f5','#8fd3ff'],3400,.99,'La Capitana dice que se compran por metro.'),
 ('tt_chispa','Chispa de trueno','polvo',['#f7d747','#ffffff','#d3122a'],5400,.99,'Media cuadra adelante solo se ve esto.'),
 ('tt_oro','Polvo de portada','polvo',['#f7c548','#fff7dd','#c49a2c'],6500,.99,'El dorado que sobra al imprimir una primera edición.')]:
  v('estela',id,n,p,u,ca,tipo=ti,paleta=pal,color=pal[0])
for id,n,m,mo,c,a,p,u,ca in [
 ('tm_tilde','Tilde, el gato de EMSAY','m2','tierra','#8a8f98','#f4c430',1800,.99,'Maúlla cuando una idea le parece buena. Esta semana, dos veces.'),
 ('tm_pato','El pato del Puente','pato','tierra','#f7f7f2','#f2a71b',2400,.99,'Aprendió a cruzar. Ahora te enseña a ti.'),
 ('tm_barranquero','Barranquero','ave','vuela','#1f8f86','#2563a8',3200,.99,'Vive en las quebradas del valle y mueve la cola como un reloj.'),
 ('tm_zorro','Zorro de la loma','zorro','tierra','#d9662a','#fdf6e3',3600,.99,'Bajó de Santa Elena siguiendo el olor a papel.'),
 ('tm_gota','Gota de Tinta','gota','flota','#101014','#f7f7f2',5800,1.99,'La que el Relámpago dejaba en los buzones. Se quedó contigo.'),
 ('tm_rotativa','Mini Rotativa','robot','tierra','#3c5a78','#f7c548',7200,1.99,'Imprime un chiste cada kilómetro. Todos malos.')]:
  v('mascota',id,n,p,u,ca,modelo=m,modo=mo,color=c,acento=a)
for id,n,e,c,p,u,ca in [
 ('to_clasica','¡ZAS! de imprenta',['¡ZAS!','¡FUM!','¡PLAF!','¡YA!'],'#f4c430',800,.49,'Los golpes del cómic que EMSAY publicaba los domingos.'),
 ('to_neon','¡BZZT! de neón',['¡BZZT!','¡ZUUUM!','¡TLIN!','¡WOW!'],'#ff3fa4',1500,.49,'Suena a aviso a punto de fundirse.'),
 ('to_paisa','¡QUÉ NOTA! del valle',['¡QUÉ NOTA!','¡HÁGALE!','¡ESO ES!','¡UPA!'],'#f4c430',1900,.49,'Lo gritan desde los balcones cuando pasas.'),
 ('to_trueno','¡KRAK! de tormenta',['¡KRAK!','¡BRUM!','¡RAAS!','¡TROOM!'],'#d3122a',3200,.99,'Tinta negra, borde roto y ni una palabra de más.'),
 ('to_oro','¡EXTRA! de portada',['¡EXTRA!','¡PRIMICIA!','¡ÚLTIMA HORA!','¡PORTADA!'],'#f7c548',4800,.99,'Las palabras volvieron, y volvieron gritando.')]:
  v('golpe',id,n,p,u,ca,voces=e,color=c)
# ---------- los premios por nivel ----------
veh={2:'scooter',4:'bike',7:'skate',12:'quad',15:'inline',18:'long',24:'uni',28:'trike',34:'ebike',38:'escooter',45:'euc',52:'moped',58:'moto',66:'auto',74:'camion',78:'jetpack'}
P={}
for n,i in veh.items(): P[n]=('vehiculo',i)
for k in range(1,10): P[10*k+1]=('edicion',E[k][0])
for k in range(10): P[10*(k+1)]=('titulo',T[k]['id'])
orden=dict(
 A=['tc_papel','tr_overol','te_rollo','tp_tinta','tt_letras','to_clasica'],
 B=['tc_visera','tr_neon','tc_audifonos','te_capa','tp_fucsia','tt_avisos'],
 C=['tm_tilde','tc_boina','tr_estampilla','tp_sello','tt_sellos','to_neon'],
 D=['tr_tipografo','te_bolso','tr_atleta','tc_minero','tp_mostaza','te_termo'],
 F=['tr_vial','tp_plano','te_senal','tm_pato','tc_sombrero','tr_marinero','tc_antena'],
 G=['tr_kimono','tp_cerezo','tt_petalos','tc_orejas','te_tabla','tr_silletero'],
 H=['tr_ruana','tp_guayacan','to_paisa','te_silleta','tm_barranquero','tm_zorro','tc_aviador'],
 I=['tr_piloto','tt_nubes','te_alas','tc_alado','tr_noir','te_reloj'],
 J=['tp_trueno','to_trueno','tt_chispa','te_rayo','tm_gota','tc_trueno','tr_rayo','tp_domingo'],
 K=['tr_editor','tm_rotativa','to_oro','tt_oro','te_pluma','tc_corona'])
cola=[x for g in orden.values() for x in g]
ids=[x['id'] for x in V]; assert sorted(cola)==sorted(ids),(set(ids)^set(cola))
libres=[n for n in range(2,101) if n not in P]; print('libres',len(libres),'vestuario',len(cola))
assert len(libres)==len(cola)
for n,i in zip(libres,cola): P[n]=('vestuario',i)
json.dump(dict(version=1,descripcion='Los 100 niveles y las 10 temporadas de Run City (pedido del autor del 25-dic-2026). Se arma con herramientas/hacer-temporadas.py.',
 xp=dict(base=100,paso=20),
 temporadas=[dict(n=i+1,id=t['id'],nombre=t['nombre'],lugar=t['lugar'],guia=t['guia'],quien=t['quien'],titulo=t['titulo'],edicion=E[i][0],entrada=t['entrada'],reto=t['reto'],cierre=t['cierre'],marca=dict(medida=t['marca'][0],meta=t['marca'][1],texto=t['marca'][2]),pedidos=[dict(medida=a,meta=b,texto=c) for a,b,c in t['pedidos']]) for i,t in enumerate(T)],
 ediciones=[dict(id=i,nombre=n,tinta=a,luz=b,golpe=c,papel=d,usd=.99,precio=2500+k*400,**x) for k,(i,n,a,b,c,d,x) in enumerate(E)],
 premios=[dict(nivel=n,tipo=P[n][0],id=P[n][1]) for n in sorted(P)]),open('contenido/run-city/temporadas.json','w'),ensure_ascii=False,indent=1)
json.dump(dict(version=1,descripcion='El vestuario de las temporadas: propio de Run City. Todo se gana jugando; el precio en páginas y en dólares es un atajo.',items=V),open('contenido/run-city/vestuario-temporadas.json','w'),ensure_ascii=False,indent=1)
