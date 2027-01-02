/* MARTINI BATTLE — Puerto Banús Arcade 2D Fighting Engine */
(() => {
  'use strict';

  const W = 1280;
  const H = 720;
  const FLOOR_Y = 612;
  const STAGE_LEFT = 76;
  const STAGE_RIGHT = W - 76;
  const GRAVITY = 2150;
  const JUMP_VEL = -820;

  // Embedded asset overrides populated by build.py for single-file artifact mode
  const ASSET_MAP = window.__MB_ASSETS__ || {};
  const ASSET_VER = '?v=80';
  window.__MB_NOVFX__ = new URLSearchParams(window.location.search).has('novfx');
  const SP_COOLDOWN = 4.5;
  const assetUrl = (path) => {
    if (ASSET_MAP[path]) return ASSET_MAP[path];
    if (!path || path.startsWith('data:') || path.includes('?')) return path;
    return `${path}${ASSET_VER}`;
  };

  // === STAGES ===
  const STAGES = [
    {
      id: 'muro',
      name: 'EL MURO MARTINI',
      short: 'MURO MARTINI',
      desc: 'LOGO CENTRAL · TRENCADÍS ROJO · 118 BPM',
      img: 'assets/stage_muro.jpg',
      bpm: 118,
      track: 'muro',
      tint: 'rgba(255, 224, 150, 0.05)',
    },
    {
      id: 'mar',
      name: 'TERRAZA DEL MAR',
      short: 'TERRAZA MAR',
      desc: 'ATARDECER PUERTO BANÚS · 116 BPM',
      img: 'assets/stage_terrace.jpg',
      bpm: 116,
      track: 'mar',
      tint: 'rgba(255, 160, 60, 0.09)',
    },
    {
      id: 'night',
      name: 'NOCHE EN BANÚS',
      short: 'NOCHE BANÚS',
      desc: 'YATES & TERRAZA NOCTURNA · 124 BPM',
      img: 'assets/stage_night.jpg',
      bpm: 124,
      track: 'night',
      tint: 'rgba(40, 120, 255, 0.08)',
    },
    {
      id: 'almacen',
      name: 'EL ALMACÉN',
      short: 'ALMACÉN',
      desc: 'COMPACTUS & BOLSAS DE CLIENTES · 118 BPM',
      img: 'assets/stage_almacen.jpg',
      bpm: 118,
      track: 'terrace',
      tint: 'rgba(180, 220, 255, 0.05)',
    },
  ];

  // === FIGHTERS (4/14 playable prototype — easily extensible to 14!) ===
  const FIGHTERS = [
    {
      id: 'enrico',
      name: 'ENRICO',
      role: 'GRAPPA & ELEGANZA',
      portrait: 'assets/p_enrico.jpg',
      head: 'assets/h_enrico.png',
      accent: '#ff9f1c',
      accent2: '#ffe066',
      stats: { vel: 4, fue: 4, alc: 4, def: 3 },
      speed: 350,
      maxHp: 1000,
      dmgScale: 1.04,
      defScale: 0.98,
      outfit: 'enrico',
      sp1Name: 'Chupito Poli',
      sp1Desc: 'Proyectil de grappa Poli flambeada.',
      sp2Name: 'Corcho Torpedo',
      sp2Desc: 'Embestida rápida con descorche explosivo.',
      superName: 'Inferno Grappa Poli',
      superDesc: 'Saca la botella Poli gigante y arrasa la terraza en llamas.',
      quotes: [
        '«Una Grappa Poli fría y a descansar.»',
        '«La elegancia no se entrena, ¡salute!»',
        '«El próximo chupito corre de tu cuenta.»',
      ],
    },
    {
      id: 'nathan',
      name: 'NATHAN',
      role: 'SUDOR A PRESIÓN',
      portrait: 'assets/p_nathan.jpg',
      head: 'assets/h_nathan.png',
      accent: '#00e5ff',
      accent2: '#9bf6ff',
      stats: { vel: 5, fue: 3, alc: 4, def: 3 },
      speed: 400,
      maxHp: 960,
      dmgScale: 0.98,
      defScale: 0.96,
      outfit: 'nathan',
      sp1Name: 'Chorro Palmar',
      sp1Desc: 'Disparo de sudor a alta presión desde las manos.',
      sp2Name: 'Palmada Resbalosa',
      sp2Desc: 'Barrido veloz con charco de sudor que derriba.',
      superName: 'Tsunami de Manos',
      superDesc: 'Doble hidrocañón de sudor que inunda todo el suelo.',
      quotes: [
        '«Ni te acerques, que aún estoy calentando las manos.»',
        '«100% hidratación, 0% piedad.»',
        '«Cuidado al pisar el trencadís, que resbala.»',
      ],
    },
    {
      id: 'manu',
      name: 'MANU',
      role: 'MÓVILES & PIÑA',
      portrait: 'assets/p_manu.jpg',
      head: 'assets/h_manu.png',
      accent: '#ffd166',
      accent2: '#ef476f',
      stats: { vel: 4, fue: 4, alc: 5, def: 2 },
      speed: 365,
      maxHp: 950,
      dmgScale: 1.02,
      defScale: 0.93,
      outfit: 'manu',
      sp1Name: 'Móvil Perdido',
      sp1Desc: 'Lanza un smartphone girando a toda velocidad.',
      sp2Name: '¡Mi Teléfono!',
      sp2Desc: 'Triple ráfaga de móviles perdidos por toda la barra.',
      superName: 'Piña Explosiva',
      superDesc: 'Lanza una piña gigante cargada que detona en chispas.',
      quotes: [
        '«¿Habéis visto mi móvil? Ah, ya... te lo he tirado.»',
        '«¡Eso es una buena piña de Puerto Banús!»',
        '«Perder el móvil da más alcance, comprobado.»',
      ],
    },
    {
      id: 'sergio',
      name: 'SERGIO',
      role: 'CABEZAZO TITÁNICO',
      portrait: 'assets/p_sergio.jpg',
      head: 'assets/h_sergio.png',
      accent: '#c084fc',
      accent2: '#ffbe2e',
      stats: { vel: 3, fue: 5, alc: 3, def: 5 },
      speed: 315,
      maxHp: 1120,
      dmgScale: 1.12,
      defScale: 1.12,
      outfit: 'sergio',
      sp1Name: 'Cabezazo Meteoro',
      sp1Desc: 'Su cabeza se pone gigante y embiste con todo.',
      sp2Name: 'Onda Frontal',
      sp2Desc: 'Golpe de frente que lanza una onda de choque dorada.',
      superName: 'Cráneo Gigante',
      superDesc: 'Cabeza colosal 3× cruzando toda la pantalla en llamas.',
      quotes: [
        '«Traje impecable, frente de titanio.»',
        '«No hace falta usar las manos teniendo esta cabeza.»',
        '«A la próxima te doy con la frente otra vez.»',
      ],
    },
    {
      id: 'mark',
      name: 'MARK',
      role: 'CHEF RUSO · IQOS',
      portrait: 'assets/p_mark.jpg',
      head: 'assets/h_mark.png',
      accent: '#d52b1e',
      accent2: '#60a5fa',
      stats: { vel: 3, fue: 5, alc: 4, def: 4 },
      speed: 335,
      maxHp: 1060,
      dmgScale: 1.08,
      defScale: 1.05,
      outfit: 'mark',
      sp1Name: 'Nube de IQOS',
      sp1Desc: 'Suelta una calada brutal de vapor que atraviesa el bar.',
      sp2Name: 'Sartén Rusa',
      sp2Desc: 'Carga frontal de cocina entre humo helado.',
      superName: '¡SUKKA!',
      superDesc: '¡Bandera rusa gigante y tormenta de IQOS por toda la terraza!',
      quotes: [
        '«¡Sukka! Un minuto que salgo a por un IQOS.»',
        '«En la cocina mando yo, y en la barra también.»',
        '«Con el delantal puesto no fallo una.»',
      ],
    },
    {
      id: 'driss',
      name: 'DRISS',
      role: 'LIMPIEZA · VASOS & TAMARAS',
      portrait: 'assets/p_driss.jpg',
      head: 'assets/h_driss.png',
      accent: '#c1272d',
      accent2: '#00a651',
      stats: { vel: 4, fue: 4, alc: 5, def: 3 },
      speed: 360,
      maxHp: 990,
      dmgScale: 1.03,
      defScale: 0.99,
      outfit: 'driss',
      sp1Name: 'Vaso Volador',
      sp1Desc: 'Lanza un vaso recién lavado girando a toda velocidad.',
      sp2Name: 'Lluvia de Copas',
      sp2Desc: 'Triple ráfaga de vasos directos desde el fregadero.',
      superName: '¡TAMARAS!',
      superDesc: '¡Bandera de Marruecos y dátil gigante explosivo por toda la terraza!',
      quotes: [
        '«¡Todo limpísimo, menos el suelo después de este vaso!»',
        '«¡Toma tamaras de primera!»',
        '«El lavavajillas no descansa, y yo tampoco.»',
      ],
    },
    {
      id: 'jose',
      name: 'JOSÉ',
      role: 'TRIPEO · CABALLO BLANCO',
      portrait: 'assets/p_jose.jpg',
      head: 'assets/h_jose.png',
      accent: '#f8fafc',
      accent2: '#ffbe2e',
      stats: { vel: 4, fue: 5, alc: 4, def: 3 },
      speed: 355,
      maxHp: 1020,
      dmgScale: 1.05,
      defScale: 1.0,
      outfit: 'jose',
      sp1Name: 'Tripeo',
      sp1Desc: 'Lanza palabras gigantes de «TRIPEO» con brillo neón.',
      superName: 'El Caballo Blanco',
      superDesc: '¡Un caballo blanco en llamas arrasa toda la terraza!',
      quotes: [
        '«¡Qué tripeo llevas, hermano!»',
        '«Cuando sale El Caballo Blanco, nadie aguanta en pie.»',
        '«Puro tripeo en Puerto Banús.»',
      ],
    },
    {
      id: 'andrea',
      name: 'ANDREA',
      role: 'ACEITE & ¡VAYA PAQUETE!',
      portrait: 'assets/p_andrea.jpg',
      head: 'assets/h_andrea.png',
      accent: '#dc2626',
      accent2: '#facc15',
      stats: { vel: 5, fue: 4, alc: 4, def: 3 },
      speed: 385,
      maxHp: 1000,
      dmgScale: 1.05,
      defScale: 0.99,
      outfit: 'andrea',
      sp1Name: 'Botella de Aceite',
      sp1Desc: 'Lanza una botella rota de aceite chorreando a toda fuerza.',
      superName: '¡Vaya Paquete!',
      superDesc: '¡Lanza un paquete gigante explosivo por toda la terraza!',
      quotes: [
        '«¡Cuidado con el aceite, que resbala!»',
        '«¡Vaya paquete te acabas de llevar!»',
        '«¡Entrega express con sello de Puerto Banús!»',
      ],
    },
    {
      id: 'nick',
      name: 'NICK',
      role: 'BANDEJA & ♪ DIME LA VERDAD',
      portrait: 'assets/p_nick.jpg',
      head: 'assets/h_nick.png',
      accent: '#f472b6',
      accent2: '#fde047',
      stats: { vel: 5, fue: 4, alc: 5, def: 3 },
      speed: 382,
      maxHp: 980,
      dmgScale: 1.04,
      defScale: 0.98,
      outfit: 'nick',
      sp1Name: 'Baby, dime la verdad',
      sp1Desc: 'Canta con estilo lanzando ondas musicales rosa y oro.',
      superName: '¡Bandeja Voladora!',
      superDesc: '¡Lanza su bandeja gigante cargada de botellas y copas por toda la terraza!',
      quotes: [
        '«♪ Baby, dime la verdad… ¿quién sirve con más estilo que yo? ♪»',
        '«¡La bandeja nunca cae… salvo que vaya directa hacia ti!»',
        '«Un brindis en Puerto Banús y el turno ganado con clase.»',
      ],
    },
    {
      id: 'vanessa',
      name: 'VANESSA PAPARELLI',
      role: 'JEFA FINAL · D&G ARMONIZACIÓN',
      portrait: 'assets/p_vanessa.jpg',
      head: 'assets/h_vanessa.png',
      accent: '#facc15',
      accent2: '#fef08a',
      isBoss: true,
      stats: { vel: 4, fue: 5, alc: 5, def: 5 },
      speed: 375,
      maxHp: 1220,
      dmgScale: 1.12,
      defScale: 1.08,
      outfit: 'vanessa',
      sp1Name: 'Armonización D&G',
      sp1Desc: 'Lanza ondas doradas de armonización con el sello D&G.',
      superName: 'Armonización Total D&G',
      superDesc: '¡Explosión barroca dorada D&G que armoniza toda la terraza!',
      quotes: [
        '«Un toque de armonización… y siempre en Dolce & Gabbana.»',
        '«En Puerto Banús la elegancia no se negocia.»',
        '«Te falta brillo, cariño. Deja que te armonice.»',
      ],
    },
  ];

  // === EXCLUSIVE NON-PLAYABLE ICONIC ENEMIES (MODO HISTORIA ONLY) ===
  const CAMPAIGN_ENEMIES = [
    {
      id: 'jose_almacen',
      name: 'JOSÉ ALMACÉN',
      role: 'JEFE DE ALMACÉN · LAS BOLSAS',
      portrait: 'assets/p_jose_almacen.jpg',
      head: 'assets/h_jose_almacen.png',
      accent: '#facc15',
      accent2: '#ef4444',
      isCampaignEnemy: true,
      stageIdx: 3, // El Almacén (escala real!)
      cpuLevel: 0,
      stats: { vel: 2, fue: 2, alc: 3, def: 2 },
      speed: 270,
      maxHp: 820,
      dmgScale: 0.65,
      defScale: 0.85,
      outfit: 'jose_almacen',
      sp1Name: 'Bolsa de Cliente',
      sp1Desc: 'Lanza una bolsa negra de lujo reservada para clientes.',
      superName: '¡No las cojas más!',
      superDesc: '¡Lluvia gigante de bolsas de clientes por todo el pasillo del almacén!',
      quotes: [
        '«¡Las bolsas son para los clientes, no para el staff!»',
        '«¡No las cojas más, que luego faltan arriba!»',
        '«¡Aquí en el almacén no se mueve ni una bolsa!»',
      ],
      introLines: (hero) => [
        { side: 'narrator', speaker: 'PUERTO BANÚS · DOLCE & GABBANA', text: 'Atardece frente a la fachada de Dolce & Gabbana y Martini Bar en Puerto Banús. Arranca otro turno…' },
        { side: 'narrator', speaker: 'EL ALMACÉN', text: 'Entras al almacén y ves las bolsas negras de los clientes colocadas en el mostrador…' },
        { side: 'right', speaker: 'JOSÉ ALMACÉN', text: `«¡Ey, ${hero.name}! Espera un momento… ¿por qué has cogido las bolsas que son para los clientes?»` },
        { side: 'left', speaker: hero.name, text: '«Tranquilo, José, solo cogí una para guardar mis cosas del turno…»' },
        { side: 'right', speaker: 'JOSÉ ALMACÉN', fx: 'shake', text: '«¡Las bolsas son para los clientes, no para el staff! ¡No las cojas más, que luego faltan arriba!»' },
        { side: 'left', speaker: hero.name, fx: 'shake', text: '«¡Venga ya, por una bolsa no se hunde el almacén!»' },
        { side: 'right', speaker: 'JOSÉ ALMACÉN', fx: 'flash', text: '«¡Pues te enteras ahora mismo! ¡Suelta esa bolsa!»' },
      ],
      winLines: (hero) => [
        { side: 'right', speaker: 'JOSÉ ALMACÉN', text: '«Vale, vale… qué carácter tienes, máquina. Pero te lo digo en serio: ¡las bolsas de los clientes no se tocan más!»' },
        { side: 'left', speaker: hero.name, text: '«Trato hecho, José. Ahí te las dejo todas colocaditas.»' },
        { side: 'right', speaker: 'JOSÉ ALMACÉN', text: '«¡Y sube ya al Muro Martini! Se oyen chispazos y a Matt gritando con los cables de la mesa del DJ.»' },
      ],
    },
    {
      id: 'matt',
      name: 'MATT CORREA',
      role: 'EL DISYOKEI · MURO MARTINI',
      portrait: 'assets/p_matt.jpg',
      head: 'assets/h_matt.png',
      accent: '#38bdf8',
      accent2: '#facc15',
      isCampaignEnemy: true,
      stageIdx: 0, // El Muro Martini (cronológico!)
      cpuLevel: 0,
      stats: { vel: 2, fue: 2, alc: 4, def: 2 },
      speed: 285,
      maxHp: 880,
      dmgScale: 0.72,
      defScale: 0.86,
      outfit: 'matt',
      sp1Name: 'Vinilo Disyokei',
      sp1Desc: 'Lanza un disco de vinilo clásico con onda sonora.',
      superName: '¡Una Agüinchi!',
      superDesc: '¡Pide agua a gritos y arrasa la terraza con una botella gigante y vinilos!',
      quotes: [
        '«¿Qué pasa, tronco? ¡A mover el esqueleto!»',
        '«¿Me das una agüinchi? Que hace calor en la cabina.»',
        '«¡El disyokei lleva pinchando desde los 90!»',
      ],
      introLines: (hero) => [
        {
          side: 'narrator',
          speaker: 'PUERTO BANÚS · 23:45 H',
          text: 'Viernes noche en el Martini Bar. La terraza brilla bajo la luna… pero en la cabina del DJ solo se oyen chispas y un nudo imposible de cables.',
        },
        {
          side: 'right',
          speaker: 'MATT CORREA',
          fx: 'shake',
          text: '«¡¿Qué pasa, tronco?! ¡¿Qué narices le han hecho a la mesa del disyokei?! ¡Llevo treinta años pinchando y en mi vida he visto un lío así!»',
        },
        {
          side: 'left',
          speaker: hero.name,
          text: '«Ey, Matt, baja un cambio… ¡yo solo venía a pedir un temazo para animar la terraza! Ni he rozado tus cables.»',
        },
        {
          side: 'right',
          speaker: 'MATT CORREA',
          fx: 'flash',
          text: '«¡Eso dicen todos los que no distinguen un RCA de un jack! ¡Hasta que no te eche un combate de los de antes no me calmo…!»',
        },
        {
          side: 'right',
          speaker: 'MATT CORREA',
          text: '«…y cuando acabemos, me vas trayendo una agüinchi bien fresquita, ¿eh, tronco?»',
        },
        {
          side: 'left',
          speaker: hero.name,
          fx: 'shake',
          text: '«¡Suelta los platos entonces! ¡Si te gano, te pones el temazo ahora mismo!»',
        },
      ],
      winLines: (hero) => [
        {
          side: 'right',
          speaker: 'MATT CORREA',
          text: '«Uf… perdóname, tronco. Me subió la tensión con tanto cable liado en la mesa del disyokei… tienes buena pegada.»',
        },
        {
          side: 'right',
          speaker: 'MATT CORREA',
          text: '«Deja que me aparte un segundo… creo que necesito una cocacolinchi bien fría con hielo y limón.»',
        },
        {
          side: 'left',
          speaker: hero.name,
          text: '«Sin problema, Matt. ¡A la barra a por esa cocacolinchi y descansa un rato!»',
        },
      ],
    },
    {
      id: 'davide',
      name: 'DAVIDE APOZA',
      role: 'ITALIANO · CABALLO & €€€',
      portrait: 'assets/p_davide.jpg',
      head: 'assets/h_davide.png',
      accent: '#facc15',
      accent2: '#ef4444',
      isCampaignEnemy: true,
      stageIdx: 1, // Terraza del Mar (sunny Mediterranean!)
      cpuLevel: 1,
      stats: { vel: 3, fue: 3, alc: 4, def: 3 },
      speed: 332,
      maxHp: 1020,
      dmgScale: 0.94,
      defScale: 0.96,
      outfit: 'davide',
      sp1Name: 'Factura €999',
      sp1Desc: 'Lanza facturas carísimas al grito de «¡De tomar!».',
      superName: 'Galope de Amor Ruso',
      superDesc: 'Carga a caballo con bandera italiana, monedas y facturas €999.',
      quotes: [
        '«¿Qué queréis de tomar? Eso sí, barato no es.»',
        '«Ahora solo monto a caballo con mi novia rusa, ciao!»',
        '«Te paso la factura luego… ¡pero prepara la cartera!»',
      ],
      introLines: (hero) => [
        {
          side: 'narrator',
          speaker: 'TIMBRE · ¡DING-DONG!',
          text: 'Apenas se cierra la puerta tras Matt, suena el timbre de servicio. Aparece Davide Apoza… completamente con las manos vacías.',
        },
        {
          side: 'right',
          speaker: 'DAVIDE APOZA',
          text: '«¡Ciao ragazzi! ¿Qué queréis de tomar? Traigo buenas y malas noticias… primero la mala: hoy NO hay pedido.»',
        },
        {
          side: 'left',
          speaker: hero.name,
          fx: 'shake',
          text: '«¡¿Cómo que no hay pedido, Davide?! ¡Es viernes noche y tenemos Puerto Banús hasta la bandera!»',
        },
        {
          side: 'right',
          speaker: 'DAVIDE APOZA',
          text: '«Calma, amico… hay huelga de camiones en Italia. Además, desde que tengo novia rusa ahora solo monto a caballo. ¡Un lujo!»',
        },
        {
          side: 'right',
          speaker: 'DAVIDE APOZA',
          fx: 'flash',
          text: '«Y si queréis que mueva un dedo ahora mismo… os va a salir caro. ¡€999 de tomar, sin regateo!»',
        },
        {
          side: 'left',
          speaker: hero.name,
          fx: 'shake',
          text: '«¡¿Novecientos noventa y nueve euros por NADA?! ¡Súbete al caballo si puedes, que de aquí no sales cobrando eso!»',
        },
      ],
      winLines: (hero) => [
        {
          side: 'right',
          speaker: 'DAVIDE APOZA',
          text: '«¡Mamma mia, qué mano dura! Vuelvo al galope con mi novia rusa… os dejo la factura de €999 en la barra por si acaso.»',
        },
        {
          side: 'left',
          speaker: hero.name,
          text: '«¡Quédate la factura y disfruta del paseo a caballo, Davide!»',
        },
        {
          side: 'narrator',
          speaker: 'MODO HISTORIA',
          text: 'Davide se marcha galopando… ¡pero llega la inspección sorpresa de Blas!',
        },
      ],
    },
    {
      id: 'blas',
      name: 'BLAS',
      role: 'INSPECTOR · ALÉRGENOS & DIAPO',
      portrait: 'assets/p_blas.jpg',
      head: 'assets/h_blas.png',
      accent: '#38bdf8',
      accent2: '#f59e0b',
      isCampaignEnemy: true,
      stageIdx: 0, // El Muro Martini (sunlit terrace inspection!)
      cpuLevel: 2,
      stats: { vel: 4, fue: 4, alc: 5, def: 4 },
      speed: 358,
      maxHp: 1160,
      dmgScale: 1.08,
      defScale: 1.06,
      outfit: 'blas',
      sp1Name: 'Vamos a ver la diapo',
      sp1Desc: 'Lanza una diapositiva de alérgenos y limpieza sellada NO CONFORME.',
      superName: 'Inspección Imperdonable',
      superDesc: 'Proyecta una mega-diapo del Reglamento UE 1169/2011 con rayo láser y alérgenos.',
      quotes: [
        '«A ver, tío, ¡vamos a ver la diapo!»',
        '«¿En serio no te sabes el límite de sulfitos? ¡Es imperdonable!»',
        '«De buen rollo te lo digo, ¿eh? Pero la limpieza a rajatabla.»',
      ],
      introLines: (hero) => [
        {
          side: 'narrator',
          speaker: 'CAPÍTULO 3 · INSPECCIÓN SORPRESA',
          text: 'El silencio dura tres segundos. A paso firme entra Blas: camisa impecable, jersey anudado a los hombros, sonrisa de diez y el puntero láser en ristre.',
        },
        {
          side: 'right',
          speaker: 'BLAS',
          text: '«¡Qué pasa, tío! Oye, fenomenal todo por aquí, de verdad… pero antes de seguir, ¡vamos a ver la diapo de alérgenos y limpieza un segundito!»',
        },
        {
          side: 'right',
          speaker: 'BLAS',
          fx: 'flash',
          text: '«Venga, pregunta súper facilita de manual: según el Anexo II del Reglamento UE 1169/2011, ¿desde cuántos mg/kg exactos se declaran los sulfitos y a qué temperatura se frena la histamina?»',
        },
        {
          side: 'left',
          speaker: hero.name,
          fx: 'shake',
          text: '«Ehhh… ¿cinco miligramos? ¿Veinte grados? ¡Blas, tío, que yo soy hostelero, no científico!»',
        },
        {
          side: 'right',
          speaker: 'BLAS',
          fx: 'slam',
          text: '«¡No, hombre, no! ¡Son 10 mg/kg y cadena de frío a ≤ 4 °C! Mira que te tengo un cariño enorme… pero ¡ES IMPERDONABLE que no te lo sepas!»',
        },
        {
          side: 'left',
          speaker: hero.name,
          fx: 'shake',
          text: '«¡¿Imperdonable por diez miligramos?! ¡Apunta bien el láser, Blas, que el examen lo hacemos peleando!»',
        },
      ],
      winLines: (hero) => [
        {
          side: 'right',
          speaker: 'BLAS',
          text: '«¡Oye, qué crack estás hecho, tío! Venga, aprobado raspado en alérgenos y limpieza… aunque la semana que viene repasamos la diapo igual, ¿eh?»',
        },
        {
          side: 'left',
          speaker: hero.name,
          text: '«¡Hecho, Blas! ¡Si traes tú el café y no haces preguntas trampa, me la estudio!»',
        },
        {
          side: 'narrator',
          speaker: 'MODO HISTORIA',
          text: '¡Capítulo 3 superado! Vuelves a la barra de DG Martini… y en un segundo llegan visitas.',
        },
      ],
    },
  ];

  // === AUDIO ENGINE (Web Audio Procedural Synth — zero external assets!) ===
  class ArcadeAudio {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.musicTimer = null;
      this.step = 0;
      this.track = 'muro';
      this.isPlayingMusic = false;
    }

    ensure() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    setEnabled(on) {
      this.enabled = on;
      if (!on) {
        this.stopMusic();
      } else {
        this.ensure();
        this.startMusic(this.track);
      }
    }

    startMusic(trackId) {
      this.track = trackId || 'muro';
      if (!this.enabled) return;
      this.stopMusic();
      const bpmMap = { muro: 118, mar: 116, night: 124 };
      const bpm = bpmMap[this.track] || 118;
      const stepMs = (60 / bpm / 4) * 1000;
      this.isPlayingMusic = true;
      this.step = 0;
      this.musicTimer = setInterval(() => this.playMusicStep(), stepMs);
    }

    stopMusic() {
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
      this.isPlayingMusic = false;
    }

    playMusicStep() {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const s = this.step % 16;
      this.step++;

      // Funky 90s arcade groove basslines per stage
      const patterns = {
        muro: [110, 0, 110, 130.8, 0, 146.8, 0, 130.8, 98, 0, 98, 123.5, 0, 130.8, 146.8, 0],
        mar: [130.8, 0, 0, 146.8, 164.8, 0, 130.8, 0, 110, 0, 110, 130.8, 146.8, 0, 123.5, 0],
        night: [82.4, 82.4, 0, 110, 98, 0, 123.5, 0, 82.4, 82.4, 0, 130.8, 110, 0, 98, 0],
      };
      const bass = (patterns[this.track] || patterns.muro)[s];

      // Kick on 0, 4, 8, 12 (plus syncopation on 10)
      if (s === 0 || s === 4 || s === 8 || s === 12 || (this.track === 'night' && s === 10)) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);
        g.gain.setValueAtTime(0.11, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
        osc.connect(g).connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.14);
      }

      // Snare on 4, 12
      if (s === 4 || s === 12) {
        this.noiseBurst(0.09, 0.04, 1800);
      }

      // Hi-hat on offbeats
      if (s % 2 === 1) {
        this.noiseBurst(0.03, 0.018, 6500);
      }

      // Synth bass
      if (bass > 0) {
        const osc = this.ctx.createOscillator();
        const filt = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        osc.type = this.track === 'night' ? 'sawtooth' : 'square';
        osc.frequency.setValueAtTime(bass, now);
        filt.type = 'lowpass';
        filt.frequency.setValueAtTime(520, now);
        filt.frequency.exponentialRampToValueAtTime(180, now + 0.12);
        g.gain.setValueAtTime(0.045, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.connect(filt).connect(g).connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.15);
      }

      // Bright chord stab on 0 and 6
      if (s === 0 || s === 6) {
        const root = this.track === 'mar' ? 329.6 : this.track === 'night' ? 246.9 : 261.6;
        [root, root * 1.25, root * 1.5].forEach((freq) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now);
          g.gain.setValueAtTime(0.018, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
          osc.connect(g).connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 0.19);
        });
      }
    }

    noiseBurst(dur, vol, freq) {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const bufSize = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'highpass';
      filt.frequency.value = freq;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(filt).connect(g).connect(this.ctx.destination);
      src.start(now);
    }

    tone(freq1, freq2, dur, type = 'sawtooth', vol = 0.08) {
      if (!this.enabled) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq1, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq2), now + dur);
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.01);
    }

    sfxSelect() { this.tone(540, 760, 0.07, 'square', 0.05); }
    sfxConfirm() { this.tone(440, 880, 0.14, 'square', 0.06); }
    sfxPunch() { this.tone(240, 70, 0.09, 'sawtooth', 0.09); this.noiseBurst(0.05, 0.08, 900); }
    sfxKick() { this.tone(180, 48, 0.13, 'sawtooth', 0.12); this.noiseBurst(0.07, 0.1, 600); }
    sfxBlock() { this.tone(620, 290, 0.07, 'square', 0.06); }
    sfxJump() { this.tone(220, 460, 0.1, 'triangle', 0.05); }
    sfxSpecial(id) {
      if (id === 'enrico') { this.tone(360, 920, 0.16, 'sawtooth', 0.09); this.noiseBurst(0.14, 0.07, 1400); }
      else if (id === 'nathan') { this.noiseBurst(0.18, 0.1, 2400); this.tone(720, 320, 0.16, 'sine', 0.08); }
      else if (id === 'manu') { this.tone(880, 1240, 0.08, 'sine', 0.07); setTimeout(() => this.tone(1100, 620, 0.1, 'triangle', 0.07), 55); }
      else if (id === 'sergio') { this.tone(130, 52, 0.25, 'sawtooth', 0.14); this.tone(260, 110, 0.2, 'square', 0.08); }
      else if (id === 'mark') { this.noiseBurst(0.24, 0.1, 1600); this.tone(300, 140, 0.2, 'triangle', 0.08); }
      else if (id === 'driss') { this.tone(1680, 2240, 0.09, 'sine', 0.08); setTimeout(() => this.tone(1420, 880, 0.12, 'triangle', 0.07), 50); }
      else if (id === 'jose') { this.tone(520, 1080, 0.12, 'triangle', 0.09); setTimeout(() => this.tone(760, 1480, 0.14, 'sine', 0.08), 55); }
      else if (id === 'jose_almacen') { this.tone(240, 290, 0.10, 'triangle', 0.09); }
      else if (id === 'andrea') { this.noiseBurst(0.14, 0.1, 2800); this.tone(1850, 920, 0.1, 'square', 0.06); }
      else if (id === 'nick') {
        this.tone(587, 659, 0.1, 'sine', 0.08);
        setTimeout(() => this.tone(740, 880, 0.12, 'triangle', 0.08), 75);
        setTimeout(() => this.tone(880, 784, 0.16, 'sine', 0.08), 165);
      }
      else if (id === 'vanessa') { this.tone(660, 1320, 0.22, 'sine', 0.09); setTimeout(() => this.tone(990, 1760, 0.24, 'triangle', 0.08), 70); }
      else if (id === 'matt') { this.tone(240, 880, 0.08, 'sawtooth', 0.08); setTimeout(() => this.tone(920, 190, 0.11, 'sawtooth', 0.08), 65); }
      else if (id === 'davide') { this.tone(980, 1480, 0.08, 'triangle', 0.09); setTimeout(() => this.tone(1320, 1960, 0.12, 'sine', 0.09), 65); }
    }
    sfxSuper() {
      this.tone(220, 880, 0.28, 'sawtooth', 0.12);
      setTimeout(() => this.tone(330, 1120, 0.32, 'square', 0.1), 80);
    }
    sfxBoom() {
      this.tone(160, 28, 0.38, 'sawtooth', 0.16);
      this.noiseBurst(0.32, 0.14, 500);
    }
    sfxKo() {
      this.tone(420, 80, 0.55, 'sawtooth', 0.15);
      this.noiseBurst(0.35, 0.12, 700);
    }
    sfxClash() {
      this.tone(1180, 420, 0.14, 'square', 0.11);
      this.tone(1760, 880, 0.18, 'triangle', 0.09);
      this.noiseBurst(0.12, 0.1, 3200);
    }
    sfxDenied() {
      this.tone(210, 145, 0.07, 'square', 0.05);
    }
    sfxDoorbell() {
      this.tone(880, 880, 0.32, 'sine', 0.14);
      setTimeout(() => this.tone(659.25, 659.25, 0.52, 'sine', 0.15), 260);
    }
    sfxLaser() {
      this.tone(1320, 980, 0.08, 'triangle', 0.09);
      setTimeout(() => this.tone(1760, 1560, 0.07, 'sine', 0.07), 55);
    }
    sfxStamp() {
      this.tone(180, 52, 0.18, 'sawtooth', 0.16);
      this.noiseBurst(0.11, 0.14, 1100);
    }
    sfxGlassClink() {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      [[2480, 0.0], [3120, 0.02], [2840, 0.19]].forEach(([f, dt]) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + dt);
        osc.frequency.exponentialRampToValueAtTime(f * 0.96, now + dt + 0.18);
        g.gain.setValueAtTime(0.0001, now + dt);
        g.gain.linearRampToValueAtTime(0.055, now + dt + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0008, now + dt + 0.2);
        osc.connect(g).connect(this.ctx.destination);
        osc.start(now + dt);
        osc.stop(now + dt + 0.22);
      });
    }
    sfxFootsteps() {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      [0.24, 0.48, 0.72].forEach((dt, idx) => {
        const vol = 0.032 + idx * 0.018;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(125 + (idx % 2) * 14, now + dt);
        osc.frequency.exponentialRampToValueAtTime(46, now + dt + 0.075);
        g.gain.setValueAtTime(vol, now + dt);
        g.gain.exponentialRampToValueAtTime(0.001, now + dt + 0.085);
        osc.connect(g).connect(this.ctx.destination);
        osc.start(now + dt);
        osc.stop(now + dt + 0.09);
      });
    }
    sfxSigh() {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const dur = 0.46;
      const buf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * dur), this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.Q.value = 1.6;
      filt.frequency.setValueAtTime(680, now);
      filt.frequency.exponentialRampToValueAtTime(240, now + dur);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.07, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(filt).connect(g).connect(this.ctx.destination);
      src.start(now);
    }
    sfxSteam() {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const dur = 0.55;
      const buf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * dur), this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'highpass';
      filt.frequency.setValueAtTime(2100, now);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.085, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(filt).connect(g).connect(this.ctx.destination);
      src.start(now);
    }
    sfxVoice(id) {
      const pitch = id === 'matt' ? 195
        : id === 'davide' ? 245
        : id === 'blas' ? 310
        : id === 'vanessa' ? 370
        : id === 'pablo' ? 255
        : id === 'raul' ? 215
        : id === 'sergio' ? 185
        : 225;
      const jitter = (Math.random() - 0.5) * 32;
      this.tone(pitch + jitter, pitch * 0.92 + jitter, 0.032, 'triangle', 0.032);
    }
  }

  const audio = new ArcadeAudio();

  // === IMAGE CACHE ===
  const images = {};
  function loadImg(key, path) {
    const im = new Image();
    im.src = assetUrl(path);
    images[key] = im;
    return im;
  }
  STAGES.forEach((s) => {
    loadImg('stage_' + s.id, s.img);
    loadImg('stage_' + s.id + '_port', s.img.replace(/\.jpg$/, '_port.jpg'));
  });
  loadImg('stage_fachada', 'assets/stage_fachada.jpg');
  loadImg('stage_fachada_port', 'assets/stage_fachada_port.jpg');
  ['enrico', 'jose', 'jose_almacen', 'matt', 'davide', 'blas'].forEach((id) => loadImg('cine_' + id, `assets/cine_${id}_ecu.jpg`));
  ['enrico', 'nathan', 'manu', 'sergio', 'mark', 'driss', 'jose', 'andrea'].forEach((id) => loadImg('cine_shy_' + id, `assets/cine_${id}_shy.jpg`));
  loadImg('p_jose_almacen', 'assets/p_jose_almacen.jpg');
  loadImg('p_raul', 'assets/p_raul.jpg');
  loadImg('p_pablo', 'assets/p_pablo.jpg');
  loadImg('h_raul', 'assets/h_raul.png');
  loadImg('h_pablo', 'assets/h_pablo.png');
  loadImg('c_01_barra', 'assets/c_01_barra.webp');
  loadImg('c_02_pedido', 'assets/c_02_pedido.webp');
  loadImg('c_07_puerto', 'assets/c_07_puerto.webp');
  loadImg('c_07_mostrador', 'assets/c_07_mostrador.webp');
  loadImg('c_cafe_recogido', 'assets/c_cafe_recogido.webp');
  loadImg('c_cafe_barba', 'assets/c_cafe_barba.webp');
  FIGHTERS.forEach((f) => {
    loadImg('p_' + f.id, f.portrait);
    loadImg('h_' + f.id, f.head);
  });
  CAMPAIGN_ENEMIES.forEach((f) => {
    loadImg('p_' + f.id, f.portrait);
    loadImg('h_' + f.id, f.head);
  });

  // === DOM REFERENCES ===
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  const screens = {
    title: document.getElementById('screen-title'),
    select: document.getElementById('screen-select'),
    story: document.getElementById('screen-story'),
    cutscene: document.getElementById('screen-cutscene'),
    cafe: document.getElementById('screen-cafe'),
    vs: document.getElementById('screen-vs'),
    fight: document.getElementById('screen-fight'),
  };

  const els = {
    btnBack: document.getElementById('btn-back'),
    btnPause: document.getElementById('btn-pause'),
    btnPad: document.getElementById('btn-pad'),
    btnCpu: document.getElementById('btn-cpu'),
    lblCpu: document.getElementById('lbl-cpu'),
    btnStageTop: document.getElementById('btn-stage-top'),
    lblStageTop: document.getElementById('lbl-stage-top'),
    selMusic: document.getElementById('sel-music'),
    btnTouch: document.getElementById('btn-touch'),
    btnSound: document.getElementById('btn-sound'),
    btnMoves: document.getElementById('btn-moves'),
    titleBg: document.getElementById('title-bg'),
    selectBg: document.getElementById('select-bg'),
    titleLeftImg: document.getElementById('title-left-img'),
    titleRightImg: document.getElementById('title-right-img'),
    rosterGrid: document.getElementById('roster-grid'),
    cardP1: document.getElementById('card-p1'),
    cardP2: document.getElementById('card-p2'),
    stagePicker: document.getElementById('stage-picker'),
    spIdx: document.getElementById('sp-idx'),
    spThumb: document.getElementById('sp-thumb'),
    spName: document.getElementById('sp-name'),
    spDesc: document.getElementById('sp-desc'),
    spPrev: document.getElementById('sp-prev'),
    spNext: document.getElementById('sp-next'),
    selModeBadge: document.getElementById('sel-mode-badge'),
    selPrompt: document.getElementById('sel-prompt'),
    btnFight: document.getElementById('btn-fight'),
    hudP1Img: document.getElementById('hud-p1-img'),
    hudP2Img: document.getElementById('hud-p2-img'),
    hudP1Name: document.getElementById('hud-p1-name'),
    hudP2Name: document.getElementById('hud-p2-name'),
    hudP2Tag: document.getElementById('hud-p2-tag'),
    hudP1Fill: document.getElementById('hud-p1-fill'),
    hudP1Trail: document.getElementById('hud-p1-trail'),
    hudP2Fill: document.getElementById('hud-p2-fill'),
    hudP2Trail: document.getElementById('hud-p2-trail'),
    hudP1Rounds: document.getElementById('hud-p1-rounds'),
    hudP2Rounds: document.getElementById('hud-p2-rounds'),
    hudP1Combo: document.getElementById('hud-p1-combo'),
    hudP2Combo: document.getElementById('hud-p2-combo'),
    hudTimer: document.getElementById('hud-timer'),
    hudRoundLabel: document.getElementById('hud-round-label'),
    hudP1Super: document.getElementById('hud-p1-super'),
    hudP2Super: document.getElementById('hud-p2-super'),
    hudP1SuperPct: document.getElementById('hud-p1-super-pct'),
    hudP2SuperPct: document.getElementById('hud-p2-super-pct'),
    hudP1SuperLbl: document.getElementById('hud-p1-super-lbl'),
    hudP2SuperLbl: document.getElementById('hud-p2-super-lbl'),
    hudP1Sp: document.getElementById('hud-p1-sp'),
    hudP2Sp: document.getElementById('hud-p2-sp'),
    btnTouchSp1: document.getElementById('btn-touch-sp1'),
    btnTouchSuper: document.getElementById('btn-touch-super'),
    lblTouchSp1: document.getElementById('lbl-touch-sp1'),
    subTouchSp1: document.getElementById('sub-touch-sp1'),
    touchLayer: document.getElementById('touch-layer'),
    modalPause: document.getElementById('modal-pause'),
    modalVictory: document.getElementById('modal-victory'),
    modalMoves: document.getElementById('modal-moves'),
    movesDir: document.getElementById('moves-directory'),
    photoUpload: document.getElementById('photo-upload'),
  };

  // === GLOBAL GAME STATE ===
  const CPU_LEVELS = ['FÁCIL', 'NORMAL', 'PRO'];
  const nonBossIndices = () => FIGHTERS.map((f, i) => (f.isBoss ? -1 : i)).filter((i) => i >= 0);
  const bossIdx = () => FIGHTERS.findIndex((f) => f.isBoss);
  const state = {
    screen: 'title',
    mode: 'campaign', // 'campaign' | 'story' | 'arcade' | 'versus' | 'training'
    cpuIdx: 1,
    stageIdx: 0, // default: 0 -> EL MURO MARTINI (logo central + suelo trencadís rojo!)
    p1Idx: 0,
    p2Idx: 1 + Math.floor(Math.random() * Math.max(1, nonBossIndices().length - 1)),
    selectTurn: 1, // 1 = picking J1, 2 = picking CPU / J2 / DOJO
    menuIdx: 0,
    paused: false,
    touchOn: false,
    musicChoice: 'auto',
    uploadTargetIdx: null,
    storyLadder: [],
    storyIdx: 0,
    storyStats: { wins: 0, totalHits: 0, totalDmg: 0, maxCombo: 0 },
    campaignIdx: 0,
    campaignStats: { wins: 0, totalHits: 0, totalDmg: 0, maxCombo: 0 },
  };

  // === FIGHT MATCH STATE ===
  let match = null;
  let lastTime = 0;
  let titlePreviewTimer = 0;
  let titlePreviewIdx = 0;

  // Input state
  const keys = new Set();
  const justPressed = new Set();

  function syncTouchDeck() {
    const show = state.touchOn && state.screen === 'fight';
    els.touchLayer.classList.toggle('hidden', !show);
    document.getElementById('app').classList.toggle('touch-visible', show);
    els.btnTouch.classList.toggle('tb-btn-on', state.touchOn);
  }

  function setScreen(name) {
    const prevScreen = state.screen;
    state.screen = name;
    Object.entries(screens).forEach(([k, el]) => el?.classList.toggle('active', k === name));
    els.btnBack.classList.toggle('hidden', name !== 'select');
    els.btnPause.classList.toggle('hidden', name !== 'fight');
    els.modalPause.classList.add('hidden');
    els.modalVictory.classList.add('hidden');
    if (name !== 'story') stopStoryTimer();
    if (name !== 'cutscene') stopCutscene();
    if (prevScreen === 'cafe' && name !== 'cafe') window.MartiniCafe?.close?.();
    if (name !== 'fight') {
      state.paused = false;
      match = null;
      screens.fight.classList.remove('super-active');
      applyStageBackdrops();
    }
    if (name === 'select') {
      state.selectTurn = 1;
      renderSelectUI();
    }
    syncTouchDeck();
    syncMusic();
  }
  window.__mbSetScreen = setScreen;

  function currentStage() {
    return STAGES[state.stageIdx];
  }

  function applyStageBackdrops() {
    const st = currentStage();
    const bgUrl = `url("${assetUrl(st.img)}")`;
    els.titleBg.style.backgroundImage = bgUrl;
    els.selectBg.style.backgroundImage = bgUrl;
    els.lblStageTop.textContent = st.short;
    els.spIdx.textContent = `${state.stageIdx + 1}/${STAGES.length}`;
    els.spThumb.src = assetUrl(st.img);
    els.spName.textContent = st.name;
    els.spDesc.textContent = st.desc;
  }

  function syncMusic() {
    if (!audio.enabled) return;
    const t = state.musicChoice === 'auto' ? currentStage().track : state.musicChoice;
    audio.startMusic(t);
  }

  function cycleStage(dir = 1) {
    state.stageIdx = (state.stageIdx + dir + STAGES.length) % STAGES.length;
    audio.sfxSelect();
    applyStageBackdrops();
    syncMusic();
  }

  // === BUILD ROSTER UI (7x2 grid showing 4 active fighters + 10 future coworker slots!) ===
  function renderStatBars(stats) {
    const items = [
      ['VEL', stats.vel, 's-vel'],
      ['FUE', stats.fue, 's-fue'],
      ['ALC', stats.alc, 's-alc'],
      ['DEF', stats.def, 's-def'],
    ];
    return `<div class="fi-stats">${items
      .map(([lbl, val, cls]) => {
        const segs = Array.from({ length: 5 }, (_, i) => `<i class="stat-seg ${i < val ? 'on' : ''}"></i>`).join('');
        return `<div class="stat-col ${cls}"><span>${lbl}</span><div class="stat-segs">${segs}</div></div>`;
      })
      .join('')}</div>`;
  }

  function renderFighterCardInfo(targetEl, f, label, slotNum) {
    targetEl.classList.toggle('fi-pick-active', state.selectTurn === slotNum);
    targetEl.innerHTML = `
      <div class="fi-top">
        <div>
          <div class="fi-label">${label}</div>
          <div class="fi-name-row">
            <button class="fi-arrow" data-slot="${slotNum}" data-dir="-1" type="button" aria-label="Anterior">◀</button>
            <div class="fi-name">${f.name}</div>
            <button class="fi-arrow" data-slot="${slotNum}" data-dir="1" type="button" aria-label="Siguiente">▶</button>
          </div>
        </div>
        ${renderStatBars(f.stats)}
      </div>
      <div class="fi-moves">★ <strong>○ [H] ${f.sp1Name}</strong> · 🛡️ <strong>Atrás = Cubrirse</strong><br/>${f.sp1Desc}</div>
      <div class="fi-super">🔥 <strong>SÚPER [R/I]: ${f.superName}</strong> — ${f.superDesc}</div>
    `;
    targetEl.querySelectorAll('.fi-arrow').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const dir = Number(btn.dataset.dir);
        if (slotNum === 1) {
          state.p1Idx = (state.p1Idx + dir + FIGHTERS.length) % FIGHTERS.length;
        } else {
          state.p2Idx = (state.p2Idx + dir + FIGHTERS.length) % FIGHTERS.length;
        }
        state.selectTurn = slotNum;
        audio.sfxSelect();
        renderSelectUI();
      });
    });
    targetEl.onclick = () => {
      state.selectTurn = slotNum;
      audio.sfxSelect();
      renderSelectUI();
    };
  }

  function renderSelectUI() {
    const isStory = state.mode === 'story';
    const isCampaign = state.mode === 'campaign';
    const campEnemy = CAMPAIGN_ENEMIES[state.campaignIdx] || CAMPAIGN_ENEMIES[0];
    const modeLabel = isCampaign
      ? `📖 MODO HISTORIA · CAP. ${state.campaignIdx + 1} · ???`
      : isStory
      ? '🏆 TORNEO MARTINI · JEFA: VANESSA'
      : state.mode === 'arcade'
      ? `1P VS CPU (${CPU_LEVELS[state.cpuIdx]})`
      : state.mode === 'versus'
      ? '2P VERSUS LOCAL'
      : 'ENTRENAMIENTO (DOJO)';
    const p2Label = isCampaign ? 'RIVAL' : isStory ? 'JEFA' : state.mode === 'versus' ? 'J2' : state.mode === 'training' ? 'DOJO' : 'CPU';
    els.selModeBadge.textContent = modeLabel;

    // Build 14 slots: coworkers fill 0..12, Vanessa Paparelli (Final Boss) always anchors slot 13 (#14)!
    // NOTE: CAMPAIGN_ENEMIES (Matt Correa, etc.) are EXCLUSIVE and NEVER added to this playable grid!
    const reg = nonBossIndices();
    const bIdx = bossIdx();
    if (isStory && bIdx >= 0) {
      state.p2Idx = bIdx;
      state.selectTurn = 1;
    } else if (isCampaign) {
      state.selectTurn = 1;
    }

    let html = '';
    for (let slot = 0; slot < 14; slot++) {
      let fighterIdx = -1;
      if (slot === 13 && bIdx >= 0) fighterIdx = bIdx;
      else if (slot < reg.length) fighterIdx = reg[slot];

      if (fighterIdx >= 0) {
        const f = FIGHTERS[fighterIdx];
        const isP1 = fighterIdx === state.p1Idx;
        const isP2 = !isCampaign && fighterIdx === state.p2Idx;
        html += `
          <div class="r-card ${f.isBoss ? 'is-boss' : ''} ${isP1 ? 'sel-p1' : ''} ${isP2 ? 'sel-p2' : ''}" data-idx="${fighterIdx}">
            ${isP1 ? '<span class="r-tag r-tag-p1">J1</span>' : ''}
            ${isP2 && !f.isBoss ? `<span class="r-tag r-tag-p2">${p2Label}</span>` : ''}
            ${f.isBoss ? '<span class="r-tag-boss">👑 JEFA FINAL</span>' : ''}
            <img src="${assetUrl(f.portrait)}" alt="${f.name}" />
            <div class="r-card-info">
              <span class="r-name">${f.name}</span>
              <span class="r-role">${f.role}</span>
            </div>
          </div>`;
      } else {
        html += `
          <div class="r-card r-locked" title="Espacio para el compañero #${slot + 1}">
            <span class="lock-num">${slot + 1}</span>
            <span class="lock-lbl">PRÓXIMO<br/>COMPAÑERO</span>
          </div>`;
      }
    }
    els.rosterGrid.innerHTML = html;

    // Bind roster clicks — works for choosing BOTH J1 and CPU/J2/DOJO in 2 taps!
    els.rosterGrid.querySelectorAll('.r-card[data-idx]').forEach((card) => {
      card.addEventListener('click', (e) => {
        const idx = Number(card.dataset.idx);
        audio.sfxSelect();
        if (isStory || isCampaign) {
          state.p1Idx = idx;
          state.selectTurn = 1;
        } else if (state.selectTurn === 1) {
          state.p1Idx = idx;
          state.selectTurn = 2; // next tap chooses CPU / J2 / DOJO!
        } else {
          state.p2Idx = idx;
          state.selectTurn = 1;
        }
        renderSelectUI();
      });
    });

    // Right-click picks CPU/P2 quickly on desktop
    els.rosterGrid.querySelectorAll('.r-card[data-idx]').forEach((card) => {
      card.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        if (isStory || isCampaign) return;
        const idx = Number(card.dataset.idx);
        state.p2Idx = idx;
        state.selectTurn = 1;
        audio.sfxSelect();
        renderSelectUI();
      });
    });

    const p1 = FIGHTERS[state.p1Idx];
    const p2 = isCampaign ? campEnemy : FIGHTERS[state.p2Idx];
    renderFighterCardInfo(els.cardP1, p1, 'JUGADOR 1', 1);
    if (isCampaign) {
      els.cardP2.classList.remove('fi-pick-active');
      els.cardP2.innerHTML = `
        <div class="fi-mystery-body">
          <div class="fi-label">RIVAL SECRETO · HISTORIA</div>
          <div class="fi-mystery-title">???</div>
          <div class="fi-mystery-sub">Enfréntate a rivales sorpresa durante tu turno en Martini Bar Puerto Banús. ¡Descúbrelo al entrar!</div>
        </div>
      `;
      els.cardP2.onclick = null;
      els.cardP2.style.cursor = 'default';
    } else {
      renderFighterCardInfo(
        els.cardP2,
        p2,
        isStory
          ? 'JEFA FINAL · TORNEO'
          : state.mode === 'versus'
          ? 'JUGADOR 2'
          : state.mode === 'training'
          ? 'RIVAL DOJO'
          : `CPU · ${CPU_LEVELS[state.cpuIdx]}`,
        2
      );
      els.cardP2.style.cursor = '';
    }

    // Sync BIG Selected Fighter Showcase (#sel-hero-stage)
    const shsP1 = document.getElementById('shs-p1');
    const shsP2 = document.getElementById('shs-p2');
    if (shsP1 && shsP2) {
      const p1Sp = document.getElementById('shs-p1-sprite');
      const p2Sp = document.getElementById('shs-p2-sprite');
      const p1Bg = document.getElementById('shs-p1-bg');
      const p2Bg = document.getElementById('shs-p2-bg');
      const p1New = assetUrl(p1.portrait);
      const p2New = assetUrl(p2.portrait);
      if (p1Sp && p1Sp.getAttribute('data-fid') !== p1.id) {
        p1Sp.setAttribute('data-fid', p1.id);
        p1Sp.src = p1New;
        p1Sp.classList.remove('shs-pop'); void p1Sp.offsetWidth; p1Sp.classList.add('shs-pop');
      }
      shsP2.classList.toggle('shs-mystery', isCampaign);
      if (isCampaign) {
        if (p2Sp) { p2Sp.removeAttribute('data-fid'); p2Sp.style.visibility = 'hidden'; }
        if (p2Bg) p2Bg.style.backgroundImage = '';
      } else {
        if (p2Sp) {
          p2Sp.style.visibility = '';
          if (p2Sp.getAttribute('data-fid') !== p2.id) {
            p2Sp.setAttribute('data-fid', p2.id);
            p2Sp.src = p2New;
            p2Sp.classList.remove('shs-flip');
            p2Sp.classList.remove('shs-pop'); void p2Sp.offsetWidth; p2Sp.classList.add('shs-pop');
          }
        }
        if (p2Bg) p2Bg.style.backgroundImage = `url("${assetUrl(p2.portrait)}")`;
      }
      if (p1Bg) p1Bg.style.backgroundImage = `url("${assetUrl(p1.portrait)}")`;
      document.getElementById('shs-p1-name').textContent = p1.name;
      document.getElementById('shs-p1-role').textContent = p1.role;
      document.getElementById('shs-p2-tag').textContent = isCampaign ? 'RIVAL OCULTO' : isStory ? 'JEFA FINAL' : p2Label;
      document.getElementById('shs-p2-name').textContent = isCampaign ? '???' : p2.name;
      document.getElementById('shs-p2-role').textContent = isCampaign ? 'SORPRESA DEL CAPÍTULO' : p2.role;
      shsP1.classList.toggle('is-active', state.selectTurn === 1);
      shsP2.classList.toggle('is-active', !isStory && !isCampaign && state.selectTurn === 2);
      shsP1.onclick = () => { state.selectTurn = 1; audio.sfxSelect(); renderSelectUI(); };
      shsP2.onclick = isCampaign || isStory ? null : () => { state.selectTurn = 2; audio.sfxSelect(); renderSelectUI(); };
      shsP2.style.cursor = isCampaign || isStory ? 'default' : 'pointer';
    }

    // Sync slot toggle pills
    const btnP1 = document.getElementById('btn-pick-p1');
    const btnP2 = document.getElementById('btn-pick-p2');
    if (btnP1 && btnP2) {
      btnP1.classList.toggle('active', state.selectTurn === 1);
      btnP2.classList.toggle('active', !isStory && !isCampaign && state.selectTurn === 2);
      document.getElementById('lbl-pick-p1').textContent = p1.name;
      document.getElementById('lbl-pick-p2-tag').textContent = p2Label;
      document.getElementById('lbl-pick-p2').textContent = isCampaign ? '???' : isStory ? 'VANESSA' : p2.name;
    }

    els.selPrompt.textContent = isCampaign
      ? 'ELIGE TU LUCHADOR · ¡RIVALES SORPRESA!'
      : isStory
      ? 'ELIGE TU LUCHADOR Y ¡A POR LA TORRE!'
      : state.selectTurn === 1
      ? 'ELIGE J1 (O USA ◀ ▶)'
      : `ELIGE ${p2Label} (O PULSA 🎲)`;
  }

  function renderMovesDirectory() {
    els.movesDir.innerHTML = FIGHTERS.map(
      (f) => `
      <div class="md-item">
        <img src="${assetUrl(f.portrait)}" alt="${f.name}" />
        <div>
          <strong>${f.name} · ${f.role}</strong>
          <p><strong>○ [H]</strong> ${f.sp1Name} · 🛡️ <strong>Atrás</strong> Cubrirse<br/><strong>△ [R]</strong> ${f.superName}</p>
        </div>
      </div>`
    ).join('');
  }

  // Handle live custom photo upload
  els.photoUpload.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file || state.uploadTargetIdx == null) return;
    const reader = new FileReader();
    reader.onload = () => {
      const f = FIGHTERS[state.uploadTargetIdx];
      const dataUrl = reader.result;
      f.portrait = dataUrl;
      f.head = dataUrl;
      const imP = new Image();
      imP.src = dataUrl;
      images['p_' + f.id] = imP;
      images['h_' + f.id] = imP;
      ASSET_MAP[f.portrait] = dataUrl;
      audio.sfxConfirm();
      renderSelectUI();
      renderMovesDirectory();
    };
    reader.readAsDataURL(file);
  });

  // === FIGHTER RUNTIME OBJECT ===
  function createFighter(def, side) {
    const isP1 = side === 0;
    return {
      def,
      side,
      x: isP1 ? 340 : W - 340,
      y: FLOOR_Y,
      vx: 0,
      vy: 0,
      facing: isP1 ? 1 : -1,
      hp: def.maxHp,
      maxHp: def.maxHp,
      trailHp: def.maxHp,
      super: 0, // 0..100
      wins: 0,
      state: 'idle', // idle | walk | jump | crouch | block | hit | knock | attack | special | super | victory
      stateTimer: 0,
      animTime: 0,
      move: null,
      moveHitDone: false,
      comboCount: 0,
      comboDmg: 0,
      comboTimer: 0,
      headScale: 1,
      targetHeadScale: 1,
      flashTimer: 0,
      lowBlockFlash: 0,
      landTimer: 0,
      getupTimer: 0,
      totalHits: 0,
      maxCombo: 0,
      totalDmg: 0,
      aiTimer: 0,
      aiAction: 'idle',
      puddleSlow: 0,
      bottleGlow: 0,
      spCooldown: 0,
      spDenyTimer: 0,
    };
  }

  let vsTimer = 0;
  const VS_DURATION = 2.4;

  function buildStoryLadder(playerIdx) {
    const others = nonBossIndices().filter((i) => i !== playerIdx);
    // Shuffle coworkers so every run feels fresh, then always cap with Vanessa Paparelli!
    for (let i = others.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [others[i], others[j]] = [others[j], others[i]];
    }
    const b = bossIdx();
    if (b >= 0 && b !== playerIdx) others.push(b);
    return others;
  }

  function applyStoryStageAndDifficulty() {
    const total = state.storyLadder.length;
    const isBossFight = !!FIGHTERS[state.p2Idx]?.isBoss;
    // Rotate across the 3 Martini Bar stages; Vanessa's showdown is always Noche en Banús!
    state.stageIdx = isBossFight ? 2 : state.storyIdx % STAGES.length;
    // Gentle difficulty ramp: Fácil -> Normal -> Pro (Final Boss!)
    state.cpuIdx = isBossFight ? 2 : state.storyIdx < Math.ceil(total * 0.3) ? 0 : state.storyIdx < Math.ceil(total * 0.72) ? 1 : 2;
    els.lblCpu.textContent = CPU_LEVELS[state.cpuIdx];
    applyStageBackdrops();
    syncMusic();
  }

  // === STORY MODE COMIC DIALOGUE LIBRARY (100% Spanish · Martini Bar Puerto Banús!) ===
  const STORY_INTRO_LINE = {
    enrico: '«Si hay que defender la barra y la Grappa Poli… ¡voy primero, salute!»',
    nathan: '«Perfecto, me acabo de lavar las manos y ya empiezan a sudar. ¡Vamos!»',
    manu: '«Espera un segundo que no encuentro el móvil… bueno, da igual, ¡toma piña!»',
    sergio: '«Me abrocho el chaleco, hincho la cabeza… y que salga quien se atreva.»',
    mark: '«¿Un torneo en mitad del turno? ¡Sukka! Dame dos caladas de IQOS y entro.»',
    driss: '«Acababa de fregar el trencadís, pero si toca repartir tamaras… ¡listo!»',
    jose: '«Esto se arregla con buen tripeo y sacando al Caballo Blanco a pasear.»',
    andrea: '«Que nadie me toque el traje. Tengo aceite roto y un paquete con su nombre.»',
    nick: '«♪ Baby, dime la verdad… ♪ Hoy no se cae ni una copa, ¡lo resuelvo con estilo!»',
  };

  const STORY_RIVAL_TAUNT = {
    enrico: '«¡Oye, despacio! Aquí el único que pone elegancia y Grappa Poli soy yo.»',
    nathan: '«Ni te acerques al trencadís… mis manos ya están al 100% de presión.»',
    manu: '«¿No habrás visto mi móvil por tu barra? Más te vale… o te comes una piña.»',
    sergio: '«¿Seguro que quieres pasar? Te advierto que hoy vengo con la cabeza enorme.»',
    mark: '«¡Sukka! Déjame acabar el IQOS tranquilo o te mando directo al fregadero.»',
    driss: '«¡Cuidado donde pisas que está recién limpio! Ahora mismo te mando un vaso volador.»',
    jose: '«Qué cara de nervioso traes… relajate que te vas a llevar puro tripeo.»',
    andrea: '«Mira qué botella de aceite tengo aquí… y espera a ver el paquete que te traigo.»',
    nick: '«♪ Baby, dime la verdad… ♪ ¿Seguro que aguantas la bandeja entera?»',
  };

  const STORY_HERO_REPLY = {
    enrico: '«Una ronda de Grappa Poli fría y se te pasa el susto.»',
    nathan: '«Prepárate a resbalar por todo Puerto Banús.»',
    manu: '«Me da igual tu charla, ¡yo solo busco mi teléfono y la final!»',
    sergio: '«¡Habla menos y aguanta este cabezazo meteoro!»',
    mark: '«¡Sukka! Yo voy directo a por la jefa, apártate de la cocina.»',
    driss: '«¡Pues toma tamaras de primera y deja la barra brillante!»',
    jose: '«Menos cuento y más tripeo, que El Caballo Blanco está impaciente.»',
    andrea: '«¡Qué pena de traje! Ahora te toca abrir tu paquete.»',
    nick: '«♪ Baby, dime la verdad… ♪ Voy a armonizar esta terraza a golpe de bandeja.»',
  };

  const STORY_BOSS_DIALOGUE = [
    { side: 'narrator', speaker: 'NOCHE EN BANÚS', text: 'Los focos iluminan el muelle. El silencio cae sobre toda la terraza… y aparece la dueña de la elegancia.' },
    { side: 'right', speaker: 'VANESSA PAPARELLI', boss: true, text: '«Así que has derrotado a todo el equipo… Pero aquí nadie cierra la noche sin pasar por mi armonización.»' },
    { side: 'left', speaker: null, text: null }, // filled with hero's reply
    { side: 'right', speaker: 'VANESSA PAPARELLI', boss: true, text: '«Ponte recto, cariño… ¡porque te voy a armonizar al estilo Dolce & Gabbana!»' },
  ];

  const STORY_EPILOGUE_DIALOGUE = [
    { side: 'right', speaker: 'VANESSA PAPARELLI', boss: true, text: '«¡No puede ser! ¡Me has desarmonizado hasta el sello D&G… reconozco tu estilo!»' },
    { side: 'left', speaker: null, text: null }, // filled with hero victory quote
    { side: 'narrator', speaker: 'MARTINI BAR PUERTO BANÚS', text: 'Toda la terraza estalla en aplausos. La noche termina en brindis, música y respeto eterno para el nuevo campeón.' },
  ];

  let storyCtx = {
    lines: [],
    idx: 0,
    typed: 0,
    timer: null,
    doneCb: null,
    isBoss: false,
  };

  function stopStoryTimer() {
    if (storyCtx.timer) {
      clearInterval(storyCtx.timer);
      storyCtx.timer = null;
    }
  }

  function renderStoryLine() {
    stopStoryTimer();
    const line = storyCtx.lines[storyCtx.idx];
    if (!line) {
      finishStoryScene();
      return;
    }
    const leftWrap = document.getElementById('story-left-wrap');
    const rightWrap = document.getElementById('story-right-wrap');
    const speakerEl = document.getElementById('story-speaker');
    const textEl = document.getElementById('story-text');
    const stepEl = document.getElementById('story-step');

    leftWrap.classList.toggle('speaking', line.side === 'left');
    rightWrap.classList.toggle('speaking', line.side === 'right');

    speakerEl.className = 'story-speaker';
    if (line.side === 'right') speakerEl.classList.add(line.boss ? 'speaker-boss' : 'speaker-right');
    else if (line.side === 'narrator') speakerEl.classList.add('speaker-narrator');
    speakerEl.textContent = line.speaker;
    stepEl.textContent = `${storyCtx.idx + 1} / ${storyCtx.lines.length}`;

    const fullText = line.text || '';
    storyCtx.typed = 0;
    textEl.textContent = '';
    storyCtx.timer = setInterval(() => {
      storyCtx.typed += 2;
      if (storyCtx.typed >= fullText.length) {
        textEl.textContent = fullText;
        stopStoryTimer();
      } else {
        textEl.textContent = fullText.slice(0, storyCtx.typed);
      }
    }, 26);
  }

  function advanceStoryScene() {
    const line = storyCtx.lines[storyCtx.idx];
    if (!line) return;
    const textEl = document.getElementById('story-text');
    if (storyCtx.timer) {
      stopStoryTimer();
      textEl.textContent = line.text;
      return;
    }
    audio.sfxSelect();
    if (storyCtx.idx + 1 < storyCtx.lines.length) {
      storyCtx.idx++;
      renderStoryLine();
    } else {
      finishStoryScene();
    }
  }

  function finishStoryScene() {
    stopStoryTimer();
    const cb = storyCtx.doneCb;
    storyCtx.doneCb = null;
    if (typeof cb === 'function') cb();
  }

  function openStoryScene({ chapter, stageImg, leftFighter, rightFighter, lines, isBoss = false, onDone }) {
    audio.ensure();
    document.getElementById('story-bg').style.backgroundImage = `url("${assetUrl(stageImg)}")`;
    document.getElementById('story-chapter').textContent = chapter;
    document.getElementById('story-left-img').src = assetUrl(leftFighter.portrait);
    document.getElementById('story-left-name').textContent = leftFighter.name;
    document.getElementById('story-right-img').src = assetUrl(rightFighter.portrait);
    document.getElementById('story-right-name').textContent = rightFighter.name;
    screens.story.classList.toggle('is-boss-story', !!isBoss);

    storyCtx = {
      lines,
      idx: 0,
      typed: 0,
      timer: null,
      doneCb: onDone,
      isBoss: !!isBoss,
    };
    setScreen('story');
    renderStoryLine();
  }

  function showPreFightStory(onDone) {
    const p1 = FIGHTERS[state.p1Idx];
    const p2 = FIGHTERS[state.p2Idx];
    const bIdx = bossIdx();
    const vanessa = bIdx >= 0 ? FIGHTERS[bIdx] : p2;
    const total = state.storyLadder.length;
    const st = currentStage();

    if (state.storyIdx === 0 && !p2.isBoss) {
      // Prologue + Fight 1 opener!
      const introLines = [
        {
          side: 'narrator',
          speaker: 'PRÓLOGO · MARTINI BAR',
          text: 'Noche de locos en Puerto Banús. Vanessa Paparelli ha cerrado la terraza con una sola norma: nadie se va sin quedar armonizado.',
        },
        {
          side: 'right',
          speaker: vanessa.name,
          boss: true,
          text: '«El que quiera demostrar que manda en el Martini Bar… tendrá que vencer a todo el equipo y llegar hasta mí.»',
        },
        {
          side: 'left',
          speaker: p1.name,
          text: STORY_INTRO_LINE[p1.id] || `«No pienso rendirme. ¡Allá voy!»`,
        },
      ];
      openStoryScene({
        chapter: 'PRÓLOGO · LA NOCHE D&G',
        stageImg: st.img,
        leftFighter: p1,
        rightFighter: vanessa,
        lines: introLines,
        isBoss: true,
        onDone: () => {
          // Then show the actual Rival 1 banter right before VS!
          showRivalBanter(onDone);
        },
      });
      return;
    }

    showRivalBanter(onDone);
  }

  function showRivalBanter(onDone) {
    const p1 = FIGHTERS[state.p1Idx];
    const p2 = FIGHTERS[state.p2Idx];
    const total = state.storyLadder.length;
    const st = currentStage();

    if (p2.isBoss) {
      const heroBossLine = `«He ganado a todo el equipo para llegar aquí, Vanessa. ¡Esta noche mando yo en la terraza!»`;
      const lines = STORY_BOSS_DIALOGUE.map((l) =>
        l.side === 'left' ? { side: 'left', speaker: p1.name, text: heroBossLine } : { ...l }
      );
      openStoryScene({
        chapter: '👑 CAPÍTULO FINAL · D&G ARMONIZACIÓN',
        stageImg: st.img,
        leftFighter: p1,
        rightFighter: p2,
        lines,
        isBoss: true,
        onDone,
      });
      return;
    }

    const lines = [
      {
        side: 'right',
        speaker: p2.name,
        text: STORY_RIVAL_TAUNT[p2.id] || `«¡Prepárate! Te toca probar mi ${p2.sp1Name}.»`,
      },
      {
        side: 'left',
        speaker: p1.name,
        text: STORY_HERO_REPLY[p1.id] || (p1.quotes?.[0] || '«¡Menos hablar y a luchar!»'),
      },
    ];
    openStoryScene({
      chapter: `TORNEO ${state.storyIdx + 1} / ${total} · ${st.short}`,
      stageImg: st.img,
      leftFighter: p1,
      rightFighter: p2,
      lines,
      isBoss: false,
      onDone,
    });
  }

  function showStoryEpilogue(winner, bossDef, onDone) {
    const lines = STORY_EPILOGUE_DIALOGUE.map((l) =>
      l.side === 'left'
        ? { side: 'left', speaker: winner.def.name, text: winner.def.quotes[0] || '«¡Esta terraza ya es mía!»' }
        : { ...l }
    );
    openStoryScene({
      chapter: '🏆 EPÍLOGO · CAMPEÓN DEL MARTINI BAR',
      stageImg: STAGES[2].img,
      leftFighter: winner.def,
      rightFighter: bossDef,
      lines,
      isBoss: true,
      onDone,
    });
  }

  function startStoryRun() {
    state.storyLadder = buildStoryLadder(state.p1Idx);
    state.storyIdx = 0;
    state.storyStats = { wins: 0, totalHits: 0, totalDmg: 0, maxCombo: 0 };
    state.p2Idx = state.storyLadder[0];
    applyStoryStageAndDifficulty();
    showPreFightStory(showVsIntro);
  }

  // === ANIMATED STORY CUTSCENE ENGINE (CAP. 1: HERO WALKS UP TO MATT CORREA & TANGLED DJ CABLES) ===
  const cutCanvas = document.getElementById('cutscene-canvas');
  const cutCtx = cutCanvas ? cutCanvas.getContext('2d') : null;
  let cutState = null;

  let _titleCardTimer = null;
  function showCutTitleCard(kicker, main) {
    const tc = document.getElementById('cut-title-card');
    if (!tc) return;
    document.getElementById('cut-tc-kicker').textContent = kicker;
    document.getElementById('cut-tc-main').textContent = main;
    tc.classList.remove('is-hidden');
    if (_titleCardTimer) clearTimeout(_titleCardTimer);
    _titleCardTimer = setTimeout(() => {
      tc.classList.add('is-hidden');
      _titleCardTimer = null;
    }, 1750);
  }

  function hideCutTitleCard() {
    if (_titleCardTimer) { clearTimeout(_titleCardTimer); _titleCardTimer = null; }
    document.getElementById('cut-title-card')?.classList.add('is-hidden');
  }

  function stopCutscene() {
    if (cutState?.typeTimer) clearInterval(cutState.typeTimer);
    if (cutState?.cafeTimeout) clearTimeout(cutState.cafeTimeout);
    hideCutTitleCard();
    cutState = null;
  }

  function getActiveCutRival() {
    if (!cutState) return null;
    if (cutState.phase === 'jose_talk' || cutState.phase === 'jose_exit') return cutState.jose || null;
    if (cutState.phase === 'davide_talk' || cutState.phase === 'davide_apology' || cutState.phase === 'davide_enter' || cutState.phase === 'davide_exit') return cutState.davide;
    if (cutState.phase === 'blas_talk' || cutState.phase === 'blas_enter') return cutState.blas;
    return cutState.enemy || null;
  }

  // Exact face geometry (normalized 0..1) for subtle Live2D-style jaw-slice lip-sync & natural blinking
  // Zero modification to character art, colors, or proportions!
  const FACE_RIG = {
    enrico: { eyeY: 0.285, eyeL: 0.455, eyeR: 0.575, eyeW: 0.068, eyeH: 0.024, mouthX: 0.525, mouthY: 0.365, mouthW: 0.115, mouthH: 0.075, skin: '#eabca1' },
    matt:   { eyeY: 0.375, eyeL: 0.405, eyeR: 0.595, eyeW: 0.095, eyeH: 0.034, mouthX: 0.485, mouthY: 0.565, mouthW: 0.185, mouthH: 0.11, skin: '#d8a688' },
    davide: { eyeY: 0.42,  eyeL: 0.42,  eyeR: 0.615, eyeW: 0.095, eyeH: 0.03,  mouthX: 0.53,  mouthY: 0.585, mouthW: 0.19,  mouthH: 0.11, skin: '#d29e7e', glasses: true },
    blas:   { eyeY: 0.255, eyeL: 0.465, eyeR: 0.575, eyeW: 0.074, eyeH: 0.024, mouthX: 0.505, mouthY: 0.352, mouthW: 0.14,  mouthH: 0.09, skin: '#e2ad8c' },
  };

  function getAnimeShotForState() {
    if (!cutState) return 'wide';
    const p = cutState.phase;
    const i = cutState.idx;
    const lt = cutState.lineT || 0;
    if (p === 'jose_exit') return 'wide_exit_hero';
    if (p === 'matt_exit') return 'wide_exit';
    if (p === 'davide_enter') return 'detail_bell';
    if (p === 'davide_exit') return 'wide_exit';
    if (p === 'blas_enter') return 'wide_enter';
    if (p === 'ignition') return 'clash';

    if (p === 'jose_talk') {
      if (i === 0) return 'fachada_establish';
      if (i === 1) return 'wide_establish';
      if (i === 2) return 'ecu_right';
      if (i === 3) return 'ecu_left';
      if (i === 4) return 'ecu_right';
      if (i === 5) return 'two_shot_tension';
      return 'ecu_right';
    }

    if (p === 'talk') {
      // Cap. 1 — Matt Correa
      if (i === 0) return 'wide_establish';
      if (i === 1) return lt < 1.05 ? 'detail_booth' : 'ecu_right';
      if (i === 2) return 'ots_left';
      if (i === 3) return 'ecu_right';
      if (i === 4) return 'two_shot_tension';
      return 'ecu_left';
    }
    if (p === 'matt_apology') {
      if (i === 0) return 'two_shot_calm';
      if (i === 1) return 'ots_right';
      return 'ots_left';
    }
    if (p === 'davide_talk') {
      // Cap. 2 — Davide Apoza
      if (i === 0) return 'detail_bell';
      if (i === 1) return 'ots_right';
      if (i === 2) return 'ecu_left';
      if (i === 3) return lt < 1.45 ? 'detail_horse' : 'ots_right';
      if (i === 4) return 'ecu_right';
      return 'two_shot_tension';
    }
    if (p === 'davide_apology') {
      if (i === 0) return 'two_shot_calm';
      return 'ecu_left';
    }
    if (p === 'blas_talk') {
      // Cap. 3 — Blas (La Diapo!)
      if (i === 0) return 'wide_establish';
      if (i === 1) return 'ots_right';
      if (i === 2) return 'detail_diapo';
      if (i === 3) return 'ecu_left';
      if (i === 4) return lt < 0.9 ? 'ecu_right' : 'detail_diapo';
      return 'ecu_left';
    }
    if (p === 'cartones_event') {
      if (i === 0) return 'cartones_wide';
      if (i === 1) return 'cartones_hero';
      if (i === 2) return 'cartones_raul';
      if (i === 3) return 'cartones_pablo';
      if (i === 4) return 'cartones_roulette';
      if (i === 5) return cutState.cartonesLucky ? 'cartones_raul' : 'cartones_pablo';
      if (i === 6) return cutState.cartonesLucky ? 'cartones_exit_yes' : 'cartones_drop_no';
      return 'cartones_outro';
    }
    if (p === 'cafes_in_barra') return 'cafes_barra';
    if (p === 'cafes_in_pedido') {
      if (i === 2) return 'cafes_pedido_raul';
      return 'cafes_pedido';
    }
    if (p === 'cafes_in_steam') return 'cafes_steam';
    if (p === 'cafes_in_wait') return 'cafes_wait';
    if (p === 'cafes_out_intro') return 'cafes_cierre_intro';
    if (p === 'cafes_out_talk') return 'cafes_cierre_talk';
    if (p === 'cafes_out_smile') return 'cafes_cierre_smile';
    return 'wide_establish';
  }

  function showMangaClash() {
    const clash = document.getElementById('manga-clash');
    if (!clash || !cutState) return;
    const rv = getActiveCutRival() || cutState.enemy;
    document.getElementById('mc-hero-img').src = assetUrl(cutState.hero.portrait);
    document.getElementById('mc-rival-img').src = assetUrl((rv || cutState.hero).portrait);
    clash.classList.remove('hidden');
  }

  function hideMangaClash() {
    document.getElementById('manga-clash')?.classList.add('hidden');
  }

  function syncAnimeSubtitleUI() {
    if (!cutState) return;
    const wrap = document.getElementById('anime-sub-wrap');
    const line = cutState.lines[cutState.idx];
    if (!wrap || !line) {
      wrap?.classList.add('is-hidden');
      return;
    }
    wrap.classList.remove('is-hidden', 'is-right', 'is-narrator');
    if (line.side === 'right') wrap.classList.add('is-right');
    else if (line.side === 'narrator') wrap.classList.add('is-narrator');

    const spEl = document.getElementById('cut-speaker');
    spEl.textContent = line.speaker;
    spEl.className = 'story-speaker anime-sp-badge' + (line.side === 'right' ? ' speaker-right' : line.side === 'narrator' ? ' speaker-narrator' : '');
    document.getElementById('cut-step').textContent = `${cutState.idx + 1} / ${cutState.lines.length}`;

    const dotsEl = document.getElementById('mp-dots');
    if (dotsEl) {
      dotsEl.innerHTML = cutState.lines.map((_, i) => `<i class="${i <= cutState.idx ? 'on' : ''}"></i>`).join('');
    }
  }

  function renderCutLine() {
    if (!cutState) return;
    const line = cutState.lines[cutState.idx];
    if (!line) return finishCutscene();
    if (cutState.typeTimer) clearInterval(cutState.typeTimer);
    cutState.typed = 0;
    cutState.lineT = 0;
    cutState.isTalking = true;
    cutState.transAlpha = 0.62; // Smooth anime camera-cut crossfade!

    // Punch fx for heated lines
    if (line.fx === 'shake') {
      cutState.camShake = 0.42;
      cutState.speedFlash = 0.42;
    } else if (line.fx === 'flash') {
      cutState.camShake = 0.48;
      cutState.impactFlash = 0.34;
      cutState.speedFlash = 0.65;
    } else if (line.fx === 'slam') {
      cutState.camShake = 0.72;
      cutState.impactFlash = 0.45;
      cutState.speedFlash = 0.85;
      cutState.stampT = 0;
    }

    syncAnimeSubtitleUI();
    const wave = document.getElementById('anime-lip-wave');
    wave?.classList.toggle('is-talking', line.side !== 'narrator');
    const textEl = document.getElementById('cut-text');
    textEl.textContent = '';

    const spkUpper = (line.speaker || '').toUpperCase();
    const speakerId = spkUpper.includes('PABLO') ? 'pablo'
      : spkUpper.includes('RAÚL') ? 'raul'
      : spkUpper.includes('NÚÑEZ') ? 'sergio'
      : line.side === 'right' ? (getActiveCutRival()?.id || 'jose') : (cutState.hero?.id || 'enrico');
    let pipTick = 0;

    cutState.typeTimer = setInterval(() => {
      if (!cutState) return;
      cutState.typed += 1;
      const ch = line.text[cutState.typed - 1] || '';
      if (cutState.typed >= line.text.length) {
        textEl.textContent = line.text;
        cutState.isTalking = false;
        cutState.lipOpen = 0;
        document.getElementById('anime-lip-wave')?.classList.remove('is-talking');
        clearInterval(cutState.typeTimer);
        cutState.typeTimer = null;
      } else {
        textEl.textContent = line.text.slice(0, cutState.typed);
        // Syllable-driven lip-sync amplitude!
        if (line.side !== 'narrator') {
          const isVowel = /[aeiouáéíóúüAEIOUÁÉÍÓÚÜ]/.test(ch);
          const isPause = /[ ,.;:!?…«»—]/.test(ch);
          cutState.lipTarget = isPause ? 0.08 : isVowel ? 1.0 : 0.48;
          pipTick++;
          if (!isPause && pipTick % 4 === 0 && cutState.typed < line.text.length - 1) {
            audio.sfxVoice(speakerId);
          }
        } else {
          cutState.lipTarget = 0;
        }
      }
    }, 22);

    if (cutState.phase === 'blas_talk' && line.side === 'right') {
      if (line.fx === 'slam') audio.sfxStamp();
      else audio.sfxLaser();
    } else if (cutState.phase === 'davide_talk' && cutState.idx === 0) {
      audio.sfxDoorbell();
    } else if (line.fx === 'flash' || line.fx === 'shake') {
      audio.sfxBoom();
    }
  }

  function advanceCutscene() {
    if (!cutState) return;
    if (cutState.phase === 'ignition' || cutState.phase === 'jose_exit') return finishCutscene();
    hideCutTitleCard();

    if (cutState.phase === 'matt_exit' || cutState.phase === 'davide_enter') {
      cutState.phase = 'davide_talk';
      cutState.lines = cutState.davideLines;
      cutState.idx = 0;
      document.getElementById('cut-chapter').textContent = 'CAP. 3 · DAVIDE APOZA';
      showCutTitleCard('CAPÍTULO III', 'HUELGA EN ITALIA');
      renderCutLine();
      return;
    }
    if (cutState.phase === 'davide_exit' || cutState.phase === 'blas_enter') {
      cutState.phase = 'blas_talk';
      cutState.lines = cutState.blasLines;
      cutState.idx = 0;
      document.getElementById('cut-chapter').textContent = 'CAP. 4 · BLAS · LA DIAPO';
      showCutTitleCard('CAPÍTULO IV', 'LA DIAPO IMPERDONABLE');
      renderCutLine();
      return;
    }
    if (cutState.phase === 'cafes_in_barra') {
      if (cutState.cafeTimeout) { clearTimeout(cutState.cafeTimeout); cutState.cafeTimeout = null; }
      cutState.phase = 'cafes_in_pedido';
      cutState.idx = 0;
      cutState.transAlpha = 0.55;
      renderCutLine();
      return;
    }
    if (cutState.phase === 'cafes_in_pedido' && cutState.cafeTimeout) {
      clearTimeout(cutState.cafeTimeout);
      cutState.cafeTimeout = null;
      audio.sfxSigh();
      renderCutLine();
      return;
    }
    if (cutState.phase === 'cafes_in_steam') {
      return finishCutscene();
    }
    if (cutState.phase === 'cafes_in_wait') {
      return; // Waiting cleanly for paquete 02 ('cafes.servidos') or top-right skip button
    }
    if (cutState.phase === 'cafes_out_intro') {
      if (cutState.cafeTimeout) { clearTimeout(cutState.cafeTimeout); cutState.cafeTimeout = null; }
      cutState.phase = 'cafes_out_talk';
      cutState.idx = 0;
      renderCutLine();
      return;
    }
    if (cutState.phase === 'cafes_out_smile') {
      return finishCutscene();
    }

    const line = cutState.lines[cutState.idx];
    if (!line) return finishCutscene();
    if (cutState.typeTimer) {
      clearInterval(cutState.typeTimer);
      cutState.typeTimer = null;
      cutState.isTalking = false;
      cutState.lipOpen = 0;
      cutState.lipTarget = 0;
      document.getElementById('anime-lip-wave')?.classList.remove('is-talking');
      document.getElementById('cut-text').textContent = line.text;
      return;
    }
    if (cutState.idx + 1 < cutState.lines.length) {
      // Dramatic beat pauses requested by 01_Prompt_Cinematica.txt
      if (cutState.phase === 'cafes_in_pedido' && cutState.idx === 2) {
        cutState.idx++;
        document.getElementById('anime-sub-wrap')?.classList.add('is-hidden');
        if (cutState.cafeTimeout) clearTimeout(cutState.cafeTimeout);
        cutState.cafeTimeout = setTimeout(() => {
          if (!cutState || cutState.phase !== 'cafes_in_pedido') return;
          cutState.cafeTimeout = null;
          audio.sfxSigh();
          renderCutLine();
        }, 500);
        return;
      }
      cutState.idx++;
      renderCutLine();
    } else if (cutState.phase === 'cafes_in_pedido') {
      cutState.phase = 'cafes_in_steam';
      cutState.steamT = 0;
      document.getElementById('anime-sub-wrap')?.classList.add('is-hidden');
      audio.sfxSteam();
      if (cutState.cafeTimeout) clearTimeout(cutState.cafeTimeout);
      cutState.cafeTimeout = setTimeout(() => {
        if (!cutState || cutState.phase !== 'cafes_in_steam') return;
        cutState.cafeTimeout = null;
        finishCutscene();
      }, 650);
    } else if (cutState.phase === 'cafes_out_talk') {
      cutState.phase = 'cafes_out_smile';
      cutState.smileT = 0;
      document.getElementById('anime-sub-wrap')?.classList.add('is-hidden');
      if (cutState.cafeTimeout) clearTimeout(cutState.cafeTimeout);
      cutState.cafeTimeout = setTimeout(() => {
        if (!cutState || cutState.phase !== 'cafes_out_smile') return;
        cutState.cafeTimeout = null;
        finishCutscene();
      }, 1050);
    } else if (cutState.phase === 'matt_apology') {
      cutState.phase = 'matt_exit';
      cutState.exitT = 0;
      cutState.bellPlayed = false;
      document.getElementById('anime-sub-wrap')?.classList.add('is-hidden');
      audio.sfxSelect();
    } else if (cutState.phase === 'jose_talk') {
      cutState.phase = 'ignition';
      cutState.ignT = 0;
      document.getElementById('anime-sub-wrap')?.classList.add('is-hidden');
      showMangaClash();
      audio.sfxBoom();
    } else if (cutState.phase === 'davide_apology') {
      cutState.phase = 'davide_exit';
      cutState.exitT = 0;
      cutState.diapoPlayed = false;
      document.getElementById('anime-sub-wrap')?.classList.add('is-hidden');
      audio.sfxSelect();
    } else if (cutState.phase === 'cartones_event') {
      document.getElementById('anime-sub-wrap')?.classList.add('is-hidden');
      audio.sfxConfirm();
      finishCutscene();
    } else {
      cutState.phase = 'ignition';
      cutState.ignT = 0;
      document.getElementById('anime-sub-wrap')?.classList.add('is-hidden');
      showMangaClash();
      audio.sfxBoom();
    }
  }

  let _cafesIniciarSent = false;
  let _cafesCierreSent = false;

  function emitCafesIniciarOnce(hero) {
    if (_cafesIniciarSent) return false;
    _cafesIniciarSent = true;
    const ev = new CustomEvent('cafes.iniciar', {
      cancelable: true,
      detail: { heroId: hero?.id || FIGHTERS[state.p1Idx]?.id || 'enrico', source: '01_cinematica' },
    });
    const notCanceled = window.dispatchEvent(ev);
    return !notCanceled; // true if paquete 02 handled it via preventDefault()
  }

  function finishCutscene() {
    hideMangaClash();
    const cs = cutState;
    const cb = cs?.onDone;
    const mode = cs?.mode;
    const hero = cs?.hero;
    stopCutscene();
    if (mode === 'cafes_entrada') {
      const handledByPkg02 = emitCafesIniciarOnce(hero);
      if (handledByPkg02) return;
      if (typeof cb === 'function') cb();
      return;
    }
    if (typeof cb === 'function') cb();
  }

  function makeCutStateBase(mode, hero, onDone) {
    return {
      mode,
      hero,
      enemy: null,
      jose: null,
      davide: null,
      blas: null,
      lines: [],
      idx: 0,
      typed: 0,
      typeTimer: null,
      phase: 'talk',
      t: 0,
      lineT: 0,
      exitT: 0,
      enterT: 0,
      ignT: 0,
      lastShot: '',
      transAlpha: 0,
      camShake: 0,
      impactFlash: 0,
      speedFlash: 0,
      stampT: 1,
      isTalking: false,
      lipOpen: 0,
      lipTarget: 0,
      blinkPhase: 2.4,
      onDone,
      sparks: [],
      dust: [],
      motes: Array.from({ length: 28 }, () => ({
        x: Math.random() * 1280,
        y: Math.random() * 720,
        r: 1.8 + Math.random() * 3.8,
        vx: 10 + Math.random() * 24,
        vy: -10 - Math.random() * 22,
        a: 0.22 + Math.random() * 0.55,
      })),
    };
  }

  const JOSE_ALMACEN = {
    id: 'jose_almacen',
    name: 'JOSÉ ALMACÉN',
    role: 'JEFE DE ALMACÉN · MARTINI BAR',
    portrait: 'assets/p_jose_almacen.jpg',
    accent: '#38bdf8',
  };

  function startJoseAlmacenCutscene(hero, enemy, onDone) {
    audio.ensure();
    hideMangaClash();
    document.getElementById('cut-chapter').textContent = 'CAP. 1 · JOSÉ ALMACÉN';
    cutState = Object.assign(makeCutStateBase('jose_almacen', hero, onDone), {
      jose: enemy,
      enemy,
      lines: enemy.introLines(hero),
      phase: 'jose_talk',
    });
    setScreen('cutscene');
    renderCutLine();
    showCutTitleCard('CAPÍTULO I', 'LAS BOLSAS DE CLIENTES');
  }

  function startMattCutscene(hero, enemy, onDone) {
    audio.ensure();
    hideMangaClash();
    document.getElementById('cut-chapter').textContent = `CAP. 2 · ${enemy.name}`;
    cutState = Object.assign(makeCutStateBase('matt_intro', hero, onDone), {
      enemy,
      lines: enemy.introLines(hero),
      phase: 'talk',
    });
    setScreen('cutscene');
    renderCutLine();
    showCutTitleCard('CAPÍTULO II', 'LOS CABLES DEL DISYOKEI');
  }

  function startMattToDavideCutscene(hero, matt, davide, onDone) {
    audio.ensure();
    hideMangaClash();
    document.getElementById('cut-chapter').textContent = 'CAP. 2 · COCACOLINCHI';
    cutState = Object.assign(makeCutStateBase('matt_to_davide', hero, onDone), {
      enemy: matt,
      davide,
      lines: matt.winLines(hero),
      davideLines: davide.introLines(hero),
      phase: 'matt_apology',
    });
    setScreen('cutscene');
    renderCutLine();
  }

  function startDavideToBlasCutscene(hero, davide, blas, onDone) {
    audio.ensure();
    hideMangaClash();
    document.getElementById('cut-chapter').textContent = 'CAP. 3 · ¡CIAO, €999!';
    cutState = Object.assign(makeCutStateBase('davide_to_blas', hero, onDone), {
      davide,
      blas,
      lines: davide.winLines(hero).slice(0, 2),
      blasLines: blas.introLines(hero),
      phase: 'davide_apology',
    });
    setScreen('cutscene');
    renderCutLine();
  }

  // Non-fighting warehouse NPCs (appear in Capítulo 4 special event right after Blas!)
  const RAUL_NPC = { id: 'raul', name: 'RAÚL', portrait: 'assets/p_raul.jpg', head: 'assets/h_raul.png', accent: '#f59e0b' };
  const PABLO_NPC = { id: 'pablo', name: 'PABLO', portrait: 'assets/p_pablo.jpg', head: 'assets/h_pablo.png', accent: '#38bdf8' };

  function buildCartonesEventLines(hero, lucky) {
    const common = [
      {
        side: 'narrator',
        speaker: 'CAPÍTULO 4 · EL ALMACÉN',
        text: 'Tras sobrevivir a la diapo de Blas, llegas al almacén y te encuentras una montaña de cartones delante de Raúl y Pablo.',
      },
      {
        side: 'left',
        speaker: hero.name,
        text: '«¡Por fin fuera la inspección! Oye, Raúl, Pablo… ¿me hacéis el favorazo de tirarme estos cartones al contenedor?»',
      },
      {
        side: 'right',
        speaker: 'RAÚL',
        text: '«A ver, nosotros curramos aquí en el almacén y el favor te lo hacemos… pero solo a veces, ¿eh? Déjame consultarlo con Pablo.»',
      },
      {
        side: 'right',
        speaker: 'PABLO',
        text: '«Ufff… depende de cómo nos pille el turno, jefe. ¡Venga, vamos a echarlo a suertes ahora mismo!»',
      },
      {
        side: 'narrator',
        speaker: '¡LA RULETA DE LOS CARTONES!',
        fx: 'flash',
        text: 'Los cartones tiemblan… ¿os hacen el favor hoy o toca esperar?',
      },
    ];
    if (lucky) {
      return common.concat([
        {
          side: 'right',
          speaker: 'RAÚL',
          fx: 'shake',
          text: '«¡Hoy estás de suerte, tío! Venga, Pablo, agarra esas cajas que nos las llevamos ahora mismo.»',
        },
        {
          side: 'right',
          speaker: 'PABLO',
          text: '«¡Marchando esos cartones! Eso sí, la próxima vez no te aseguro nada, ¿eh?»',
        },
        {
          side: 'narrator',
          speaker: '¡FAVOR CONSEGUIDO!',
          text: 'Raúl y Pablo se llevan la montaña de cartones. ¡Almacén despejado y buen rollo en Martini Bar!',
        },
      ]);
    }
    return common.concat([
      {
        side: 'right',
        speaker: 'PABLO',
        fx: 'shake',
        text: '«Uf, hoy imposible, jefe. Acabamos de recoger los pedidos y tenemos el turno hasta arriba…»',
      },
      {
        side: 'right',
        speaker: 'RAÚL',
        fx: 'slam',
        text: '«¡Lo siento, tío! Ya te dije que los cartones los tiramos solo a veces. ¡Toma, una caja más y mañana si eso!»',
      },
      {
        side: 'narrator',
        speaker: 'HOY NO TOCA',
        text: 'Raúl y Pablo te dejan los cartones «para mañana». ¡Menos mal que son buena gente!',
      },
    ]);
  }

  function startRaulPabloEventCutscene(hero, onDone, forceLuck = null) {
    audio.ensure();
    hideMangaClash();
    const lucky = forceLuck === true ? true : forceLuck === false ? false : Math.random() < 0.55;
    document.getElementById('cut-chapter').textContent = 'EVENTO · RAÚL Y PABLO';
    cutState = Object.assign(makeCutStateBase('cartones_event', hero, onDone), {
      raul: RAUL_NPC,
      pablo: PABLO_NPC,
      enemy: RAUL_NPC,
      cartonesLucky: lucky,
      cartonesExitT: 0,
      cartonesDropT: 0,
      lines: buildCartonesEventLines(hero, lucky),
      phase: 'cartones_event',
    });
    setScreen('cutscene');
    renderCutLine();
    showCutTitleCard('CAPÍTULO IV · EVENTO', 'LOS CARTONES DEL ALMACÉN');
  }

  // =========================================================================
  // 01 · CINEMÁTICA: «Dos cafés, por favor» (DG Martini Puerto Banús)
  // Exact script, timing, layers & eventos from 01_Cinematica_WebP.zip!
  // =========================================================================
  const CAFES_ENTRADA_LINES = [
    { side: 'right', speaker: 'PABLO', text: '«Perdonad lo de antes… Ya sabes cómo se pone José.»' },
    { side: 'right', speaker: 'RAÚL',  text: '«Queremos dos cafés, por favor.»' },
    { side: 'right', speaker: 'RAÚL',  text: '«Por cierto… El otro día le gané al Núñez al pádel.»' },
    { side: 'left',  speaker: 'SERGIO NÚÑEZ', text: '«Pffff… Qué pereza…»' },
  ];

  const CAFES_CIERRE_LINES = [
    { side: 'right', speaker: 'RAÚL',  text: '«Hostia, qué nivel.»' },
    { side: 'right', speaker: 'PABLO', text: '«Así da gusto venir.»' },
    { side: 'left',  speaker: 'NÚÑEZ (desde el fondo)', fx: 'shake', text: '«¡Pero si al pádel no me has ganado en tu vida!»' },
  ];

  let _cafesAfterCierreCb = null;

  function startCafesEntradaCutscene(hero, onDone) {
    audio.ensure();
    hideMangaClash();
    _cafesIniciarSent = false;
    _cafesCierreSent = false;
    _cafesAfterCierreCb = typeof onDone === 'function' ? onDone : null;
    document.getElementById('cut-chapter').textContent = '01 · DOS CAFÉS, POR FAVOR';
    document.getElementById('anime-sub-wrap')?.classList.add('is-hidden');
    cutState = Object.assign(makeCutStateBase('cafes_entrada', hero, onDone), {
      raul: RAUL_NPC,
      pablo: PABLO_NPC,
      enemy: RAUL_NPC,
      lines: CAFES_ENTRADA_LINES,
      phase: 'cafes_in_barra',
      cafeTimeout: null,
      steamT: 0,
    });
    setScreen('cutscene');
    // 1.0s ambient establishing shot: glass clink + approaching steps, NO combat controls
    audio.sfxGlassClink();
    audio.sfxFootsteps();
    cutState.cafeTimeout = setTimeout(() => {
      if (!cutState || cutState.phase !== 'cafes_in_barra') return;
      cutState.cafeTimeout = null;
      cutState.phase = 'cafes_in_pedido';
      cutState.idx = 0;
      cutState.transAlpha = 0.55;
      renderCutLine();
    }, 1050);
  }

  function startCafesCierreCutscene(hero, onDone) {
    audio.ensure();
    hideMangaClash();
    document.getElementById('cut-chapter').textContent = '02 · EL PRIMER SORBO';
    document.getElementById('anime-sub-wrap')?.classList.add('is-hidden');
    cutState = Object.assign(makeCutStateBase('cafes_cierre', hero, onDone), {
      raul: RAUL_NPC,
      pablo: PABLO_NPC,
      enemy: RAUL_NPC,
      lines: CAFES_CIERRE_LINES,
      phase: 'cafes_out_intro',
      cafeTimeout: null,
      smileT: 0,
    });
    setScreen('cutscene');
    // Show black DG cups & cocoa clearly for ~1.1s before opening dialogue!
    cutState.cafeTimeout = setTimeout(() => {
      if (!cutState || cutState.phase !== 'cafes_out_intro') return;
      cutState.cafeTimeout = null;
      cutState.phase = 'cafes_out_talk';
      cutState.idx = 0;
      renderCutLine();
    }, 1150);
  }

  // Listen once for 'cafes.servidos' dispatched by Paquete 02 minijuego!
  function onCafesServidosGlobal(e) {
    if (_cafesCierreSent) return;
    _cafesCierreSent = true;
    const hero = FIGHTERS[state.p1Idx] || FIGHTERS[0];
    const nextCb = (e && e.detail && typeof e.detail.onDone === 'function')
      ? e.detail.onDone
      : (_cafesAfterCierreCb || (() => setScreen('title')));
    _cafesAfterCierreCb = null;
    startCafesCierreCutscene(hero, nextCb);
  }
  window.addEventListener('cafes.servidos', onCafesServidosGlobal);

  // Draw exact 1672x941 virtual stage with responsive desktop full-bleed & mobile uncropped safe-frame!
  function drawMontaje1672(ctx, cW, cH, isPort, zoom, focusX, focusY, drawLayersFn) {
    ctx.save();
    ctx.fillStyle = '#160e10';
    ctx.fillRect(0, 0, cW, cH);

    // Base fit rectangle for 1672x941 inside canvas
    let bw = cW;
    let bh = (cW * 941) / 1672;
    let bx = 0;
    let by = (cH - bh) * 0.5;
    if (isPort) {
      // Mobile portrait: keep FULL 1672x941 frame uncropped in upper-middle safe area above subtitle bar!
      bw = cW;
      bh = (cW * 941) / 1672;
      by = Math.max(88, Math.round(cH * 0.16));
    } else if (bh < cH) {
      bh = cH;
      bw = (cH * 1672) / 941;
      bx = (cW - bw) * 0.5;
      by = 0;
    }

    ctx.beginPath();
    ctx.rect(bx, by, bw, bh);
    ctx.clip();

    const safeZoom = Math.max(1.0, zoom);
    const s = (bw / 1672) * safeZoom;
    const fx = focusX * 1672;
    const fy = focusY * 941;
    const minTx = bx + bw - 1672 * s;
    const maxTx = bx;
    const minTy = by + bh - 941 * s;
    const maxTy = by;
    const tx = Math.max(minTx, Math.min(maxTx, bx + bw * 0.5 - fx * s));
    const ty = Math.max(minTy, Math.min(maxTy, by + bh * 0.5 - fy * s));
    ctx.translate(tx, ty);
    ctx.scale(s, s);
    drawLayersFn(ctx);
    ctx.restore();

    // Subtle golden border framing the cinema viewport on portrait mobile
    if (isPort) {
      ctx.save();
      ctx.strokeStyle = 'rgba(225, 183, 138, 0.45)';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, bw, bh);
      ctx.restore();
    }
  }

  // Crisp cel-shaded cardboard box stack for Raúl & Pablo warehouse event
  function drawCardboardStack(ctx, x, floorY, count, wobble, extraDropFrac) {
    ctx.save();
    ctx.translate(x, floorY);
    // Soft grounded shadow
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 74, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    const boxes = [
      { w: 122, h: 66, ox: -4, label: 'MARTINI BAR', tape: true },
      { w: 106, h: 60, ox: 7,  label: 'FRÁGIL ↑↑',   tape: true },
      { w: 94,  h: 54, ox: -6, label: 'CARTONES',    tape: true },
      { w: 84,  h: 50, ox: 4,  label: 'EXTRA +1',    tape: true },
    ];
    let curY = 0;
    const baseCount = Math.min(count, 3);
    for (let i = 0; i < baseCount; i++) {
      const b = boxes[i];
      const wb = wobble * Math.sin(performance.now() * 0.012 + i * 1.4) * (i + 1) * 0.015;
      ctx.save();
      ctx.translate(b.ox, curY);
      ctx.rotate(wb);
      // Main kraft cardboard face
      const gr = ctx.createLinearGradient(-b.w / 2, -b.h, b.w / 2, 0);
      gr.addColorStop(0, '#c6935a');
      gr.addColorStop(0.55, '#b07b42');
      gr.addColorStop(1, '#8c5d2c');
      ctx.fillStyle = gr;
      ctx.strokeStyle = '#140f1e';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-b.w / 2, -b.h, b.w, b.h, 4);
      ctx.fill();
      ctx.stroke();
      // Top flap seam & packing tape
      ctx.fillStyle = '#e5cfa8';
      ctx.fillRect(-13, -b.h, 26, 20);
      ctx.strokeStyle = 'rgba(20,15,30,0.55)';
      ctx.lineWidth = 2;
      ctx.strokeRect(-13, -b.h, 26, 20);
      // Label sticker
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(-b.w * 0.34, -b.h * 0.52, b.w * 0.68, 22);
      ctx.fillStyle = i === 1 ? '#dc2626' : '#1e293b';
      ctx.font = '900 12px "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.label, 0, -b.h * 0.52 + 11);
      ctx.restore();
      curY -= b.h - 2;
    }

    // Extra box slamming down in the "HOY NO TOCA" branch!
    if (count >= 4 && extraDropFrac > 0) {
      const b = boxes[3];
      const e = Math.min(1, extraDropFrac);
      const ease = e < 0.7 ? (e / 0.7) * (e / 0.7) : 1 - Math.sin(((e - 0.7) / 0.3) * Math.PI) * 0.08;
      const dropY = curY - (1 - ease) * 320;
      ctx.save();
      ctx.translate(b.ox, dropY);
      ctx.rotate((1 - e) * 0.25);
      ctx.fillStyle = '#b98349';
      ctx.strokeStyle = '#140f1e';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-b.w / 2, -b.h, b.w, b.h, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-b.w * 0.38, -b.h * 0.55, b.w * 0.76, 22);
      ctx.fillStyle = '#991b1b';
      ctx.font = '900 12px "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('¡OTRA MÁS!', 0, -b.h * 0.55 + 11);
      ctx.restore();
    }
    ctx.restore();
  }

  // Spinning anime roulette wheel: ¿Os tiran los cartones?
  function drawCardboardRoulette(ctx, cx, cy, t, lucky, lineT) {
    const r = 132;
    const settled = lineT >= 1.4;
    const finalAng = lucky ? Math.PI * 0.25 : Math.PI * 1.25;
    const spin = settled
      ? finalAng
      : finalAng + Math.pow(1 - lineT / 1.4, 2) * Math.PI * 14;

    ctx.save();
    ctx.translate(cx, cy);
    // Glow ring
    const glow = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 1.38);
    glow.addColorStop(0, settled ? (lucky ? 'rgba(34,197,94,0.45)' : 'rgba(239,68,68,0.45)') : 'rgba(250,204,21,0.38)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 0, r * 1.38, 0, Math.PI * 2); ctx.fill();

    // Rotating wheel slices
    ctx.save();
    ctx.rotate(spin);
    const slices = [
      { label: '¡SÍ!', col: '#16a34a', txt: '#fef9c3' },
      { label: 'NO…',  col: '#dc2626', txt: '#ffffff' },
      { label: '¡SÍ!', col: '#eab308', txt: '#0f172a' },
      { label: 'NO…',  col: '#ea580c', txt: '#ffffff' },
    ];
    slices.forEach((s, idx) => {
      const a0 = idx * (Math.PI * 0.5);
      const a1 = a0 + Math.PI * 0.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, a0, a1);
      ctx.closePath();
      ctx.fillStyle = s.col;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#09060f';
      ctx.stroke();

      ctx.save();
      ctx.rotate(a0 + Math.PI * 0.25);
      ctx.fillStyle = s.txt;
      ctx.font = 'italic 900 32px Impact, "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.label, r * 0.58, 0);
      ctx.restore();
    });
    ctx.restore();

    // Outer metallic rim & center hub
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#111827';
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Top pointer triangle
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#09060f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -r + 18);
    ctx.lineTo(-18, -r - 22);
    ctx.lineTo(18, -r - 22);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Verdict banner after spin stops
    if (settled) {
      const msg = lucky ? '¡SÍ LOS TIRAN!' : '¡HOY NO TOCA!';
      const bgCol = lucky ? '#15803d' : '#b91c1c';
      ctx.fillStyle = bgCol;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(-165, r + 24, 330, 56, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = 'italic 900 30px Impact, "Arial Black", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(msg, 0, r + 52);
    }
    ctx.restore();
  }

  // Draw crisp DJ booth flush on floor with sparking tangled cables
  function drawAnimeBooth(ctx, x, floorY, w, t, angry) {
    const bImg = window.PixelSprites?.djBoothImg;
    const h = bImg && bImg.naturalWidth > 0 ? w * (bImg.naturalHeight / bImg.naturalWidth) : w * 0.74;
    ctx.save();
    ctx.translate(x, floorY);
    const sh = ctx.createLinearGradient(0, -2, 0, 14);
    sh.addColorStop(0, 'rgba(0,0,0,0.6)');
    sh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sh;
    ctx.fillRect(-w * 0.51, -2, w * 1.02, 16);
    const pulse = 0.25 + Math.abs(Math.sin(t * (angry ? 7 : 3))) * 0.22;
    const halo = ctx.createRadialGradient(0, -h * 0.48, 8, 0, -h * 0.48, w * 0.34);
    halo.addColorStop(0, `rgba(254, 240, 138, ${pulse})`);
    halo.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(0, -h * 0.48, w * 0.34, 0, Math.PI * 2); ctx.fill();
    if (bImg && bImg.complete && bImg.naturalWidth > 0) {
      ctx.drawImage(bImg, -w * 0.5, -h, w, h);
    }
    // Electric sparks jumping off the top-left tangled cables!
    if (Math.sin(t * 24) > 0.05) {
      const sx = -w * 0.36 + Math.sin(t * 13) * (w * 0.06);
      const sy = -h * 0.72 + Math.cos(t * 15) * (h * 0.08);
      ctx.strokeStyle = Math.sin(t * 40) > 0 ? '#fef08a' : '#38bdf8';
      ctx.lineWidth = Math.max(2.5, w * 0.012);
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + t * 8;
        ctx.beginPath();
        ctx.moveTo(sx + Math.cos(a) * 4, sy + Math.sin(a) * 4);
        ctx.lineTo(sx + Math.cos(a) * (w * 0.085), sy + Math.sin(a) * (w * 0.085));
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Pure untouched HD anime portrait framed in a dramatic full-width broadcast cut-in band!
  // Zero painted mouths or eye-bars — keeps 100% authentic original art, colors, and proportions.
  function drawAnimatedAnimePortrait(ctx, fighterDef, cx, cy, drawSize, t, lipOpen, blinkAmt, isTalking, accentColor, isLeft) {
    const pImg = images['p_' + fighterDef.id];
    if (!pImg || !pImg.complete || pImg.naturalWidth <= 0) return;
    const cW = ctx.canvas.width;
    const cH = ctx.canvas.height;
    const isPort = cH > cW;

    const breathScale = 1 + Math.sin(t * 2.4) * 0.012 + (isTalking ? lipOpen * 0.012 : 0);
    const talkBob = isTalking ? Math.sin(t * 15) * 4.5 : Math.sin(t * 1.8) * 2;
    const talkTilt = isTalking ? Math.sin(t * 5.2) * 0.014 * (isLeft ? 1 : -1) : Math.sin(t * 1.2) * 0.005;

    // 1. Sleek full-width cinema cut-in band (eliminates raw floating square edges & harmonizes lighting!)
    const bandH = isPort ? Math.min(cH * 0.50, drawSize * 0.96) : Math.min(cH * 0.72, drawSize * 0.96);
    const bandTop = cy - bandH * 0.5;
    const slant = isLeft ? -18 : 18;

    ctx.save();
    // Soft outer dark cinema shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
    ctx.beginPath();
    ctx.moveTo(0, bandTop - 10 + slant);
    ctx.lineTo(cW, bandTop - 10 - slant);
    ctx.lineTo(cW, bandTop + bandH + 10 - slant);
    ctx.lineTo(0, bandTop + bandH + 10 + slant);
    ctx.closePath();
    ctx.fill();

    // Clip interior of diagonal cinema band
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, bandTop + slant);
    ctx.lineTo(cW, bandTop - slant);
    ctx.lineTo(cW, bandTop + bandH - slant);
    ctx.lineTo(0, bandTop + bandH + slant);
    ctx.closePath();
    ctx.clip();

    // Atmospheric color-matched blurred portrait backdrop filling the whole band cleanly!
    const bgS = Math.max(cW, bandH) * 1.25;
    ctx.save();
    ctx.filter = 'blur(18px) brightness(0.42) saturate(1.25)';
    ctx.drawImage(pImg, cW * 0.5 - bgS * 0.5, cy - bgS * 0.5, bgS, bgS);
    ctx.filter = 'none';
    ctx.restore();

    // Dynamic accent rim tint gradient
    const bgGrad = ctx.createLinearGradient(0, 0, cW, 0);
    bgGrad.addColorStop(0, isLeft ? accentColor + '55' : 'rgba(6,4,14,0.65)');
    bgGrad.addColorStop(0.5, 'rgba(6,4,14,0.18)');
    bgGrad.addColorStop(1, isLeft ? 'rgba(6,4,14,0.65)' : accentColor + '55');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, bandTop - 30, cW, bandH + 60);

    // Subtle animated anime diagonal sheen rays
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 14; i++) {
      const rx = ((i * 110 + t * (isLeft ? 95 : -95)) % (cW + 220)) - 110;
      ctx.beginPath();
      ctx.moveTo(rx, bandTop - 30);
      ctx.lineTo(rx + (isLeft ? 90 : -90), bandTop + bandH + 30);
      ctx.stroke();
    }

    // Crisp untouched HD artwork centered nicely inside band (softly feathered side edges via gradient!)
    const artSize = Math.min(bandH * 1.06, isPort ? cW * 0.94 : cW * 0.58);
    ctx.save();
    ctx.translate(cx, cy + talkBob);
    ctx.rotate(talkTilt);
    ctx.scale(breathScale, breathScale);
    ctx.drawImage(pImg, -artSize * 0.5, -artSize * 0.5, artSize, artSize);
    ctx.restore();

    // Soft side fade so portrait melts seamlessly into the cinematic band (no hard square box!)
    if (!isPort) {
      const fadeL = ctx.createLinearGradient(cx - artSize * 0.52, 0, cx - artSize * 0.28, 0);
      fadeL.addColorStop(0, 'rgba(6,4,14,0.72)');
      fadeL.addColorStop(1, 'rgba(6,4,14,0)');
      ctx.fillStyle = fadeL;
      ctx.fillRect(0, bandTop - 30, cx - artSize * 0.28, bandH + 60);
      const fadeR = ctx.createLinearGradient(cx + artSize * 0.28, 0, cx + artSize * 0.52, 0);
      fadeR.addColorStop(0, 'rgba(6,4,14,0)');
      fadeR.addColorStop(1, 'rgba(6,4,14,0.72)');
      ctx.fillStyle = fadeR;
      ctx.fillRect(cx + artSize * 0.28, bandTop - 30, cW - (cx + artSize * 0.28), bandH + 60);
    }

    // Subtle traveling light glint highlight when actively speaking
    if (isTalking) {
      const gx = ((t * 420) % (cW + 260)) - 130;
      const glint = ctx.createLinearGradient(gx - 50, 0, gx + 50, 0);
      glint.addColorStop(0, 'rgba(255,255,255,0)');
      glint.addColorStop(0.5, 'rgba(255,255,255,0.16)');
      glint.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glint;
      ctx.fillRect(gx - 50, bandTop - 30, 100, bandH + 60);
    }

    ctx.restore(); // end band clip

    // Crisp glowing top & bottom cinema edge lines
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(0, bandTop + slant); ctx.lineTo(cW, bandTop - slant); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, bandTop + bandH + slant); ctx.lineTo(cW, bandTop + bandH - slant); ctx.stroke();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, bandTop + slant); ctx.lineTo(cW, bandTop - slant); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, bandTop + bandH + slant); ctx.lineTo(cW, bandTop + bandH - slant); ctx.stroke();

    ctx.restore();
  }

  function drawAnimeDiapoPanel(ctx, cx, cy, w, h, t, stamped, stampT, showAnswer) {
    ctx.save();
    ctx.translate(cx, cy + Math.sin(t * 2.5) * 6);
    ctx.rotate(-0.025 + Math.sin(t * 1.4) * 0.008);

    // Outer projector glow
    const glow = ctx.createRadialGradient(0, 0, 20, 0, 0, w * 0.78);
    glow.addColorStop(0, stamped ? 'rgba(239, 68, 68, 0.42)' : 'rgba(56, 189, 248, 0.42)');
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.ellipse(0, 0, w * 0.8, h * 0.85, 0, 0, Math.PI * 2); ctx.fill();

    // Crisp slide card
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = stamped ? '#b91c1c' : '#0369a1';
    ctx.lineWidth = Math.max(5, w * 0.016);
    ctx.beginPath(); ctx.roundRect(-w * 0.5, -h * 0.5, w, h, 14); ctx.fill(); ctx.stroke();

    // Header
    ctx.fillStyle = stamped ? '#991b1b' : '#075985';
    ctx.fillRect(-w * 0.49, -h * 0.49, w * 0.98, h * 0.22);
    ctx.fillStyle = '#fde047';
    ctx.font = `italic 900 ${Math.round(w * 0.068)}px Impact, "Arial Black", sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('DIAPO #47 · ALÉRGENOS UE', 0, -h * 0.38);

    ctx.fillStyle = '#0f172a';
    ctx.font = `900 ${Math.round(w * 0.06)}px "Segoe UI", sans-serif`;
    ctx.fillText('REGLAMENTO UE 1169/2011', 0, -h * 0.14);
    ctx.fillStyle = showAnswer ? '#b91c1c' : '#0369a1';
    ctx.font = `900 ${Math.round(w * 0.064)}px "Segoe UI", sans-serif`;
    ctx.fillText(showAnswer ? 'SO₂: 10 mg/kg · ≤ 4 °C' : '¿Límite de sulfitos (mg/kg)?', 0, h * 0.06);
    ctx.fillStyle = '#334155';
    ctx.font = `800 ${Math.round(w * 0.05)}px "Segoe UI", sans-serif`;
    ctx.fillText(showAnswer ? '¡CADENA DE FRÍO OBLIGATORIA!' : '¿Tª exacta contra la histamina?', 0, h * 0.24);

    // Animated red laser dot tracing across slide text!
    const lx = Math.sin(t * 4.4) * (w * 0.32);
    const ly = h * 0.06 + Math.cos(t * 5.6) * (h * 0.14);
    ctx.fillStyle = 'rgba(239, 68, 68, 0.34)';
    ctx.beginPath(); ctx.arc(lx, ly, w * 0.036, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.arc(lx, ly, w * 0.015, 0, Math.PI * 2); ctx.fill();

    // Bouncing red rubber stamp "¡IMPERDONABLE!" positioned cleanly at bottom-right so facts stay legible!
    if (stamped) {
      const s = stampT < 1 ? 2.0 - 1.0 * Math.pow(stampT, 0.5) : 1;
      ctx.save();
      ctx.translate(w * 0.16, h * 0.41);
      ctx.rotate(-0.11);
      ctx.scale(s, s);
      ctx.fillStyle = 'rgba(220, 38, 38, 0.96)';
      ctx.strokeStyle = '#09060f';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(-w * 0.34, -h * 0.11, w * 0.68, h * 0.22, 9); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = `italic 900 ${Math.round(w * 0.08)}px Impact, "Arial Black", sans-serif`;
      ctx.fillText('¡IMPERDONABLE!', 0, 1, w * 0.58);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawAnimeAlmacenBackdrop(ctx, cW, cH, isPort, t, dimAmt = 0, sparksOn = false) {
    // Pulled-back camera showing full open porcelain floor so characters stand grounded (zero floating!)
    const pIm = isPort ? images['stage_almacen_port'] : null;
    const hIm = images['stage_almacen'];
    const im = (pIm && pIm.complete && pIm.naturalWidth > 0) ? pIm : (hIm && hIm.complete && hIm.naturalWidth > 0) ? hIm : null;
    if (im && isPort) {
      const asp = im.naturalWidth / im.naturalHeight;
      let dw = cW;
      let dh = dw / asp;
      if (dh < cH) { dh = cH; dw = dh * asp; }
      const dx = (cW - dw) * 0.5;
      // Bottom-aligned so iOS Safari NEVER crops off the bottom open floor tiles!
      const dy = cH - dh;
      ctx.drawImage(im, dx, dy, dw, dh);
      if (dimAmt > 0) {
        ctx.fillStyle = `rgba(6, 4, 14, ${dimAmt})`;
        ctx.fillRect(0, 0, cW, cH);
      }
    } else {
      drawAnimeBackdrop(ctx, 'stage_almacen', cW, cH, isPort, 1.0, 0, 0, dimAmt);
    }
    if (sparksOn && Math.sin(t * 28) > -0.15) {
      const sx = cW * (isPort ? 0.74 : 0.455);
      const sy = cH * (isPort ? 0.46 : 0.48) + Math.sin(t * 17) * 10;
      ctx.save();
      ctx.strokeStyle = Math.sin(t * 45) > 0 ? '#fef08a' : '#38bdf8';
      ctx.lineWidth = isPort ? 5 : 4.5;
      ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + t * 10;
        ctx.beginPath();
        ctx.moveTo(sx + Math.cos(a) * 6, sy + Math.sin(a) * 6);
        ctx.lineTo(sx + Math.cos(a) * (isPort ? 62 : 70), sy + Math.sin(a) * (isPort ? 62 : 70));
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawAnimeBackdrop(ctx, stageKey, cW, cH, isPort, zoom, panX, panY, dimAmt = 0) {
    const pIm = isPort ? images[stageKey + '_port'] : null;
    const hIm = images[stageKey];
    const im = (pIm && pIm.complete && pIm.naturalWidth > 0) ? pIm : (hIm && hIm.complete && hIm.naturalWidth > 0) ? hIm : null;
    if (!im) {
      const fb = ctx.createLinearGradient(0, 0, 0, cH);
      fb.addColorStop(0, stageKey === 'stage_muro' ? '#1e4f8a' : stageKey === 'stage_mar' ? '#4a3560' : '#090d22');
      fb.addColorStop(1, '#120a1c');
      ctx.fillStyle = fb;
      ctx.fillRect(0, 0, cW, cH);
      return;
    }
    const asp = im.naturalWidth / im.naturalHeight;
    let dw = cW * zoom;
    let dh = dw / asp;
    if (dh < cH * zoom) {
      dh = cH * zoom;
      dw = dh * asp;
    }
    const dx = (cW - dw) * 0.5 + panX;
    const dy = (cH - dh) * 0.5 + panY;
    ctx.drawImage(im, dx, dy, dw, dh);
    if (dimAmt > 0) {
      ctx.fillStyle = `rgba(6, 4, 14, ${dimAmt})`;
      ctx.fillRect(0, 0, cW, cH);
    }
  }

  function drawAnimeAngerVein(ctx, x, y, s, t) {
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 14) * 4);
    ctx.scale(s * (1 + Math.sin(t * 16) * 0.14), s * (1 + Math.sin(t * 16) * 0.14));
    ctx.lineCap = 'round';
    [0, Math.PI / 2, Math.PI, Math.PI * 1.5].forEach((rot) => {
      ctx.save(); ctx.rotate(rot + 0.35);
      ctx.strokeStyle = '#09060f'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(13, 13, 10, Math.PI * 0.9, Math.PI * 1.65); ctx.stroke();
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(13, 13, 10, Math.PI * 0.9, Math.PI * 1.65); ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  }

  function drawAnimeSpeedLines(ctx, cW, cH, t, alpha, color = '#fff7d6') {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.translate(cW * 0.5, cH * 0.44);
    ctx.globalAlpha = Math.min(0.85, alpha);
    ctx.strokeStyle = color;
    for (let i = 0; i < 28; i++) {
      const ang = (i / 28) * Math.PI * 2 + t * 8;
      const r0 = Math.min(cW, cH) * 0.25 + (i % 3) * 20;
      const r1 = Math.max(cW, cH) * 0.9;
      ctx.lineWidth = i % 2 === 0 ? 4.5 : 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
      ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSpriteFull(ctx, fighterId, x, floorY, h, flip, bob, tilt, breath) {
    const im = window.PixelSprites?.getSpriteImg?.(fighterId);
    const w = im && im.naturalWidth > 0 ? h * (im.naturalWidth / im.naturalHeight) : h * 0.56;
    ctx.save();
    // Tight grounded contact shadow hugging the soles directly on floorY (zero floating!)
    const sh = ctx.createRadialGradient(x, floorY - 2, 4, x, floorY - 2, w * 0.48);
    sh.addColorStop(0, 'rgba(0,0,0,0.68)');
    sh.addColorStop(0.6, 'rgba(0,0,0,0.34)');
    sh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sh;
    ctx.beginPath(); ctx.ellipse(x, floorY - 2, w * 0.48, 12, 0, 0, Math.PI * 2); ctx.fill();
    // Subtle anchor so feet ALWAYS stay planted flush on floorY (breath only expands upward!)
    ctx.translate(x, floorY + bob);
    ctx.rotate(tilt);
    ctx.scale(flip ? -1 : 1, breath);
    if (im && im.complete && im.naturalWidth > 0) {
      ctx.drawImage(im, -w * 0.5, -h + 4, w, h);
    }
    ctx.restore();
  }

  function drawFullScreenCinemaCloseup(ctx, fighterId, cW, cH, isPort, lineT, t, isShouting, prefix = 'cine_') {
    const im = images[prefix + fighterId];
    if (!im || !im.complete || im.naturalWidth <= 0) return false;
    const zoom = 1.0 + Math.min(0.055, lineT * 0.018);
    const breathY = Math.sin(t * 2.1) * 3;
    ctx.save();
    if (isPort) {
      // Full-bleed edge-to-edge 9:16 movie close-up (NO borders, NO viñetas!)
      const asp = im.naturalWidth / im.naturalHeight;
      let dw = cW * zoom;
      let dh = dw / asp;
      if (dh < cH * zoom) {
        dh = cH * zoom;
        dw = dh * asp;
      }
      const dx = (cW - dw) * 0.5;
      const dy = (cH - dh) * 0.42 + breathY;
      ctx.drawImage(im, dx, dy, dw, dh);
    } else {
      // Wide desktop: softly blurred matching edge-to-edge backdrop + seamless vertical hero frame
      ctx.save();
      ctx.filter = 'blur(22px) brightness(0.55) saturate(1.18)';
      const bgAsp = im.naturalWidth / im.naturalHeight;
      const bgW = cW * 1.15;
      const bgH = bgW / bgAsp;
      ctx.drawImage(im, (cW - bgW) * 0.5, (cH - bgH) * 0.32, bgW, bgH);
      ctx.filter = 'none';
      ctx.restore();
      const fh = cH * zoom;
      const fw = fh * (im.naturalWidth / im.naturalHeight);
      ctx.drawImage(im, (cW - fw) * 0.5, (cH - fh) * 0.34 + breathY, fw, fh);
    }
    if (isShouting) drawAnimeSpeedLines(ctx, cW, cH, t, 0.35, '#fff7d6');
    ctx.restore();
    return true;
  }

  function drawFullScreenSpriteCloseup(ctx, fighterId, cW, cH, isPort, lineT, t, isShouting) {
    const im = window.PixelSprites?.getSpriteImg?.(fighterId);
    if (!im || !im.complete || im.naturalWidth <= 0) return false;
    const zoom = 1.0 + Math.min(0.05, lineT * 0.016);
    const breathY = Math.sin(t * 2.2) * 3.5;
    const spH = (isPort ? cH * 0.88 : cH * 1.18) * zoom;
    const spW = spH * (im.naturalWidth / im.naturalHeight);
    ctx.save();
    // Subtle warm backlit rim halo behind speaker
    const cx = cW * 0.5;
    const cy = isPort ? cH * 0.44 : cH * 0.48;
    const halo = ctx.createRadialGradient(cx, cy, 24, cx, cy, Math.max(cW, cH) * 0.46);
    halo.addColorStop(0, 'rgba(253, 224, 71, 0.28)');
    halo.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, cW, cH);
    // Waist-up heroic anime framing straight inside the live scene (NO viñetas, NO borders!)
    ctx.drawImage(im, cx - spW * 0.5, (isPort ? cH * 0.16 : cH * 0.08) + breathY, spW, spH);
    if (isShouting) drawAnimeSpeedLines(ctx, cW, cH, t, 0.35, '#fff7d6');
    ctx.restore();
    return true;
  }

  function updateAndRenderCutscene(dt) {
    if (!cutState || !cutCtx || !cutCanvas) return;
    cutState.t += dt;
    cutState.lineT += dt;
    const t = cutState.t;

    // Smooth timers
    cutState.camShake = Math.max(0, cutState.camShake - dt);
    cutState.impactFlash = Math.max(0, cutState.impactFlash - dt);
    cutState.speedFlash = Math.max(0, cutState.speedFlash - dt);
    cutState.transAlpha = Math.max(0, cutState.transAlpha - dt * 2.5);
    cutState.stampT = Math.min(1, cutState.stampT + dt * 3.6);
    // Smooth lip-sync spring
    const targetLip = cutState.isTalking ? cutState.lipTarget * (0.65 + 0.35 * Math.sin(t * 28)) : 0;
    cutState.lipOpen += (targetLip - cutState.lipOpen) * Math.min(1, dt * 24);
    // Natural anime eye-blink cycle
    cutState.blinkPhase -= dt;
    let blinkAmt = 0;
    if (cutState.blinkPhase <= 0) {
      const bp = -cutState.blinkPhase;
      if (bp < 0.14) blinkAmt = Math.sin((bp / 0.14) * Math.PI);
      else cutState.blinkPhase = 2.6 + Math.random() * 2.4;
    }

    // Transition exit/enter states
    if (cutState.phase === 'jose_exit') {
      cutState.exitT = Math.min(1, cutState.exitT + dt / 1.15);
      if (cutState.exitT >= 1) { finishCutscene(); return; }
    } else if (cutState.phase === 'matt_exit') {
      cutState.exitT = Math.min(1, cutState.exitT + dt / 1.45);
      if (cutState.exitT > 0.52 && !cutState.bellPlayed) {
        cutState.bellPlayed = true;
        audio.sfxDoorbell();
        document.getElementById('cut-chapter').textContent = 'TIMBRE · ¡DING-DONG!';
      }
      if (cutState.exitT >= 1) {
        cutState.phase = 'davide_enter';
        cutState.enterT = 0;
        cutState.transAlpha = 0.65;
      }
    } else if (cutState.phase === 'davide_enter') {
      cutState.enterT = Math.min(1, cutState.enterT + dt / 1.15);
      if (cutState.enterT >= 1) {
        cutState.phase = 'davide_talk';
        cutState.lines = cutState.davideLines;
        cutState.idx = 0;
        document.getElementById('cut-chapter').textContent = 'CAP. 2 · DAVIDE APOZA';
        showCutTitleCard('CAPÍTULO II', 'HUELGA EN ITALIA');
        renderCutLine();
      }
    } else if (cutState.phase === 'davide_exit') {
      cutState.exitT = Math.min(1, cutState.exitT + dt / 1.35);
      if (cutState.exitT > 0.5 && !cutState.diapoPlayed) {
        cutState.diapoPlayed = true;
        audio.sfxLaser();
        document.getElementById('cut-chapter').textContent = '¡INSPECCIÓN SORPRESA!';
      }
      if (cutState.exitT >= 1) {
        cutState.phase = 'blas_enter';
        cutState.enterT = 0;
        cutState.transAlpha = 0.65;
      }
    } else if (cutState.phase === 'blas_enter') {
      cutState.enterT = Math.min(1, cutState.enterT + dt / 1.1);
      if (cutState.enterT >= 1) {
        cutState.phase = 'blas_talk';
        cutState.lines = cutState.blasLines;
        cutState.idx = 0;
        document.getElementById('cut-chapter').textContent = 'CAP. 3 · BLAS · LA DIAPO';
        showCutTitleCard('CAPÍTULO III', 'LA DIAPO IMPERDONABLE');
        renderCutLine();
      }
    } else if (cutState.phase === 'ignition') {
      cutState.ignT += dt;
      if (cutState.ignT >= 0.78) { finishCutscene(); return; }
    }

    // Update drifting atmospheric particles
    cutState.motes.forEach((m) => {
      m.x += m.vx * dt; m.y += m.vy * dt;
      if (m.x > 1300) m.x = -20;
      if (m.y < -20) m.y = 740;
    });

    // Resize canvas cleanly to match portrait or landscape container
    const rect = cutCanvas.parentElement?.getBoundingClientRect();
    const isPort = !!(rect && rect.height > rect.width * 0.94 && window.innerWidth <= 720);
    const cW = isPort ? 720 : W;
    const cH = isPort ? Math.max(720, Math.min(1600, Math.round(720 * (rect.height / rect.width)))) : H;
    if (cutCanvas.width !== cW || cutCanvas.height !== cH) {
      cutCanvas.width = cW;
      cutCanvas.height = cH;
    }

    const rv = getActiveCutRival() || cutState.enemy;
    const rvId = rv?.id || 'matt';
    const isAlmacen = cutState.mode === 'jose_almacen';
    const stageKey = isAlmacen ? 'stage_almacen' : (rvId === 'davide' ? 'stage_mar' : 'stage_muro');
    const shot = getAnimeShotForState();
    if (shot !== cutState.lastShot) {
      cutState.lastShot = shot;
      cutState.transAlpha = Math.max(cutState.transAlpha, 0.55);
    }

    const shkX = cutState.camShake > 0 ? (Math.random() - 0.5) * 24 * cutState.camShake : 0;
    const shkY = cutState.camShake > 0 ? (Math.random() - 0.5) * 18 * cutState.camShake : 0;

    cutCtx.save();
    cutCtx.translate(shkX, shkY);

    if (shot.startsWith('cafes_')) {
      // 01 · CINEMÁTICA: «Dos cafés, por favor» (exact montaje.json 1672x941 layers!)
      const drawImgIfReady = (key, dx, dy, dw, dh) => {
        const im = images[key];
        if (im && im.complete && im.naturalWidth > 0) cutCtx.drawImage(im, dx, dy, dw, dh);
      };

      if (shot === 'cafes_barra') {
        const z = 1.0 + Math.min(0.035, cutState.t * 0.025);
        drawMontaje1672(cutCtx, cW, cH, isPort, z, 0.50, 0.50, () => {
          drawImgIfReady('c_01_barra', 0, 0, 1672, 941);
        });
      } else if (shot === 'cafes_pedido' || shot === 'cafes_pedido_raul' || shot === 'cafes_steam') {
        let z = 1.0;
        let fx = 0.50;
        let fy = 0.46;
        if (shot === 'cafes_pedido_raul') {
          const p = Math.min(1, cutState.lineT / 0.85);
          z = 1.0 + p * 0.14;
          fx = 0.50 + p * 0.16;
          fy = 0.46 - p * 0.05;
        } else if (shot === 'cafes_steam') {
          cutState.steamT = (cutState.steamT || 0) + dt;
          z = 1.04;
        }
        drawMontaje1672(cutCtx, cW, cH, isPort, z, fx, fy, () => {
          drawImgIfReady('c_02_pedido', 0, 0, 1672, 941);
          if (shot === 'cafes_steam') {
            const st = Math.min(1, (cutState.steamT || 0) / 0.65);
            cutCtx.save();
            for (let k = 0; k < 10; k++) {
              const px = 220 + k * 140 + Math.sin(t * 7 + k) * 40;
              const py = 960 - st * 860 - (k % 3) * 90;
              const r = 130 + st * 140 + (k % 2) * 45;
              const g = cutCtx.createRadialGradient(px, py, 10, px, py, r);
              g.addColorStop(0, `rgba(255,250,244,${0.72 * (1 - st * 0.25)})`);
              g.addColorStop(1, 'rgba(255,250,244,0)');
              cutCtx.fillStyle = g;
              cutCtx.beginPath(); cutCtx.arc(px, py, r, 0, Math.PI * 2); cutCtx.fill();
            }
            cutCtx.restore();
          }
        });
      } else if (shot === 'cafes_cierre_intro' || shot === 'cafes_cierre_talk' || shot === 'cafes_cierre_smile') {
        let z = 1.0;
        let fx = 0.50;
        let fy = 0.46;
        if (shot === 'cafes_cierre_smile') {
          cutState.smileT = (cutState.smileT || 0) + dt;
          const p = Math.min(1, (cutState.smileT || 0) / 0.9);
          z = 1.0 + p * 0.16;
          fx = 0.50 + p * 0.22;
          fy = 0.46 - p * 0.06;
        }
        drawMontaje1672(cutCtx, cW, cH, isPort, z, fx, fy, () => {
          // Exact layer order & coordinates from montaje.json:
          drawImgIfReady('c_07_puerto', 0, 0, 1672, 941);
          drawImgIfReady('c_cafe_recogido', 78, 14, 695, 927);
          drawImgIfReady('c_cafe_barba', 880, 14, 695, 927);
          drawImgIfReady('c_07_mostrador', 0, 820, 1672, 121);
        });
      }
      if (cutState.transAlpha > 0.01) {
        cutCtx.fillStyle = `rgba(22, 14, 16, ${Math.min(0.85, cutState.transAlpha)})`;
        cutCtx.fillRect(0, 0, cW, cH);
      }
      cutCtx.restore();
      return;
    } else if (shot.startsWith('cartones_')) {
      // CAPÍTULO 4 EVENTO: Raúl y Pablo en el Almacén con la montaña de cartones!
      const lucky = !!cutState.cartonesLucky;
      const dim = shot === 'cartones_roulette' ? 0.36 : 0.06;
      drawAnimeAlmacenBackdrop(cutCtx, cW, cH, isPort, t, dim, false);
      const floorY = isPort ? cH * 0.745 : H * 0.84;
      const spH = isPort ? 320 : 336;
      const breathe = 1 + Math.sin(t * 2.5) * 0.012;

      if (shot === 'cartones_roulette') {
        drawCardboardStack(cutCtx, cW * 0.5, floorY + 20, 3, 2.2, 0);
        drawCardboardRoulette(cutCtx, cW * 0.5, cH * (isPort ? 0.34 : 0.37), t, lucky, cutState.lineT);
        drawAnimeSpeedLines(cutCtx, cW, cH, t, cutState.lineT < 1.4 ? 0.32 : 0.45, lucky ? '#4ade80' : '#fca5a5');
      } else {
        const heroBaseX = isPort ? cW * 0.19 : W * 0.20;
        const boxBaseX  = isPort ? cW * 0.44 : W * 0.44;
        const raulBaseX = isPort ? cW * 0.65 : W * 0.64;
        const pabloBaseX = isPort ? cW * 0.84 : W * 0.80;

        let exitOff = 0;
        let walkBob = 0;
        let extraCount = 3;
        let dropFrac = 0;
        if (shot === 'cartones_exit_yes') {
          exitOff = Math.min(1, cutState.lineT / 1.8) * (isPort ? 260 : 340);
          walkBob = Math.abs(Math.sin(t * 10)) * -10;
        } else if (shot === 'cartones_drop_no') {
          extraCount = 4;
          dropFrac = Math.min(1, cutState.lineT / 0.55);
        }

        // Spotlight active speaker subtly (zero ugly boxes!)
        const dimFor = (who) => {
          if (shot === 'cartones_hero' && who !== 'hero') return 'brightness(0.68)';
          if (shot === 'cartones_raul' && who !== 'raul') return 'brightness(0.68)';
          if (shot === 'cartones_pablo' && who !== 'pablo') return 'brightness(0.68)';
          return 'none';
        };

        const zoomFor = (who) => {
          if (shot === 'cartones_hero' && who === 'hero') return 1.12;
          if (shot === 'cartones_raul' && who === 'raul') return 1.14;
          if (shot === 'cartones_pablo' && who === 'pablo') return 1.14;
          return 1.0;
        };

        // Hero
        cutCtx.save();
        cutCtx.filter = dimFor('hero');
        drawSpriteFull(cutCtx, cutState.hero.id, heroBaseX, floorY, spH * zoomFor('hero'), false, 0, 0, breathe);
        cutCtx.restore();

        // Cardboard tower (slides out when lucky, gets an extra box when unlucky!)
        drawCardboardStack(
          cutCtx,
          boxBaseX + exitOff,
          floorY,
          extraCount,
          shot === 'cartones_exit_yes' ? 0.6 : (shot === 'cartones_drop_no' && dropFrac > 0.65 && dropFrac < 1 ? 2.4 : 0.25),
          dropFrac
        );

        // Raúl (left of warehouse duo, faces hero)
        cutCtx.save();
        cutCtx.filter = dimFor('raul');
        drawSpriteFull(cutCtx, 'raul', raulBaseX + exitOff, floorY, spH * zoomFor('raul'), false, walkBob, 0, breathe);
        cutCtx.restore();

        // Pablo (right of warehouse duo)
        cutCtx.save();
        cutCtx.filter = dimFor('pablo');
        drawSpriteFull(cutCtx, 'pablo', pabloBaseX + exitOff, floorY, spH * zoomFor('pablo'), false, walkBob, 0, breathe);
        cutCtx.restore();

        // Name badges cleanly above Raúl & Pablo when not exiting
        if (shot === 'cartones_wide' || shot === 'cartones_raul' || shot === 'cartones_pablo') {
          cutCtx.save();
          cutCtx.font = 'italic 900 18px Impact, "Arial Black", sans-serif';
          cutCtx.textAlign = 'center';
          [['RAÚL', raulBaseX, '#f59e0b', shot === 'cartones_raul'], ['PABLO', pabloBaseX, '#38bdf8', shot === 'cartones_pablo']].forEach(([nm, nx, col, active]) => {
            const ny = floorY - spH * (active ? 1.14 : 1.0) - 18;
            cutCtx.fillStyle = active ? col : 'rgba(15,12,26,0.78)';
            cutCtx.strokeStyle = col;
            cutCtx.lineWidth = 2.5;
            cutCtx.beginPath(); cutCtx.roundRect(nx - 42, ny - 14, 84, 26, 6); cutCtx.fill(); cutCtx.stroke();
            cutCtx.fillStyle = active ? '#0f172a' : '#f8fafc';
            cutCtx.fillText(nm, nx, ny + 5);
          });
          cutCtx.restore();
        }

        // Comic status stamp on branch climax!
        if (shot === 'cartones_exit_yes') {
          cutCtx.save();
          cutCtx.font = `italic 900 ${isPort ? 44 : 58}px Impact, "Arial Black", sans-serif`;
          cutCtx.textAlign = 'center'; cutCtx.lineJoin = 'round'; cutCtx.lineWidth = 10; cutCtx.strokeStyle = '#09060f';
          cutCtx.strokeText('¡FAVOR CONSEGUIDO!', cW * 0.5, cH * 0.20);
          cutCtx.fillStyle = '#4ade80';
          cutCtx.fillText('¡FAVOR CONSEGUIDO!', cW * 0.5, cH * 0.20);
          cutCtx.restore();
        } else if (shot === 'cartones_drop_no' && dropFrac >= 0.7) {
          cutCtx.save();
          cutCtx.font = `italic 900 ${isPort ? 52 : 68}px Impact, "Arial Black", sans-serif`;
          cutCtx.textAlign = 'center'; cutCtx.lineJoin = 'round'; cutCtx.lineWidth = 12; cutCtx.strokeStyle = '#09060f';
          cutCtx.strokeText('¡PLOF! +1 CAJA', boxBaseX, cH * 0.22);
          cutCtx.fillStyle = '#f87171';
          cutCtx.fillText('¡PLOF! +1 CAJA', boxBaseX, cH * 0.22);
          cutCtx.restore();
        }
      }
    } else if (shot === 'fachada_establish') {
      const push = 1.0 + Math.min(0.055, cutState.lineT * 0.015);
      drawAnimeBackdrop(cutCtx, 'stage_fachada', cW, cH, isPort, push, 0, Math.sin(t * 0.8) * 3, 0);
    } else if (shot === 'detail_almacen_sparks') {
      // Dramatic doorway insert: electric sparks jumping outside the ajar door to El Muro Martini!
      drawAnimeAlmacenBackdrop(cutCtx, cW, cH, isPort, t, 0.12, true);
      drawAnimeSpeedLines(cutCtx, cW, cH, t, 0.34, '#fde047');
      cutCtx.save();
      cutCtx.translate(cW * (isPort ? 0.54 : 0.46), cH * 0.36);
      cutCtx.rotate(-0.08 + Math.sin(t * 24) * 0.03);
      cutCtx.font = `italic 900 ${isPort ? 62 : 78}px Impact, "Arial Black", sans-serif`;
      cutCtx.textAlign = 'center'; cutCtx.textBaseline = 'middle';
      cutCtx.lineWidth = 12; cutCtx.strokeStyle = '#09060f'; cutCtx.strokeText('¡ZZZAP!', 0, 0);
      cutCtx.fillStyle = '#fde047'; cutCtx.fillText('¡ZZZAP!', 0, 0);
      cutCtx.restore();
    } else if (shot === 'detail_booth') {
      // Firmly grounded flat close-up on the white DG DJ booth sitting STILL on El Muro Martini's floor!
      drawAnimeBackdrop(cutCtx, stageKey, cW, cH, isPort, 1.0, 0, 0, 0.22);
      const bFloorY = isPort ? cH * 0.665 : H * 0.86;
      drawAnimeBooth(cutCtx, cW * 0.5, bFloorY, isPort ? 440 : 480, t, true);
      drawAnimeSpeedLines(cutCtx, cW, cH, t, 0.32, '#fde047');
    } else if (shot === 'detail_bell') {
      // Dramatic doorbell shockwave insert!
      drawAnimeBackdrop(cutCtx, 'stage_mar', cW, cH, isPort, 1.08 + Math.sin(t * 2) * 0.03, 0, 0, 0.25);
      const bx = cW * 0.5;
      const by = cH * 0.41;
      for (let i = 0; i < 4; i++) {
        const rr = ((t * 210 + i * 75) % 280) + 40;
        cutCtx.strokeStyle = `rgba(253, 224, 71, ${Math.max(0, 0.85 - rr / 320)})`;
        cutCtx.lineWidth = 7;
        cutCtx.beginPath(); cutCtx.arc(bx, by, rr, 0, Math.PI * 2); cutCtx.stroke();
      }
      cutCtx.save();
      cutCtx.translate(bx, by);
      cutCtx.rotate(Math.sin(t * 26) * 0.08);
      cutCtx.font = `italic 900 ${isPort ? 86 : 112}px Impact, "Arial Black", sans-serif`;
      cutCtx.textAlign = 'center'; cutCtx.textBaseline = 'middle';
      cutCtx.lineWidth = 14; cutCtx.strokeStyle = '#09060f'; cutCtx.strokeText('¡DING-DONG!', 0, 0);
      cutCtx.fillStyle = '#fde047'; cutCtx.fillText('¡DING-DONG!', 0, 0);
      cutCtx.restore();
    } else if (shot === 'detail_horse') {
      // Sweeping golden Italian horse insert shot!
      drawAnimeBackdrop(cutCtx, 'stage_mar', cW, cH, isPort, 1.12, -Math.sin(t * 1.6) * 40, 0, 0.28);
      cutCtx.fillStyle = 'rgba(22, 163, 74, 0.28)'; cutCtx.fillRect(0, 0, cW * 0.34, cH);
      cutCtx.fillStyle = 'rgba(255, 255, 255, 0.14)'; cutCtx.fillRect(cW * 0.34, 0, cW * 0.32, cH);
      cutCtx.fillStyle = 'rgba(220, 38, 38, 0.28)'; cutCtx.fillRect(cW * 0.66, 0, cW * 0.34, cH);
      const hImg = window.PixelSprites?.caballoImg;
      if (hImg && hImg.complete && hImg.naturalWidth > 0) {
        const hh = isPort ? 440 : 420;
        const hw = hh * (hImg.naturalWidth / hImg.naturalHeight);
        cutCtx.save();
        cutCtx.filter = 'sepia(0.45) saturate(1.6)';
        cutCtx.drawImage(hImg, cW * 0.5 - hw * 0.5 + (cutState.lineT - 0.7) * 90, cH * 0.44 - hh * 0.5, hw, hh);
        cutCtx.filter = 'none';
        cutCtx.restore();
      }
      drawAnimeSpeedLines(cutCtx, cW, cH, t, 0.32, '#fde047');
    } else if (shot === 'detail_diapo') {
      // Sweeping projector slide close-up with laser beam & rubber stamp slam!
      drawAnimeBackdrop(cutCtx, 'stage_muro', cW, cH, isPort, 1.08, Math.sin(t * 0.8) * 18, 0, 0.42);
      const stamped = cutState.idx >= 4;
      const showAns = cutState.idx >= 4;
      // Diagonal cyan projector light cone cutting across scene
      const cone = cutCtx.createLinearGradient(cW * 0.88, cH * 0.78, cW * 0.5, cH * 0.4);
      cone.addColorStop(0, 'rgba(56, 189, 248, 0.48)');
      cone.addColorStop(1, 'rgba(56, 189, 248, 0.03)');
      cutCtx.fillStyle = cone;
      cutCtx.beginPath();
      cutCtx.moveTo(cW * 0.90, cH * 0.66);
      cutCtx.lineTo(cW * 0.16, cH * 0.22);
      cutCtx.lineTo(cW * 0.82, cH * 0.56);
      cutCtx.closePath();
      cutCtx.fill();
      drawAnimeDiapoPanel(cutCtx, cW * 0.5, cH * 0.41, isPort ? 590 : 660, isPort ? 370 : 390, t, stamped, cutState.stampT, showAns);
      if (stamped) drawAnimeSpeedLines(cutCtx, cW, cH, t, 0.55, '#fca5a5');
    } else if (shot === 'ecu_left' || shot === 'ecu_right' || shot === 'ots_left' || shot === 'ots_right') {
      // Full-bleed cinematic movie close-up (NO viñetas, NO floating bands!)
      const isLeft = shot === 'ecu_left' || shot === 'ots_left';
      const speaker = isLeft ? cutState.hero : rv;
      const shouting = !!(cutState.speedFlash > 0);
      let drewCine = false;
      if (isAlmacen) {
        if (speaker && speaker.id === 'jose_almacen') {
          drewCine = drawFullScreenCinemaCloseup(cutCtx, 'jose_almacen', cW, cH, isPort, cutState.lineT, t, shouting);
        } else if (speaker) {
          // Show protagonist's dedicated embarrassed non-fighting pose inside the 100% anime almacén!
          drewCine = drawFullScreenCinemaCloseup(cutCtx, speaker.id, cW, cH, isPort, cutState.lineT, t, shouting, 'cine_shy_');
          if (!drewCine) {
            cutCtx.save();
            cutCtx.filter = 'blur(4px) brightness(0.84)';
            drawAnimeAlmacenBackdrop(cutCtx, cW, cH, isPort, t, 0.08, false);
            cutCtx.filter = 'none';
            cutCtx.restore();
            drewCine = drawFullScreenSpriteCloseup(cutCtx, speaker.id, cW, cH, isPort, cutState.lineT, t, shouting);
          }
        }
      } else {
        drewCine = speaker && drawFullScreenCinemaCloseup(cutCtx, speaker.id, cW, cH, isPort, cutState.lineT, t, shouting);
      }
      if (!drewCine) {
        // Fallback for coworkers without a dedicated 9:16 close-up yet: stand cleanly on floor talking!
        const duskDim = rvId === 'matt' ? 0.14 : 0;
        if (isAlmacen) drawAnimeAlmacenBackdrop(cutCtx, cW, cH, isPort, t, 0, false);
        else drawAnimeBackdrop(cutCtx, stageKey, cW, cH, isPort, 1.0, 0, 0, duskDim);
        const floorY = isPort ? (isAlmacen ? cH * 0.745 : cH * 0.665) : (isAlmacen ? H * 0.79 : H * 0.86);
        const spH = isPort ? (isAlmacen ? 340 : 268) : (isAlmacen ? 345 : 288);
        const heroX = isAlmacen ? (isPort ? cW * 0.43 : W * 0.35) : rvId === 'matt' ? (isPort ? cW * 0.20 : W * 0.24) : (isPort ? cW * 0.24 : W * 0.30);
        const rvX = isAlmacen ? (isPort ? cW * 0.74 : W * 0.60) : rvId === 'matt' ? (isPort ? cW * 0.50 : W * 0.51) : (isPort ? cW * 0.68 : W * 0.64);
        const breathe = 1 + Math.sin(t * 2.4) * 0.012;
        if (!isAlmacen && rvId === 'matt') drawAnimeBooth(cutCtx, isPort ? cW * 0.82 : W * 0.81, floorY, isPort ? 188 : 246, t, false);
        if (rv) drawSpriteFull(cutCtx, rvId, rvX, floorY, spH, !isAlmacen, 0, 0, breathe);
        drawSpriteFull(cutCtx, cutState.hero.id, heroX, floorY, spH, false, 0, 0, breathe);
      }
      if (!isLeft && rvId === 'matt' && (cutState.idx === 1 || cutState.idx === 3) && drewCine) {
        drawAnimeAngerVein(cutCtx, cW * 0.72, cH * 0.22, isPort ? 1.25 : 1.1, t);
      }
    } else {
      // WIDE ESTABLISHING / TWO-SHOT TENSION / CALM / TRANSITIONS
      // Stationary locked backdrop so characters & props stay FIRMLY PLANTED in the exact same spot!
      const duskDim = rvId === 'matt' ? 0.14 : (shot === 'two_shot_tension' ? 0.12 : 0);
      if (isAlmacen) drawAnimeAlmacenBackdrop(cutCtx, cW, cH, isPort, t, duskDim, shot === 'two_shot_tension' || shot === 'wide_exit_hero');
      else drawAnimeBackdrop(cutCtx, stageKey, cW, cH, isPort, 1.0, 0, 0, duskDim);

      // Anchor soles & booth base squarely on the real floor plane!
      const floorY = isPort ? (isAlmacen ? cH * 0.745 : cH * 0.665) : (isAlmacen ? H * 0.79 : H * 0.86);
      const spH = isPort ? (isAlmacen ? 340 : 268) : (isAlmacen ? 345 : 288);
      const isSoloJose = false;
      const baseHeroX = isAlmacen
        ? (isPort ? cW * 0.43 : W * 0.35)
        : rvId === 'matt'
        ? (isPort ? cW * 0.20 : W * 0.24)
        : (isPort ? cW * 0.24 : W * 0.30);
      const heroX = shot === 'wide_exit_hero'
        ? baseHeroX + cutState.exitT * (isPort ? cW * 0.56 : W * 0.46)
        : baseHeroX;
      const rvX = shot === 'wide_exit'
        ? (isPort ? cW * 0.52 + cutState.exitT * cW * 0.6 : W * 0.52 + cutState.exitT * 520)
        : isAlmacen
        ? (isPort ? cW * 0.74 : W * 0.60)
        : rvId === 'matt'
        ? (isPort ? cW * 0.50 : W * 0.51)
        : (isPort ? cW * 0.68 : W * 0.64);
      const breathe = 1 + Math.sin(t * 2.4) * 0.012;
      const walkBob = shot === 'wide_exit' ? Math.abs(Math.sin(t * 12)) * -10 : 0;
      const heroBob = shot === 'wide_exit_hero' ? Math.abs(Math.sin(t * 12)) * -10 : 0;

      // Draw stationary white DG DJ booth cleanly to the RIGHT of Matt (zero overlap, same floorY!)
      if (!isAlmacen && rvId === 'matt') {
        drawAnimeBooth(cutCtx, isPort ? cW * 0.82 : W * 0.81, floorY, isPort ? 188 : 246, t, shot === 'two_shot_tension');
      }
      if (!isSoloJose) {
        const flipRv = isAlmacen ? false : (shot !== 'wide_exit');
        drawSpriteFull(cutCtx, rvId, rvX, floorY, spH, flipRv, walkBob, 0, breathe);
      }
      drawSpriteFull(cutCtx, cutState.hero.id, heroX, floorY, spH, false, heroBob, shot === 'two_shot_tension' ? 0.025 : 0, breathe);

      if (shot === 'two_shot_tension' && rvId === 'matt') {
        drawAnimeAngerVein(cutCtx, rvX - 38, floorY - spH - 12, 1.0, t);
      }
      if (rvId === 'blas' && cutState.phase === 'blas_talk') {
        drawAnimeDiapoPanel(cutCtx, cW * 0.5, floorY - spH - (isPort ? 78 : 50), isPort ? 290 : 320, isPort ? 180 : 190, t, false, 1, false);
      }
    }

    // Floating atmospheric particles (golden harbor embers / sunlit motes!)
    cutCtx.save();
    cutState.motes.forEach((m) => {
      const mx = (m.x / 1280) * cW;
      const my = (m.y / 720) * cH;
      cutCtx.globalAlpha = m.a * (0.6 + 0.4 * Math.sin(t * 4 + m.x));
      cutCtx.fillStyle = rvId === 'blas' ? '#fef9c3' : '#fde047';
      cutCtx.beginPath(); cutCtx.arc(mx, my, m.r, 0, Math.PI * 2); cutCtx.fill();
    });
    cutCtx.restore();

    // Subtle cinema color-grade vignette
    const vig = cutCtx.createRadialGradient(cW * 0.5, cH * 0.46, Math.min(cW, cH) * 0.28, cW * 0.5, cH * 0.48, Math.max(cW, cH) * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(6,4,14,0.46)');
    cutCtx.fillStyle = vig;
    cutCtx.fillRect(0, 0, cW, cH);

    // Impact white flash & smooth crossfade dip between shots
    if (cutState.impactFlash > 0) {
      cutCtx.fillStyle = `rgba(255, 250, 228, ${cutState.impactFlash * 1.1})`;
      cutCtx.fillRect(0, 0, cW, cH);
    }
    if (cutState.transAlpha > 0.01) {
      cutCtx.fillStyle = `rgba(6, 4, 14, ${Math.min(0.85, cutState.transAlpha)})`;
      cutCtx.fillRect(0, 0, cW, cH);
    }

    cutCtx.restore();
  }

  function showCampaignIntro(onDone) {
    const hero = FIGHTERS[state.p1Idx];
    const enemy = CAMPAIGN_ENEMIES[state.campaignIdx] || CAMPAIGN_ENEMIES[0];
    if (enemy.id === 'jose_almacen') {
      startJoseAlmacenCutscene(hero, enemy, onDone);
      return;
    }
    if (enemy.id === 'matt') {
      startMattCutscene(hero, enemy, onDone);
      return;
    }
    const st = STAGES[enemy.stageIdx ?? 2];
    openStoryScene({
      chapter: `📖 CAP. ${state.campaignIdx + 1} / ${CAMPAIGN_ENEMIES.length} · ${enemy.name}`,
      stageImg: st.img,
      leftFighter: hero,
      rightFighter: enemy,
      lines: enemy.introLines(hero),
      isBoss: !!enemy.isBoss,
      onDone,
    });
  }

  function showCampaignOutro(winner, enemy, onDone) {
    const st = STAGES[enemy.stageIdx ?? 2];
    openStoryScene({
      chapter: `📖 CAP. ${state.campaignIdx + 1} SUPERADO · ${enemy.name}`,
      stageImg: st.img,
      leftFighter: winner.def,
      rightFighter: enemy,
      lines: enemy.winLines(winner.def),
      isBoss: !!enemy.isBoss,
      onDone,
    });
  }

  function startCampaignRun(resetIdx = true) {
    if (resetIdx) {
      state.campaignIdx = 0;
      state._almacenDone = false;
      state.campaignStats = { wins: 0, totalHits: 0, totalDmg: 0, maxCombo: 0 };
    }
    const enemy = CAMPAIGN_ENEMIES[state.campaignIdx] || CAMPAIGN_ENEMIES[0];
    state.stageIdx = enemy.stageIdx ?? 2;
    state.cpuIdx = enemy.cpuLevel ?? 0;
    if (els.lblCpu) els.lblCpu.textContent = CPU_LEVELS[state.cpuIdx];
    applyStageBackdrops();
    showCampaignIntro(showVsIntro);
  }

  function showVsIntro() {
    audio.ensure();
    audio.sfxBoom();
    const isStory = state.mode === 'story';
    const isCampaign = state.mode === 'campaign';
    const p1 = FIGHTERS[state.p1Idx];
    const p2 = isCampaign ? (CAMPAIGN_ENEMIES[state.campaignIdx] || CAMPAIGN_ENEMIES[0]) : FIGHTERS[state.p2Idx];
    const st = currentStage();
    const isBossFight = !!p2.isBoss;

    const p1Url = assetUrl(p1.portrait);
    const p2Url = assetUrl(p2.portrait);
    document.getElementById('vs-p1-img').src = p1Url;
    document.getElementById('vs-p2-img').src = p2Url;
    const vsLeftEl = screens.vs.querySelector('.vs-left');
    const vsRightEl = screens.vs.querySelector('.vs-right');
    if (vsLeftEl) vsLeftEl.style.setProperty('--vs-bg', `url("${p1Url}")`);
    if (vsRightEl) vsRightEl.style.setProperty('--vs-bg', `url("${p2Url}")`);
    document.getElementById('vs-p1-name').textContent = p1.name;
    document.getElementById('vs-p2-name').textContent = p2.name;
    document.getElementById('vs-p1-role').textContent = p1.role;
    document.getElementById('vs-p2-role').textContent = p2.role;
    document.getElementById('vs-p2-tag').textContent = isCampaign
      ? `📖 CAP. ${state.campaignIdx + 1} · EXCLUSIVO`
      : isStory
      ? isBossFight
        ? '👑 JEFA FINAL'
        : `TORNEO ${state.storyIdx + 1}/${state.storyLadder.length}`
      : state.mode === 'versus'
      ? 'JUGADOR 2'
      : state.mode === 'training'
      ? 'DOJO'
      : `CPU · ${CPU_LEVELS[state.cpuIdx]}`;
    document.getElementById('vs-stage-name').textContent = isBossFight && isStory
      ? `👑 ¡COMBATE FINAL! · ${st.name}`
      : isCampaign
      ? `📖 MODO HISTORIA · ${st.name}`
      : st.name;
    document.getElementById('vs-load-fill').style.width = '0%';

    // Replay slide/pop CSS animations cleanly every time
    const vsEl = screens.vs;
    vsEl.classList.toggle('is-boss-match', isBossFight);
    vsEl.querySelectorAll('.vs-left, .vs-right, .vs-emblem').forEach((node) => {
      node.style.animation = 'none';
      void node.offsetWidth;
      node.style.animation = '';
    });

    vsTimer = VS_DURATION;
    setScreen('vs');
  }

  function startMatch() {
    clashState = null;
    document.getElementById('super-clash-overlay')?.classList.add('hidden');
    audio.ensure();
    audio.sfxConfirm();
    const isStory = state.mode === 'story';
    const isCampaign = state.mode === 'campaign';
    const p1Def = FIGHTERS[state.p1Idx];
    const p2Def = isCampaign ? (CAMPAIGN_ENEMIES[state.campaignIdx] || CAMPAIGN_ENEMIES[0]) : FIGHTERS[state.p2Idx];
    match = {
      fighters: [createFighter(p1Def, 0), createFighter(p2Def, 1)],
      projectiles: [],
      particles: [],
      popups: [],
      puddles: [],
      round: 1,
      roundPhase: 'intro', // intro | fight | ko | done
      phaseTimer: 1.75,
      timer: 99,
      hitstop: 0,
      shake: 0,
      superFlash: 0,
      superBanner: '',
      superOwner: -1,
      bannerText: isStory && p2Def.isBoss ? '¡JEFA FINAL!' : isCampaign ? `CAPÍTULO ${state.campaignIdx + 1}` : 'RONDA 1',
      bannerSub: isCampaign
        ? `${p2Def.name} · RIVAL EXCLUSIVO`
        : isStory
        ? (p2Def.isBoss ? 'VANESSA PAPARELLI · D&G' : `TORNEO ${state.storyIdx + 1}/${state.storyLadder.length}`)
        : currentStage().name,
      ambientDust: Array.from({ length: 24 }, () => ({
        x: Math.random() * W,
        y: Math.random() * (FLOOR_Y - 40),
        r: 1.5 + Math.random() * 2.5,
        vx: 8 + Math.random() * 14,
        vy: -4 + Math.random() * 8,
        a: 0.25 + Math.random() * 0.45,
      })),
    };

    els.hudP1Img.src = assetUrl(p1Def.portrait);
    els.hudP2Img.src = assetUrl(p2Def.portrait);
    els.hudP1Name.textContent = p1Def.name;
    els.hudP2Name.textContent = p2Def.name;
    els.hudP2Tag.textContent = isCampaign
      ? `📖 HISTORIA · CAP. ${state.campaignIdx + 1}`
      : isStory
      ? p2Def.isBoss
        ? '👑 JEFA FINAL · D&G'
        : `TORNEO ${state.storyIdx + 1}/${state.storyLadder.length}`
      : state.mode === 'versus'
      ? 'J2 · PUERTO BANÚS'
      : state.mode === 'training'
      ? 'DOJO · ENTRENAMIENTO'
      : p2Def.isBoss
      ? '👑 JEFA FINAL · D&G'
      : `CPU ${CPU_LEVELS[state.cpuIdx]} · PUERTO BANÚS`;

    setScreen('fight');
    updateHud();
  }

  function startNextRound() {
    match.round++;
    match.roundPhase = 'intro';
    match.phaseTimer = 1.6;
    match.timer = 99;
    match.projectiles = [];
    match.puddles = [];
    match.bannerText = `RONDA ${match.round}`;
    match.bannerSub = currentStage().name;
    match.fighters.forEach((f, idx) => {
      f.x = idx === 0 ? 340 : W - 340;
      f.y = FLOOR_Y;
      f.vx = 0;
      f.vy = 0;
      f.facing = idx === 0 ? 1 : -1;
      f.hp = f.maxHp;
      f.trailHp = f.maxHp;
      f.state = 'idle';
      f.stateTimer = 0;
      f.move = null;
      f.headScale = 1;
      f.targetHeadScale = 1;
      f.comboCount = 0;
      f.comboDmg = 0;
      f.puddleSlow = 0;
      f.spCooldown = 0;
      f.spDenyTimer = 0;
    });
    updateHud();
  }

  // === SPAWN EFFECTS ===
  function addPopup(x, y, text, color = '#ffe066', size = 28) {
    if (window.__MB_NOVFX__) return;
    match.popups.push({ x, y, text, color, size, life: 0.78, maxLife: 0.78, vy: -75 });
  }

  function spawnBurst(x, y, color, count = 14, speed = 260, shape = 'spark') {
    if (window.__MB_NOVFX__) return;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.35 + Math.random() * 0.85) * speed;
      match.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 40,
        r: 3 + Math.random() * 5,
        color,
        life: 0.25 + Math.random() * 0.35,
        maxLife: 0.55,
        gravity: shape === 'drop' || shape === 'confetti' ? 680 : 120,
        shape,
      });
    }
  }

  function spawnDust(x, y, dir = 0) {
    if (window.__MB_NOVFX__) return;
    for (let i = 0; i < 6; i++) {
      match.particles.push({
        x: x + (Math.random() - 0.5) * 34,
        y: y - Math.random() * 10,
        vx: dir * (40 + Math.random() * 60) + (Math.random() - 0.5) * 70,
        vy: -20 - Math.random() * 55,
        r: 8 + Math.random() * 12,
        color: 'rgba(245, 232, 210, 0.55)',
        life: 0.32 + Math.random() * 0.18,
        maxLife: 0.5,
        gravity: -20,
        shape: 'dust',
      });
    }
  }

  // === COMBAT ACTIONS ===
  function canAct(f) {
    return (
      match.roundPhase === 'fight' &&
      !['hit', 'knock', 'attack', 'special', 'super', 'victory'].includes(f.state)
    );
  }

  function startAttack(f, kind) {
    if (kind === 'super' && (f.super >= 100 || state.mode === 'training') && match.superFlash > 0 && match.superOwner !== f.side) {
      triggerSuper(f);
      return;
    }
    if (!canAct(f)) return;
    if (kind === 'super' && f.super < 100 && state.mode !== 'training') return;

    f.moveHitDone = false;
    f.vx = 0;

    if (kind === 'punch_high') {
      f.state = 'attack';
      f.vx = f.facing * 180;
      f.move = { kind: 'punch_high', dur: 0.34, activeStart: 0.09, activeEnd: 0.22, range: 132, dmg: 78, knock: 290, pop: -350, gain: 11, hitYOff: -206 };
      f.stateTimer = 0.34;
      audio.sfxPunch();
      audio.tone(260, 560, 0.12, 'triangle', 0.08);
    } else if (kind === 'punch_low') {
      f.state = 'attack';
      f.vx = f.facing * 160;
      f.move = { kind: 'punch_low', dur: 0.28, activeStart: 0.07, activeEnd: 0.18, range: 134, dmg: 54, knock: 180, pop: 0, gain: 8, hitYOff: -96 };
      f.stateTimer = 0.28;
      audio.sfxPunch();
    } else if (kind === 'punch') {
      f.state = 'attack';
      f.vx = f.facing * 190;
      f.move = { kind: 'punch', dur: 0.28, activeStart: 0.07, activeEnd: 0.18, range: 132, dmg: 56, knock: 210, pop: 0, gain: 9, hitYOff: -162 };
      f.stateTimer = 0.28;
      audio.sfxPunch();
    } else if (kind === 'kick_high') {
      f.state = 'attack';
      f.vx = f.facing * 200;
      f.move = { kind: 'kick_high', dur: 0.44, activeStart: 0.12, activeEnd: 0.28, range: 168, dmg: 110, knock: 620, pop: -470, gain: 14, hitYOff: -200 };
      f.stateTimer = 0.44;
      audio.sfxKick();
      audio.tone(220, 620, 0.15, 'sawtooth', 0.07);
    } else if (kind === 'kick_low') {
      f.state = 'attack';
      f.vx = f.facing * 220;
      f.move = { kind: 'kick_low', dur: 0.44, activeStart: 0.12, activeEnd: 0.28, range: 176, dmg: 86, knock: 430, pop: -330, gain: 12, hitYOff: -22 };
      f.stateTimer = 0.44;
      spawnDust(f.x + f.facing * 28, FLOOR_Y, f.facing);
      audio.sfxKick();
      audio.tone(160, 75, 0.16, 'sawtooth', 0.09);
    } else if (kind === 'kick') {
      f.state = 'attack';
      f.vx = f.facing * 280;
      f.move = { kind: 'kick', dur: 0.38, activeStart: 0.10, activeEnd: 0.25, range: 158, dmg: 92, knock: 560, pop: -395, gain: 12, hitYOff: -116 };
      f.stateTimer = 0.38;
      audio.sfxKick();
    } else if (kind === 'sp1') {
      if (f.spCooldown > 0) {
        if (f.spDenyTimer <= 0) {
          f.spDenyTimer = 0.55;
          if (f.side === 0 || state.mode === 'versus') {
            audio.sfxDenied();
            addPopup(f.x, f.y - 190, `⏳ ${f.spCooldown.toFixed(1)}s`, '#94a3b8', 22);
          }
        }
        return;
      }
      f.spCooldown = SP_COOLDOWN;
      triggerSpecial1(f);
    } else if (kind === 'sp2') {
      triggerSpecial2(f);
    } else if (kind === 'super') {
      triggerSuper(f);
    }
  }

  function triggerSpecial1(f) {
    f.state = 'special';
    audio.sfxSpecial(f.def.id);
    f.super = Math.min(100, f.super + 12);

    if (f.def.id === 'enrico') {
      // Chupito Poli fireball!
      f.move = { kind: 'enrico_sp1', dur: 0.38, spawned: false };
      f.stateTimer = 0.38;
      f.bottleGlow = 0.6;
      addPopup(f.x, f.y - 185, '¡CHUPITO POLI!', '#ffbe2e', 24);
    } else if (f.def.id === 'nathan') {
      // Chorro Palmar sweat jet!
      f.move = { kind: 'nathan_sp1', dur: 0.34, spawned: false };
      f.stateTimer = 0.34;
      addPopup(f.x, f.y - 185, '¡CHORRO PALMAR!', '#00e5ff', 24);
    } else if (f.def.id === 'manu') {
      // Móvil Perdido!
      f.move = { kind: 'manu_sp1', dur: 0.36, spawned: false };
      f.stateTimer = 0.36;
      addPopup(f.x, f.y - 185, '¡MÓVIL PERDIDO!', '#ffd166', 24);
    } else if (f.def.id === 'sergio') {
      // Cabezazo Meteoro — HIS OWN HEAD SWELLS 2.45x!!
      f.headScale = 1.8;
      f.targetHeadScale = 2.45;
      f.move = { kind: 'sergio_sp1', dur: 0.52, activeStart: 0.08, activeEnd: 0.42, range: 158, dmg: 125, knock: 420, pop: -340, gain: 14 };
      f.stateTimer = 0.52;
      f.vx = f.facing * 590;
      spawnDust(f.x, FLOOR_Y, -f.facing);
      addPopup(f.x, f.y - 220, '¡CABEZAZO METEORO!', '#ffbe2e', 27);
    } else if (f.def.id === 'mark') {
      // Nube de IQOS vapor blast!
      f.move = { kind: 'mark_sp1', dur: 0.38, spawned: false };
      f.stateTimer = 0.38;
      spawnBurst(f.x + f.facing * 35, f.y - 135, '#e0f2fe', 10, 140, 'dust');
      addPopup(f.x, f.y - 190, '¡IQOS!', '#60a5fa', 26);
    } else if (f.def.id === 'driss') {
      // Vaso Volador!
      f.move = { kind: 'driss_sp1', dur: 0.36, spawned: false };
      f.stateTimer = 0.36;
      addPopup(f.x, f.y - 190, '¡VASO VOLADOR!', '#7ef4ff', 25);
    } else if (f.def.id === 'jose') {
      // Tripeo word volley!
      f.move = { kind: 'jose_sp1', dur: 0.4, spawned: false };
      f.stateTimer = 0.4;
      addPopup(f.x, f.y - 196, '¡TRIPEO!', '#ffbe2e', 28);
    } else if (f.def.id === 'nick') {
      // Singing special attack: ♪ Baby, dime la verdad ♪
      f.move = { kind: 'nick_sp1', dur: 0.42, spawned: false };
      f.stateTimer = 0.42;
      addPopup(f.x, f.y - 202, '♪ ¡BABY, DIME LA VERDAD! ♪', '#f472b6', 26);
    } else if (f.def.id === 'andrea') {
      // Jagged broken green glass olive oil bottle!
      f.move = { kind: 'andrea_sp1', dur: 0.38, spawned: false };
      f.stateTimer = 0.38;
      addPopup(f.x, f.y - 194, '¡BOTELLA ROTA!', '#a3e635', 26);
    } else if (f.def.id === 'vanessa') {
      // Armonización D&G golden medallion wave!
      f.move = { kind: 'vanessa_sp1', dur: 0.4, spawned: false };
      f.stateTimer = 0.4;
      addPopup(f.x, f.y - 200, '¡ARMONIZACIÓN!', '#fde047', 28);
    } else if (f.def.id === 'matt') {
      // Classic DJ vinyl record toss!
      f.move = { kind: 'matt_sp1', dur: 0.4, spawned: false };
      f.stateTimer = 0.4;
      addPopup(f.x, f.y - 202, '¡DISYOKEI!', '#38bdf8', 28);
    } else if (f.def.id === 'davide') {
      // Expensive Italian invoice €999 ("¡DE TOMAR!")
      f.move = { kind: 'davide_sp1', dur: 0.4, spawned: false };
      f.stateTimer = 0.4;
      addPopup(f.x, f.y - 202, '¡DE TOMAR!', '#fde047', 28);
    } else if (f.def.id === 'blas') {
      // Allergen & hygiene slide toss ("¡VAMOS A VER LA DIAPO!")
      audio.sfxLaser();
      f.move = { kind: 'blas_sp1', dur: 0.4, spawned: false };
      f.stateTimer = 0.4;
      addPopup(f.x, f.y - 206, '¡LA DIAPO!', '#38bdf8', 28);
    } else if (f.def.id === 'jose_almacen') {
      f.move = { kind: 'ja_sp1', dur: 0.4, spawned: false };
      f.stateTimer = 0.4;
      addPopup(f.x, f.y - 206, '¡LAS BOLSAS!', '#facc15', 28);
    }
  }

  function triggerSpecial2(f) {
    f.state = 'special';
    audio.sfxSpecial(f.def.id);
    f.super = Math.min(100, f.super + 12);

    if (f.def.id === 'enrico') {
      // Corcho Torpedo lunging cork-burst dash
      f.bottleGlow = 0.6;
      f.move = { kind: 'enrico_sp2', dur: 0.42, activeStart: 0.08, activeEnd: 0.32, range: 138, dmg: 112, knock: 380, pop: -260, gain: 12 };
      f.stateTimer = 0.42;
      f.vx = f.facing * 540;
      spawnBurst(f.x + f.facing * 40, f.y - 105, '#ffe066', 14, 240);
      addPopup(f.x, f.y - 185, '¡CORCHO TORPEDO!', '#ff9f1c', 24);
    } else if (f.def.id === 'nathan') {
      // Palmada Resbalosa sweep + puddle
      f.move = { kind: 'nathan_sp2', dur: 0.42, activeStart: 0.08, activeEnd: 0.34, range: 148, dmg: 100, knock: 320, pop: -240, gain: 12 };
      f.stateTimer = 0.42;
      f.vx = f.facing * 560;
      match.puddles.push({ x: f.x + f.facing * 90, w: 150, life: 4.5, owner: f.side });
      spawnBurst(f.x + f.facing * 30, f.y - 20, '#00e5ff', 16, 200, 'drop');
      addPopup(f.x, f.y - 185, '¡RESBALÓN!', '#00e5ff', 24);
    } else if (f.def.id === 'manu') {
      // Triple burst of lost phones!
      f.move = { kind: 'manu_sp2', dur: 0.46, spawnedCount: 0 };
      f.stateTimer = 0.46;
      addPopup(f.x, f.y - 185, '¡MI TELÉFONO!', '#ef476f', 24);
    } else if (f.def.id === 'sergio') {
      // Onda Frontal shockwave
      f.targetHeadScale = 1.9;
      f.move = { kind: 'sergio_sp2', dur: 0.44, spawned: false };
      f.stateTimer = 0.44;
      addPopup(f.x, f.y - 210, '¡ONDA FRONTAL!', '#c084fc', 25);
    } else if (f.def.id === 'mark') {
      // Sartén Rusa smoky chef dash!
      f.move = { kind: 'mark_sp2', dur: 0.44, activeStart: 0.08, activeEnd: 0.34, range: 146, dmg: 118, knock: 400, pop: -290, gain: 13 };
      f.stateTimer = 0.44;
      f.vx = f.facing * 560;
      spawnBurst(f.x + f.facing * 30, f.y - 120, '#f1f5f9', 14, 180, 'dust');
      addPopup(f.x, f.y - 190, '¡SARTÉN RUSA!', '#ef4444', 25);
    } else if (f.def.id === 'driss') {
      // Triple glass toss!
      f.move = { kind: 'driss_sp2', dur: 0.46, spawnedCount: 0 };
      f.stateTimer = 0.46;
      addPopup(f.x, f.y - 190, '¡LLUVIA DE COPAS!', '#00e5ff', 24);
    }
  }

  const SUPER_FLASH_DURATION = 2.15;

  let clashState = null;

  function drawClashAura(ctx, cx, cy, col1, col2, t, power) {
    ctx.save();
    ctx.translate(cx, cy);
    for (let layer = 0; layer < 2; layer++) {
      ctx.beginPath();
      const spikes = 13;
      const baseR = (layer === 0 ? 115 : 80) * power;
      for (let i = 0; i <= spikes * 2; i++) {
        const a = (i / (spikes * 2)) * Math.PI * 2 + (layer === 0 ? t * 4.5 : -t * 7);
        const isTip = i % 2 === 0;
        const r = isTip ? baseR * (1.28 + Math.sin(t * 22 + i * 1.7) * 0.16) : baseR * 0.72;
        const px = Math.cos(a) * r * 0.72;
        const py = Math.sin(a) * r * 1.25 - (isTip ? 24 : 0);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.globalAlpha = layer === 0 ? 0.52 : 0.72;
      ctx.fillStyle = layer === 0 ? col1 : col2;
      ctx.fill();
    }
    ctx.restore();
  }

  function drawClashLightning(ctx, x1, y1, x2, y2, segs, amp, col, lw) {
    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    for (let i = 1; i < segs; i++) {
      const f = i / segs;
      const bx = x1 + (x2 - x1) * f;
      const by = y1 + (y2 - y1) * f;
      const jitter = (Math.random() - 0.5) * amp;
      ctx.lineTo(bx + jitter * 0.4, by + jitter);
    }
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  function drawClashBeam(ctx, xStart, xEnd, y, h, col1, col2, t, dir) {
    const minX = Math.min(xStart, xEnd);
    const len = Math.abs(xEnd - xStart);
    if (len < 2) return;
    const pulse = 1 + Math.sin(t * 48) * 0.12;
    const outerH = h * 1.9 * pulse;
    const midH = h * 1.15 * pulse;
    const coreH = h * 0.5 * pulse;

    // Outer glow aura
    ctx.save();
    const og = ctx.createLinearGradient(0, y - outerH * 0.5, 0, y + outerH * 0.5);
    og.addColorStop(0, 'rgba(0,0,0,0)');
    og.addColorStop(0.5, col1);
    og.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = og;
    ctx.fillRect(minX, y - outerH * 0.5, len, outerH);
    ctx.restore();

    // Main saturated plasma beam with glowing rounded muzzle origin!
    const bg = ctx.createLinearGradient(0, y - midH * 0.5, 0, y + midH * 0.5);
    bg.addColorStop(0, col1);
    bg.addColorStop(0.28, col2);
    bg.addColorStop(0.5, '#ffffff');
    bg.addColorStop(0.72, col2);
    bg.addColorStop(1, col1);
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(minX, y - midH * 0.5, len, midH, midH * 0.45);
    ctx.fill();

    // Pure white incandescent core
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(minX, y - coreH * 0.5, len, coreH, coreH * 0.45);
    ctx.fill();

    // Blazing energy muzzle sphere right at the fighter's outstretched hand!
    const mzR = midH * 0.85 * pulse;
    const mg = ctx.createRadialGradient(xStart, y, 2, xStart, y, mzR * 1.45);
    mg.addColorStop(0, '#ffffff');
    mg.addColorStop(0.38, col2);
    mg.addColorStop(0.75, col1);
    mg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(xStart, y, mzR * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // Roaring helical speed rings traveling along the beam!
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = Math.max(2, h * 0.08);
    const count = 4;
    for (let i = 0; i < count; i++) {
      const p = ((t * 3.4 + i / count) % 1);
      const rx = dir > 0 ? xStart + p * (xEnd - xStart) : xStart - p * (xStart - xEnd);
      ctx.globalAlpha = 0.9 - p * 0.55;
      ctx.beginPath();
      ctx.ellipse(rx, y, Math.max(4, h * 0.2), midH * (0.62 + (1 - p) * 0.16), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function renderSuperClashCanvas() {
    if (!clashState) return;
    const cv = document.getElementById('clash-canvas');
    if (!cv) return;
    const rect = cv.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = Math.max(320, Math.round(rect.width));
    const ch = Math.max(320, Math.round(rect.height));
    if (cv.width !== Math.round(cw * dpr) || cv.height !== Math.round(ch * dpr)) {
      cv.width = Math.round(cw * dpr);
      cv.height = Math.round(ch * dpr);
    }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const t = clashState.elapsed;
    const isPort = ch > cw;
    const p1 = clashState.p1;
    const p2 = clashState.p2;
    const p1Col = p1.def.accent || '#ff9f1c';
    const p1Col2 = p1.def.accent2 || '#ffe066';
    const p2Col = p2.def.accent || '#00e5ff';
    const p2Col2 = p2.def.accent2 || '#7aefff';

    // Determine live core X position (shifts dynamically toward losing side!)
    let bal = clashState.balance;
    if (clashState.finishing) {
      const fp = Math.min(1, clashState.finishT / 0.55);
      const eased = 1 - Math.pow(1 - fp, 3);
      bal = clashState.p1Won ? bal + (1.28 - bal) * eased : bal - (bal + 0.28) * eased;
    }
    const beamY = ch * (isPort ? 0.44 : 0.47);
    const leftX = cw * (isPort ? 0.19 : 0.15);
    const rightX = cw * (isPort ? 0.81 : 0.85);
    const coreX = leftX + (rightX - leftX) * Math.max(-0.22, Math.min(1.22, bal));

    // Camera shake intensity spikes with imbalance, taps & climax finish!
    const tension = Math.abs(clashState.balance - 0.5) * 2;
    const shakeAmt = (clashState.finishing ? 18 : 4 + tension * 8) + clashState.tapShake * 14;
    const sx = (Math.random() - 0.5) * shakeAmt;
    const sy = (Math.random() - 0.5) * shakeAmt;

    ctx.save();
    ctx.fillStyle = '#06020d';
    ctx.fillRect(0, 0, cw, ch);
    ctx.translate(sx, sy);

    // Slanted dynamic split portrait backdrop sliding with the clash balance!
    const slant = Math.min(cw * 0.11, 86);
    const p1Port = images['p_' + p1.def.id];
    const p2Port = images['p_' + p2.def.id];

    // Left panel
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-30, -30);
    ctx.lineTo(coreX + slant, -30);
    ctx.lineTo(coreX - slant, ch + 30);
    ctx.lineTo(-30, ch + 30);
    ctx.closePath();
    ctx.clip();
    const lg = ctx.createLinearGradient(0, 0, coreX, ch);
    lg.addColorStop(0, '#12051f');
    lg.addColorStop(0.55, p1Col);
    lg.addColorStop(1, '#1a0602');
    ctx.fillStyle = lg;
    ctx.fillRect(-30, -30, cw + 60, ch + 60);
    if (p1Port && p1Port.complete && p1Port.naturalWidth > 0) {
      ctx.globalAlpha = 0.28;
      const sc = Math.max((cw * 0.6) / p1Port.naturalWidth, ch / p1Port.naturalHeight);
      const pw = p1Port.naturalWidth * sc;
      const ph = p1Port.naturalHeight * sc;
      ctx.drawImage(p1Port, -20, (ch - ph) * 0.2, pw, ph);
    }
    ctx.restore();

    // Right panel
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(coreX + slant, -30);
    ctx.lineTo(cw + 30, -30);
    ctx.lineTo(cw + 30, ch + 30);
    ctx.lineTo(coreX - slant, ch + 30);
    ctx.closePath();
    ctx.clip();
    const rg = ctx.createLinearGradient(coreX, 0, cw, ch);
    rg.addColorStop(0, '#041224');
    rg.addColorStop(0.45, p2Col);
    rg.addColorStop(1, '#09031c');
    ctx.fillStyle = rg;
    ctx.fillRect(-30, -30, cw + 60, ch + 60);
    if (p2Port && p2Port.complete && p2Port.naturalWidth > 0) {
      ctx.globalAlpha = 0.28;
      const sc = Math.max((cw * 0.6) / p2Port.naturalWidth, ch / p2Port.naturalHeight);
      const pw = p2Port.naturalWidth * sc;
      const ph = p2Port.naturalHeight * sc;
      ctx.drawImage(p2Port, cw - pw + 20, (ch - ph) * 0.2, pw, ph);
    }
    ctx.restore();

    // Glowing diagonal clash seam behind speed lines
    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.moveTo(coreX + slant, -20);
    ctx.lineTo(coreX - slant, ch + 20);
    ctx.stroke();
    ctx.restore();

    // Dark dramatic manga vignette for crisp beam contrast
    const vg = ctx.createRadialGradient(coreX, beamY, 30, coreX, beamY, Math.max(cw, ch) * 0.78);
    vg.addColorStop(0, 'rgba(255,255,255,0.16)');
    vg.addColorStop(0.42, 'rgba(8,4,18,0.22)');
    vg.addColorStop(1, 'rgba(3,1,9,0.78)');
    ctx.fillStyle = vg;
    ctx.fillRect(-30, -30, cw + 60, ch + 60);

    // High-speed rotating manga action lines radiating straight out of collision core!
    ctx.save();
    ctx.translate(coreX, beamY);
    const maxR = Math.hypot(cw, ch) * 0.85;
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * Math.PI * 2 + Math.sin(t * 2.5 + i) * 0.03 + t * 0.35;
      const r0 = 75 + ((i * 53 + t * 420) % 140);
      const lw = 1.5 + (i % 4) * 1.4;
      ctx.strokeStyle = i % 3 === 0 ? '#ffe066' : i % 3 === 1 ? '#ffffff' : '#7aefff';
      ctx.globalAlpha = i % 2 === 0 ? 0.38 : 0.22;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * maxR, Math.sin(a) * maxR);
      ctx.stroke();
    }
    ctx.restore();

    // Fighters slam in dynamically during first 0.28s!
    const introP = Math.min(1, t / 0.28);
    const easeOut = 1 - Math.pow(1 - introP, 3);
    const f1X = leftX - (1 - easeOut) * cw * 0.32;
    const f2X = rightX + (1 - easeOut) * cw * 0.32;
    const spH = Math.min(ch * (isPort ? 0.28 : 0.48), isPort ? 190 : 320);
    const footY = beamY + spH * 0.52;

    // Blazing Dragon Ball auras behind BOTH fighters
    drawClashAura(ctx, f1X, beamY, p1Col, p1Col2, t, 0.9 + clashState.balance * 0.45);
    drawClashAura(ctx, f2X, beamY, p2Col, p2Col2, t + 1.4, 0.9 + (1 - clashState.balance) * 0.45);

    // Draw Left & Right fighter full-body sprites bracing & firing beams!
    const sp1 = window.PixelSprites?.getSpriteImg?.(p1.def.id);
    const sp2 = window.PixelSprites?.getSpriteImg?.(p2.def.id);
    if (sp1 && sp1.complete && sp1.naturalWidth > 0) {
      const w1 = spH * (sp1.naturalWidth / sp1.naturalHeight);
      ctx.save();
      ctx.translate(f1X, footY);
      ctx.rotate(0.11 + Math.sin(t * 28) * 0.015);
      ctx.shadowColor = p1Col2;
      ctx.shadowBlur = 26;
      ctx.drawImage(sp1, -w1 * 0.5, -spH, w1, spH);
      ctx.restore();
    }
    if (sp2 && sp2.complete && sp2.naturalWidth > 0) {
      const w2 = spH * (sp2.naturalWidth / sp2.naturalHeight);
      ctx.save();
      ctx.translate(f2X, footY);
      ctx.scale(-1, 1);
      ctx.rotate(0.11 + Math.cos(t * 28) * 0.015);
      ctx.shadowColor = p2Col2;
      ctx.shadowBlur = 26;
      ctx.drawImage(sp2, -w2 * 0.5, -spH, w2, spH);
      ctx.restore();
    }

    // Colossal roaring PLASMA BEAMS firing from both hands into the collision orb!
    const beamH = (isPort ? 34 : 52) + clashState.tapShake * 18;
    const p1BeamH = beamH * (0.78 + clashState.balance * 0.58 + (clashState.finishing && clashState.p1Won ? 2.6 : 0));
    const p2BeamH = beamH * (0.78 + (1 - clashState.balance) * 0.58 + (clashState.finishing && !clashState.p1Won ? 2.6 : 0));
    const muzzleOff = isPort ? 34 : 58;
    const beamStartY = beamY - (isPort ? 6 : 12);
    drawClashBeam(ctx, f1X + muzzleOff, coreX, beamStartY, p1BeamH, p1Col, p1Col2, t, 1);
    drawClashBeam(ctx, f2X - muzzleOff, coreX, beamStartY, p2BeamH, p2Col, p2Col2, t + 0.7, -1);

    // Expanding concentric shockwave rings!
    clashState.rings.forEach((rk) => {
      const a = Math.max(0, rk.life / rk.maxLife);
      ctx.save();
      ctx.strokeStyle = rk.color;
      ctx.lineWidth = rk.lw * a;
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(rk.x, rk.y, rk.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    // Central SUPERNOVA collision orb!
    const coreR = (isPort ? 44 : 62) * (1 + Math.sin(t * 36) * 0.14 + clashState.tapShake * 0.35 + (clashState.finishing ? clashState.finishT * 4.5 : 0));
    const cg = ctx.createRadialGradient(coreX, beamY, 4, coreX, beamY, coreR * 1.9);
    cg.addColorStop(0, '#ffffff');
    cg.addColorStop(0.28, '#fff7d6');
    cg.addColorStop(0.55, clashState.balance >= 0.5 ? p1Col2 : p2Col2);
    cg.addColorStop(0.82, clashState.balance >= 0.5 ? p1Col : p2Col);
    cg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(coreX, beamY, coreR * 1.9, 0, Math.PI * 2);
    ctx.fill();

    // Jagged electric lightning bolts snapping outward from core!
    const boltCount = clashState.finishing ? 10 : 6;
    for (let i = 0; i < boltCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = coreR * (1.2 + Math.random() * 1.5);
      drawClashLightning(
        ctx,
        coreX,
        beamY,
        coreX + Math.cos(ang) * dist,
        beamY + Math.sin(ang) * dist,
        6,
        28,
        i % 2 === 0 ? '#ffffff' : (i % 3 === 0 ? '#ffe066' : '#7aefff'),
        2.5 + Math.random() * 2.5
      );
    }

    // Flying sparks & ember particles
    clashState.sparks.forEach((pt) => {
      const a = Math.max(0, pt.life / pt.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.ellipse(pt.x, pt.y, pt.r * 1.7, pt.r * 0.7, Math.atan2(pt.vy, pt.vx), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Punchy floating hype popups on each mash!
    clashState.pops.forEach((pp) => {
      const a = Math.min(1, (pp.life / pp.maxLife) * 1.6);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(pp.x, pp.y);
      ctx.rotate(pp.rot);
      ctx.font = `italic 900 ${isPort ? 22 : 30}px Impact, "Arial Black", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#09060f';
      ctx.strokeText(pp.text, 0, 0);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, 0, 0);
      ctx.restore();
    });

    // Screen-edge warning glow at extreme tension!
    if (tension > 0.45 && !clashState.finishing) {
      const wg = ctx.createRadialGradient(cw * 0.5, ch * 0.5, Math.min(cw, ch) * 0.25, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.7);
      wg.addColorStop(0, 'rgba(0,0,0,0)');
      wg.addColorStop(1, clashState.balance > 0.5 ? 'rgba(255,190,46,0.42)' : 'rgba(239,68,68,0.48)');
      ctx.fillStyle = wg;
      ctx.fillRect(-30, -30, cw + 60, ch + 60);
    }

    // Impact opening white-hot manga flash (0..0.28s) & winner supernova blast flash!
    if (t < 0.28) {
      ctx.fillStyle = `rgba(255, 255, 255, ${(1 - t / 0.28) * 0.85})`;
      ctx.fillRect(-30, -30, cw + 60, ch + 60);
    }
    if (clashState.finishing && clashState.finishT < 0.75) {
      const fp = clashState.finishT / 0.75;
      const fa = fp < 0.2 ? fp / 0.2 : Math.max(0, 1 - (fp - 0.2) / 0.8);
      ctx.fillStyle = `rgba(255, 250, 224, ${fa * 0.88})`;
      ctx.fillRect(-30, -30, cw + 60, ch + 60);
    }

    ctx.restore();
  }

  function spawnClashBurst(x, y, col, count, bigRing = false) {
    if (!clashState) return;
    if (bigRing) {
      clashState.rings.push({ x, y, r: 24, vr: 620, color: col, lw: 10, life: 0.45, maxLife: 0.45 });
      clashState.rings.push({ x, y, r: 14, vr: 900, color: '#ffffff', lw: 6, life: 0.34, maxLife: 0.34 });
    }
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 220 + Math.random() * 520;
      clashState.sparks.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: 4 + Math.random() * 5,
        color: i % 3 === 0 ? '#ffffff' : col,
        life: 0.28 + Math.random() * 0.25,
        maxLife: 0.53,
      });
    }
  }

  function updateSuperClash(dt) {
    if (!clashState) return;
    clashState.elapsed += dt;
    clashState.tapShake = Math.max(0, clashState.tapShake - dt * 4.5);

    const cv = document.getElementById('clash-canvas');
    const cw = cv ? (cv.getBoundingClientRect().width || 390) : 390;
    const ch = cv ? (cv.getBoundingClientRect().height || 664) : 664;
    const isPort = ch > cw;
    const beamY = ch * (isPort ? 0.44 : 0.47);
    const leftX = cw * (isPort ? 0.19 : 0.15);
    const rightX = cw * (isPort ? 0.81 : 0.85);
    const coreX = leftX + (rightX - leftX) * Math.max(0, Math.min(1, clashState.balance));

    // Ambient sparks & periodic shockwave rings during struggle
    if (Math.random() < (clashState.finishing ? 0.95 : 0.65)) {
      spawnClashBurst(coreX, beamY, Math.random() < 0.5 ? '#ffe066' : '#7aefff', clashState.finishing ? 5 : 2, false);
    }
    clashState.rings = clashState.rings.filter((rk) => { rk.life -= dt; rk.r += rk.vr * dt; return rk.life > 0; });
    clashState.sparks = clashState.sparks.filter((pt) => { pt.life -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vx *= 0.96; pt.vy *= 0.96; return pt.life > 0; });
    clashState.pops = clashState.pops.filter((pp) => { pp.life -= dt; pp.y -= 78 * dt; return pp.life > 0; });

    if (clashState.finishing) {
      clashState.finishT += dt;
      renderSuperClashCanvas();
      if (clashState.finishT >= 1.12) finalizeSuperClash();
      return;
    }

    clashState.timeLeft = Math.max(0, clashState.timeLeft - dt);
    clashState.balance = Math.max(0, clashState.balance - clashState.cpuRate * dt);
    syncClashUI();
    renderSuperClashCanvas();
    if (clashState.balance <= 0) resolveSuperClash(false);
    else if (clashState.timeLeft <= 0) resolveSuperClash(clashState.balance >= 0.5);
  }

  function startSuperClash(p1, p2) {
    if (clashState) return;
    audio.sfxClash();
    audio.sfxSuper();
    audio.sfxBoom();
    match.superFlash = 0;
    match.projectiles = match.projectiles.filter((pr) => !isSuperProj(pr));
    clashState = {
      p1,
      p2,
      balance: 0.5, // 1.0 = P1 wins, 0.0 = P2 wins
      taps: 0,
      timeLeft: 4.5,
      cpuRate: state.cpuIdx === 2 ? 0.30 : state.cpuIdx === 1 ? 0.22 : 0.15,
      elapsed: 0,
      tapShake: 0.85,
      rings: [],
      sparks: [],
      pops: [],
      finishing: false,
      finishT: 0,
      p1Won: false,
      resolved: false,
    };
    const ov = document.getElementById('super-clash-overlay');
    if (ov) {
      ov.classList.remove('hidden', 'is-finishing');
      const fb = document.getElementById('clash-finish-banner');
      if (fb) fb.classList.add('hidden');
      document.getElementById('clash-p1-name').textContent = p1.def.name;
      document.getElementById('clash-p2-name').textContent = p2.def.name;
      syncClashUI();
      renderSuperClashCanvas();
    }
  }

  function syncClashUI() {
    if (!clashState) return;
    const pct = Math.max(0, Math.min(100, Math.round(clashState.balance * 100)));
    const b1 = document.getElementById('clash-bar-p1');
    const b2 = document.getElementById('clash-bar-p2');
    const core = document.getElementById('clash-core');
    const tEl = document.getElementById('clash-timer');
    const tapsEl = document.getElementById('clash-taps');
    if (b1) b1.style.width = `${pct}%`;
    if (b2) b2.style.width = `${100 - pct}%`;
    if (core) core.style.left = `${pct}%`;
    if (tEl) tEl.textContent = `${clashState.timeLeft.toFixed(1)}s`;
    if (tapsEl) tapsEl.textContent = `×${clashState.taps}`;
  }

  function mashSuperClash() {
    if (!clashState || clashState.resolved || clashState.finishing) return;
    clashState.taps += 1;
    clashState.balance = Math.min(1, clashState.balance + 0.068);
    clashState.tapShake = 1;
    audio.tone(420 + Math.min(540, clashState.taps * 28), 820, 0.06, 'sawtooth', 0.09);

    const cv = document.getElementById('clash-canvas');
    const cw = cv ? (cv.getBoundingClientRect().width || 390) : 390;
    const ch = cv ? (cv.getBoundingClientRect().height || 664) : 664;
    const isPort = ch > cw;
    const beamY = ch * (isPort ? 0.44 : 0.47);
    const leftX = cw * (isPort ? 0.19 : 0.15);
    const rightX = cw * (isPort ? 0.81 : 0.85);
    const coreX = leftX + (rightX - leftX) * clashState.balance;
    spawnClashBurst(coreX, beamY, clashState.p1.def.accent2 || '#ffe066', 14, true);
    const hypes = ['¡MÁS!', '¡TOMA!', '¡FUERZA!', '¡ARDE!', '¡EMPÚJALO!', '¡BOOM!'];
    clashState.pops.push({
      x: coreX + (Math.random() - 0.5) * 90,
      y: beamY - 40 - Math.random() * 55,
      text: clashState.taps % 3 === 0 ? hypes[Math.floor(Math.random() * hypes.length)] : '+1',
      color: clashState.taps % 2 === 0 ? '#ffe066' : '#ffffff',
      rot: (Math.random() - 0.5) * 0.28,
      life: 0.42,
      maxLife: 0.42,
    });

    const btn = document.getElementById('btn-clash-mash');
    if (btn) {
      btn.classList.remove('is-hit');
      void btn.offsetWidth;
      btn.classList.add('is-hit');
      setTimeout(() => btn.classList.remove('is-hit'), 70);
    }
    syncClashUI();
    if (clashState.balance >= 1) resolveSuperClash(true);
  }

  function resolveSuperClash(p1Won) {
    if (!clashState || clashState.resolved || clashState.finishing) return;
    clashState.finishing = true;
    clashState.finishT = 0;
    clashState.p1Won = !!p1Won;
    audio.sfxBoom();
    audio.sfxKo();
    const cv = document.getElementById('clash-canvas');
    const cw = cv ? (cv.getBoundingClientRect().width || 390) : 390;
    const ch = cv ? (cv.getBoundingClientRect().height || 664) : 664;
    spawnClashBurst(cw * 0.5, ch * 0.46, p1Won ? '#ffe066' : '#ef4444', 44, true);
    const ov = document.getElementById('super-clash-overlay');
    if (ov) ov.classList.add('is-finishing');
    const fb = document.getElementById('clash-finish-banner');
    if (fb) {
      fb.textContent = p1Won ? '⚡ ¡¡VICTORIA ABSOLUTA!! ⚡' : '💥 ¡¡SUPERADO!! 💥';
      fb.classList.toggle('is-lose', !p1Won);
      fb.classList.remove('hidden');
    }
  }

  function finalizeSuperClash() {
    if (!clashState || clashState.resolved) return;
    const p1Won = clashState.p1Won;
    clashState.resolved = true;
    const ov = document.getElementById('super-clash-overlay');
    if (ov) ov.classList.add('hidden', 'is-finishing');
    const fb = document.getElementById('clash-finish-banner');
    if (fb) fb.classList.add('hidden');
    const [p1, p2] = match.fighters;
    const winner = p1Won ? p1 : p2;
    const loser = p1Won ? p2 : p1;
    audio.sfxBoom();
    match.hitstop = 0.16;
    match.shake = 28;
    winner.super = Math.min(100, winner.super + 25);
    winner.state = 'idle';
    const finalDmg = Math.max(220, Math.round(320 * winner.def.dmgScale / loser.def.defScale));
    loser.hp = Math.max(0, loser.hp - finalDmg);
    loser.vx = Math.sign(loser.x - winner.x || winner.facing) * 720;
    loser.vy = -510;
    loser.y = Math.min(loser.y, FLOOR_Y - 6);
    loser.state = 'knock';
    loser.stateTimer = 1.05;
    loser.knockBounces = 1;
    loser.flashTimer = 0.25;
    spawnBurst((p1.x + p2.x) * 0.5, FLOOR_Y - 120, p1Won ? '#ffe066' : '#5ce8ff', 42, 480, 'spark');
    addPopup(W * 0.5, FLOOR_Y - 270, p1Won ? '⚡ ¡CHOQUE GANADO! ⚡' : '💥 ¡CHOQUE PERDIDO! 💥', p1Won ? '#ffe066' : '#ef4444', 44);
    addPopup(loser.x, loser.y - 210, `-${finalDmg}`, '#fff', 36);
    if (loser.hp <= 0) triggerKO(winner, loser);
    clashState = null;
  }

  function triggerSuper(f) {
    const opp = match.fighters[f.side === 0 ? 1 : 0];
    // Counter-clash if opposing fighter is ALREADY flashing a Super!
    if (match.superFlash > 0 && match.superOwner !== f.side) {
      if (state.mode !== 'training') f.super = 0;
      startSuperClash(match.fighters[0], match.fighters[1]);
      return;
    }
    // Fair chance for CPU to trigger counter-Super CLASH when player fires a Super and CPU has meter!
    if (state.mode !== 'versus' && f.side === 0 && opp && opp.super >= 100) {
      const clashChance = state.cpuIdx === 2 ? 0.72 : state.cpuIdx === 1 ? 0.52 : 0.35;
      if (Math.random() < clashChance) {
        if (state.mode !== 'training') { f.super = 0; opp.super = 0; }
        startSuperClash(f, opp);
        return;
      }
    }
    if (state.mode !== 'training') f.super = 0;
    f.state = 'super';
    match.superFlash = SUPER_FLASH_DURATION;
    match.superBanner = f.def.superName.toUpperCase();
    match.superOwner = f.side;
    match.shake = 16;
    audio.sfxSuper();

    if (f.def.id === 'enrico') {
      f.bottleGlow = 1.5;
      f.move = { kind: 'enrico_super', dur: 0.85, spawned: false };
      f.stateTimer = 0.85;
    } else if (f.def.id === 'nathan') {
      f.move = { kind: 'nathan_super', dur: 0.88, spawned: false };
      f.stateTimer = 0.88;
    } else if (f.def.id === 'manu') {
      f.move = { kind: 'manu_super', dur: 0.82, spawned: false };
      f.stateTimer = 0.82;
    } else if (f.def.id === 'sergio') {
      f.headScale = 2.6;
      f.targetHeadScale = 3.25;
      f.move = { kind: 'sergio_super', dur: 1.05, activeStart: 0.14, activeEnd: 0.9, range: 215, dmg: 280, knock: 580, pop: -520, gain: 0, multiHits: 0 };
      f.stateTimer = 1.05;
      f.vx = 0;
    } else if (f.def.id === 'mark') {
      f.move = { kind: 'mark_super', dur: 0.9, spawned: false };
      f.stateTimer = 0.9;
    } else if (f.def.id === 'driss') {
      f.move = { kind: 'driss_super', dur: 0.86, spawned: false };
      f.stateTimer = 0.86;
    } else if (f.def.id === 'jose') {
      f.move = { kind: 'jose_super', dur: 0.92, spawned: false };
      f.stateTimer = 0.92;
    } else if (f.def.id === 'nick') {
      f.move = { kind: 'nick_super', dur: 0.94, spawned: false };
      f.stateTimer = 0.94;
    } else if (f.def.id === 'andrea') {
      f.move = { kind: 'andrea_super', dur: 0.92, spawned: false };
      f.stateTimer = 0.92;
    } else if (f.def.id === 'vanessa') {
      f.move = { kind: 'vanessa_super', dur: 0.95, spawned: false };
      f.stateTimer = 0.95;
    } else if (f.def.id === 'matt') {
      f.move = { kind: 'matt_super', dur: 0.94, spawned: false };
      f.stateTimer = 0.94;
    } else if (f.def.id === 'davide') {
      f.move = { kind: 'davide_super', dur: 0.94, spawned: false };
      f.stateTimer = 0.94;
    } else if (f.def.id === 'blas') {
      f.move = { kind: 'blas_super', dur: 0.95, spawned: false };
      f.stateTimer = 0.95;
    } else if (f.def.id === 'jose_almacen') {
      f.move = { kind: 'ja_super', dur: 0.95, spawned: false };
      f.stateTimer = 0.95;
    }
  }

  // === APPLY DAMAGE ===
  function applyHit(attacker, defender, dmg, knockX, popY, superGain = 10, hitX = null, hitY = null, isUnblockable = false, hitHeight = 'mid') {
    if (match.roundPhase !== 'fight') return;
    const fx = hitX ?? (attacker.x + defender.x) / 2;
    const fy = hitY ?? defender.y - 115;

    // Low kick (Barrido) against a CROUCHING rival does ZERO damage — functions as low block!
    const defInp = (state.mode !== 'versus' && defender.side === 1) ? null : getPlayerInput(defender.side);
    const isCrouching =
      defender.y >= FLOOR_Y - 14 &&
      !['knock', 'hit', 'attack', 'special', 'super'].includes(defender.state) &&
      (defender.state === 'crouch' || (defInp && (defInp.down || defInp.aimLow)));

    if (hitHeight === 'low' && isCrouching && !isUnblockable) {
      defender.state = 'crouch';
      defender.lowBlockFlash = 0.30;
      defender.vx = Math.sign(defender.x - attacker.x || attacker.facing) * knockX * 0.30;
      defender.super = Math.min(100, defender.super + 7);
      match.hitstop = 0.055;
      match.shake = Math.max(match.shake, 5);
      audio.sfxBlock();
      spawnBurst(fx, FLOOR_Y - 40, '#38bdf8', 14, 220, 'spark');
      addPopup(defender.x, defender.y - 165, '🛡️ ¡BLOQ. BAJO!', '#38bdf8', 24);
      return;
    }

    const isBlocking =
      defender.state === 'block' || (defender.y >= FLOOR_Y - 14 && isHoldingBack(defender));

    if (isBlocking && defender.state !== 'knock') {
      // Blocking a Super attack heavily reduces damage (chip 32% = blocks 68%!)
      const rawChip = isUnblockable ? dmg * 0.32 : dmg * 0.16;
      const chip = Math.max(
        isUnblockable ? 14 : 4,
        Math.round((rawChip * attacker.def.dmgScale) / defender.def.defScale)
      );
      defender.hp = Math.max(1, defender.hp - chip);
      defender.vx = Math.sign(defender.x - attacker.x || attacker.facing) * knockX * (isUnblockable ? 0.65 : 0.45);
      defender.state = 'block';
      defender.stateTimer = isUnblockable ? 0.24 : 0.16;
      attacker.super = Math.min(100, attacker.super + superGain * 0.5);
      defender.super = Math.min(100, defender.super + (isUnblockable ? 10 : 5));
      match.hitstop = isUnblockable ? 0.065 : 0.04;
      match.shake = Math.max(match.shake, isUnblockable ? 9 : 4);
      audio.sfxBlock();
      spawnBurst(fx, fy, isUnblockable ? '#fde047' : '#aeefff', isUnblockable ? 16 : 8, isUnblockable ? 250 : 170);
      addPopup(
        fx,
        fy - 44,
        isUnblockable ? `🛡️ -${chip} (BLOQ.)` : `🛡️ ¡BLOQUEO!`,
        isUnblockable ? '#fde047' : '#9bf6ff',
        isUnblockable ? 21 : 18
      );
      return;
    }

    const finalDmg = Math.max(18, Math.round((dmg * attacker.def.dmgScale) / defender.def.defScale));
    defender.hp = Math.max(0, defender.hp - finalDmg);
    defender.flashTimer = 0.12;
    defender.vx = Math.sign(defender.x - attacker.x || attacker.facing) * knockX;
    if (popY < 0) {
      defender.vy = popY;
      defender.y = Math.min(defender.y, FLOOR_Y - 4);
      defender.state = 'knock';
      defender.stateTimer = popY <= -300 ? 0.92 : 0.56;
      defender.knockBounces = popY <= -300 ? 1 : 0;
    } else {
      defender.state = 'hit';
      defender.stateTimer = 0.24;
    }

    attacker.super = Math.min(100, attacker.super + superGain);
    defender.super = Math.min(100, defender.super + Math.min(14, Math.round(finalDmg * 0.08)));

    attacker.comboCount++;
    attacker.comboDmg += finalDmg;
    attacker.comboTimer = 1.65;
    attacker.totalHits++;
    attacker.totalDmg += finalDmg;
    attacker.maxCombo = Math.max(attacker.maxCombo, attacker.comboCount);

    match.hitstop = finalDmg >= 120 ? 0.085 : 0.048;
    match.shake = Math.max(match.shake, finalDmg >= 150 ? 15 : finalDmg >= 100 ? 10 : 6);
    spawnBurst(fx, fy, attacker.def.accent, finalDmg >= 120 ? 22 : 12, finalDmg >= 120 ? 340 : 230);
    addPopup(fx, fy - 32, `-${finalDmg}`, finalDmg >= 120 ? '#ff5400' : '#ffe066', finalDmg >= 120 ? 30 : 22);

    if (defender.hp <= 0) {
      if (state.mode === 'training') {
        defender.hp = defender.maxHp;
        defender.trailHp = defender.maxHp;
        addPopup(defender.x, defender.y - 200, 'DOJO: RECARGADO', '#38e57d', 22);
      } else {
        triggerKO(attacker, defender);
      }
    }
  }

  function triggerKO(winner, loser) {
    match.roundPhase = 'ko';
    match.phaseTimer = 2.35;
    match.bannerText = '¡K.O.!';
    match.bannerSub = `${winner.def.name} SE LLEVA LA RONDA`;
    match.shake = 18;
    match.hitstop = 0.14;
    loser.state = 'knock';
    loser.vy = -520;
    loser.vx = -winner.facing * 360;
    winner.wins++;
    winner.state = 'victory';
    winner.stateTimer = 3.0;
    audio.sfxKo();
    spawnBurst(loser.x, loser.y - 100, '#ffbe2e', 30, 420);
    updateHud();
  }

  // === INPUT HELPERS ===
  function getPlayerInput(side) {
    if (side === 0) {
      return {
        left: keys.has('KeyA'),
        right: keys.has('KeyD'),
        up: keys.has('KeyW'),
        down: keys.has('KeyS'),
        aimHigh: keys.has('AimHigh'),
        aimLow: keys.has('AimLow'),
        punch: justPressed.has('KeyF'),
        kick: justPressed.has('KeyG'),
        sp1: justPressed.has('KeyH'),
        block: keys.has('KeyE'),
        super: justPressed.has('KeyR'),
      };
    }
    return {
      left: keys.has('ArrowLeft'),
      right: keys.has('ArrowRight'),
      up: keys.has('ArrowUp'),
      down: keys.has('ArrowDown'),
      punch: justPressed.has('KeyJ'),
      kick: justPressed.has('KeyK'),
      sp1: justPressed.has('KeyL'),
      block: keys.has('KeyU'),
      super: justPressed.has('KeyI'),
    };
  }

  function isHoldingBack(f) {
    if (state.mode !== 'versus' && f.side === 1) return f.aiAction === 'block';
    const inp = getPlayerInput(f.side);
    return inp.block || (f.facing === 1 && inp.left) || (f.facing === -1 && inp.right);
  }

  // Gamepad polling
  const prevPadButtons = {};
  function pollGamepads() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (let p = 0; p < Math.min(2, pads.length); p++) {
      const gp = pads[p];
      if (!gp) continue;
      els.btnPad.textContent = '🎮 MANDO OK';
      els.btnPad.classList.add('tb-btn-on');
      if (state.screen !== 'fight' || state.paused) continue;
      if (p === 1 && state.mode !== 'versus') continue;
      const prefix = p === 0 ? ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyF', 'KeyG', 'KeyH', 'KeyE', 'KeyR'] : ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyJ', 'KeyK', 'KeyL', 'KeyU', 'KeyI'];
      const ax = gp.axes[0] || 0;
      const ay = gp.axes[1] || 0;
      const held = [ax < -0.35 || gp.buttons[14]?.pressed, ax > 0.35 || gp.buttons[15]?.pressed, ay < -0.45 || gp.buttons[12]?.pressed, ay > 0.45 || gp.buttons[13]?.pressed];
      held.forEach((on, idx) => (on ? keys.add(prefix[idx]) : keys.delete(prefix[idx])));
      [0, 1, 2, 3, 5].forEach((bIdx, i) => {
        const down = !!gp.buttons[bIdx]?.pressed;
        const k = `${p}_${bIdx}`;
        if (i === 3) {
          if (down) keys.add(prefix[7]);
          else if (prevPadButtons[k]) keys.delete(prefix[7]);
        }
        if (down && !prevPadButtons[k]) justPressed.add(prefix[4 + i]);
        prevPadButtons[k] = down;
      });
    }
  }

  // === CPU AI ===
  function updateAI(f, opp, dt) {
    if (state.mode === 'training') {
      f.aiAction = 'idle';
      return { left: false, right: false, up: false, down: false, punch: false, kick: false, sp1: false, block: false, super: false };
    }
    const diff = state.cpuIdx; // 0=Fácil, 1=Normal, 2=Pro
    const dist = Math.abs(opp.x - f.x);
    const out = { left: false, right: false, up: false, down: false, punch: false, kick: false, sp1: false, block: false, super: false };

    f.aiTimer -= dt;
    if (f.aiTimer <= 0) {
      f.aiTimer = [0.68, 0.30, 0.16][diff] * (0.75 + Math.random() * 0.6);
      const r = Math.random();
      if (f.super >= 100 && dist < 520 && r < [0.12, 0.38, 0.64][diff]) {
        f.aiAction = 'super';
      } else if ((opp.state === 'attack' || opp.state === 'special') && dist < 175 && r < [0.10, 0.32, 0.56][diff]) {
        f.aiAction = 'block';
      } else if (dist > 280) {
        if (r < [0.16, 0.36, 0.54][diff] && f.spCooldown <= 0) f.aiAction = 'sp1';
        else if (diff === 0 && r > 0.76) f.aiAction = 'idle';
        else f.aiAction = 'approach';
      } else if (dist > 145) {
        if (diff === 0 && r > 0.70) f.aiAction = 'retreat';
        else if (r < 0.38) f.aiAction = 'approach';
        else if (r < [0.46, 0.54, 0.60][diff] && f.spCooldown <= 0) f.aiAction = 'sp1';
        else if (r < 0.72) f.aiAction = 'kick';
        else if (r < 0.85) f.aiAction = 'jump_in';
        else f.aiAction = 'retreat';
      } else {
        if (diff === 0 && r < 0.30) f.aiAction = 'idle';
        else if (r < [0.50, 0.36, 0.34][diff]) f.aiAction = 'punch';
        else if (r < [0.66, 0.62, 0.60][diff]) f.aiAction = 'kick';
        else if (r < [0.74, 0.76, 0.78][diff] && f.spCooldown <= 0) f.aiAction = 'sp1';
        else if (r < 0.88) f.aiAction = 'retreat';
        else f.aiAction = 'block';
      }
    }

    const dirToOpp = Math.sign(opp.x - f.x);
    if (f.aiAction === 'approach') {
      if (dirToOpp > 0) out.right = true; else out.left = true;
    } else if (f.aiAction === 'retreat') {
      if (dirToOpp > 0) out.left = true; else out.right = true;
    } else if (f.aiAction === 'block') {
      out.block = true;
    } else if (f.aiAction === 'jump_in') {
      out.up = true;
      if (dirToOpp > 0) out.right = true; else out.left = true;
      f.aiAction = 'kick';
    } else if (['punch', 'kick', 'sp1', 'super'].includes(f.aiAction)) {
      out[f.aiAction] = true;
      f.aiAction = 'idle';
    }
    return out;
  }

  // === UPDATE MATCH ===
  function updateMatch(dt) {
    if (!match || state.paused) return;

    if (clashState && !clashState.resolved) {
      updateSuperClash(dt);
      return;
    }

    if (match.superFlash > 0) {
      // Allow opponent to counter-clash with their own SUPER mid-flash!
      const counterSide = match.superOwner === 0 ? 1 : 0;
      const counterF = match.fighters[counterSide];
      if (counterF && (counterF.super >= 100 || state.mode === 'training')) {
        const cInp = state.mode !== 'versus' && counterSide === 1 ? null : getPlayerInput(counterSide);
        if (cInp && cInp.super) {
          triggerSuper(counterF);
          return;
        }
      }
      match.superFlash = Math.max(0, match.superFlash - dt);
      if (match.superFlash > 0.16) {
        updateParticles(dt * 0.35);
        return;
      }
    }

    if (match.hitstop > 0) {
      match.hitstop = Math.max(0, match.hitstop - dt);
      match.shake *= 0.9;
      return;
    }

    match.shake = Math.max(0, match.shake - dt * 36);

    // Round phase timer
    if (match.roundPhase === 'intro') {
      match.phaseTimer -= dt;
      if (match.phaseTimer < 0.55) {
        match.bannerText = '¡LUCHA!';
        match.bannerSub = '';
      }
      if (match.phaseTimer <= 0) {
        match.roundPhase = 'fight';
        match.bannerText = '';
      }
    } else if (match.roundPhase === 'fight') {
      if (state.mode !== 'training') {
        match.timer = Math.max(0, match.timer - dt);
        if (match.timer <= 0) {
          const [a, b] = match.fighters;
          if (a.hp >= b.hp) triggerKO(a, b);
          else triggerKO(b, a);
        }
      }
    } else if (match.roundPhase === 'ko') {
      match.phaseTimer -= dt;
      if (match.phaseTimer <= 0) {
        const [a, b] = match.fighters;
        if (a.wins >= 2 || b.wins >= 2) {
          match.roundPhase = 'done';
          showVictory(a.wins >= 2 ? a : b, a.wins >= 2 ? b : a);
        } else {
          startNextRound();
        }
      }
    }

    // Update puddles (Nathan's sweat puddles!)
    match.puddles = match.puddles.filter((p) => {
      p.life -= dt;
      return p.life > 0;
    });

    // Update fighters
    const [p1, p2] = match.fighters;
    [p1, p2].forEach((f) => {
      const opp = f.side === 0 ? p2 : p1;
      f.animTime += dt;
      f.flashTimer = Math.max(0, f.flashTimer - dt);
      f.lowBlockFlash = Math.max(0, (f.lowBlockFlash || 0) - dt);
      f.landTimer = Math.max(0, (f.landTimer || 0) - dt);
      f.getupTimer = Math.max(0, (f.getupTimer || 0) - dt);
      f.bottleGlow = Math.max(0, f.bottleGlow - dt);
      f.spCooldown = Math.max(0, f.spCooldown - dt);
      f.spDenyTimer = Math.max(0, f.spDenyTimer - dt);
      f.headScale += (f.targetHeadScale - f.headScale) * Math.min(1, dt * 11);

      // Trail HP bar decay
      if (f.trailHp > f.hp) {
        f.trailHp = Math.max(f.hp, f.trailHp - dt * 260);
      } else {
        f.trailHp = f.hp;
      }

      // Combo decay
      if (f.comboTimer > 0) {
        f.comboTimer -= dt;
        if (f.comboTimer <= 0) {
          f.comboCount = 0;
          f.comboDmg = 0;
        }
      }

      // Training auto-refill
      if (state.mode === 'training' && match.roundPhase === 'fight') {
        f.super = Math.min(100, f.super + dt * 18);
        if (f.side === 1 && f.state === 'idle' && f.hp < f.maxHp) {
          f.hp = Math.min(f.maxHp, f.hp + dt * 240);
        }
      }

      // Puddle slip check
      let slowMult = 1;
      for (const pud of match.puddles) {
        if (pud.owner !== f.side && f.y >= FLOOR_Y - 2 && Math.abs(f.x - pud.x) < pud.w * 0.5) {
          slowMult = 0.58;
          f.puddleSlow = 0.25;
        }
      }
      f.puddleSlow = Math.max(0, f.puddleSlow - dt);

      // Face opponent when idle/walking
      if (['idle', 'walk', 'crouch', 'block', 'land'].includes(f.state) && match.roundPhase === 'fight') {
        f.facing = opp.x >= f.x ? 1 : -1;
      }

      const inp =
        state.mode !== 'versus' && f.side === 1 ? updateAI(f, opp, dt) : getPlayerInput(f.side);

      if (match.roundPhase === 'fight') {
        if (['attack', 'special', 'super'].includes(f.state)) {
          f.stateTimer -= dt;
          handleActiveMove(f, opp, dt);
          if (f.stateTimer <= 0) {
            f.state = f.y < FLOOR_Y ? 'jump' : 'idle';
            f.move = null;
            f.targetHeadScale = 1;
          }
        } else if (f.state === 'hit' || f.state === 'knock') {
          f.stateTimer -= dt;
          f.vx *= Math.pow(0.08, dt);
          if (f.stateTimer <= 0 && f.y >= FLOOR_Y - 2) {
            if (f.state === 'knock') {
              f.state = 'getup';
              f.getupTimer = 0.28;
            } else {
              f.state = 'idle';
            }
          }
        } else if (f.state === 'getup') {
          f.vx *= Math.pow(0.08, dt);
          if (f.getupTimer <= 0) f.state = 'idle';
        } else if (f.state === 'land' && f.landTimer > 0 && !inp.punch && !inp.kick && !inp.sp1 && !inp.super && !inp.up) {
          f.vx *= Math.pow(0.06, dt);
        } else if (f.state === 'block') {
          f.stateTimer = Math.max(0, f.stateTimer - dt);
          f.vx *= Math.pow(0.08, dt);
          if (f.stateTimer <= 0 && !inp.block && f.y >= FLOOR_Y - 2) {
            f.state = 'idle';
          }
        } else {
          // Actions
          if (inp.super && (f.super >= 100 || state.mode === 'training')) startAttack(f, 'super');
          else if (inp.block && f.y >= FLOOR_Y - 2) {
            f.vx = 0;
            f.state = 'block';
            f.stateTimer = 0;
          }
          else if (inp.sp1) startAttack(f, 'sp1');
          else if (inp.punch) startAttack(f, (inp.up || inp.aimHigh) ? 'punch_high' : (inp.down || inp.aimLow) ? 'punch_low' : 'punch');
          else if (inp.kick) startAttack(f, (inp.up || inp.aimHigh) ? 'kick_high' : (inp.down || inp.aimLow) ? 'kick_low' : 'kick');
          else {
            const moveDir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
            if (f.y >= FLOOR_Y - 2) {
              if (inp.up) {
                f.vy = JUMP_VEL;
                f.vx = moveDir * f.def.speed * 1.05 * slowMult;
                f.state = 'jump';
                audio.sfxJump();
                spawnDust(f.x, FLOOR_Y, -moveDir);
              } else if (inp.down) {
                f.vx = 0;
                f.state = 'crouch';
              } else if (moveDir !== 0) {
                const holdingBack = moveDir === -f.facing;
                const oppThreat = (opp && (opp.state === 'attack' || opp.state === 'special' || opp.state === 'super') && Math.abs(opp.x - f.x) < 260) ||
                  match.projectiles.some((pr) => pr.owner !== f.side && Math.abs(pr.x - f.x) < 340);
                if (holdingBack && oppThreat) {
                  f.vx = moveDir * f.def.speed * 0.25 * slowMult;
                  f.state = 'block';
                  f.stateTimer = 0.1;
                } else {
                  f.vx = moveDir * f.def.speed * slowMult;
                  f.state = 'walk';
                }
              } else {
                f.vx *= Math.pow(0.01, dt);
                f.state = 'idle';
              }
            } else {
              // Slight air steering
              f.vx += moveDir * 420 * dt;
              f.vx = Math.max(-440, Math.min(440, f.vx));
            }
          }
        }
      } else {
        f.vx *= Math.pow(0.04, dt);
      }

      // Physics integration
      f.x += f.vx * dt;
      f.vy += GRAVITY * dt;
      f.y += f.vy * dt;
      if (f.y >= FLOOR_Y) {
        if (f.state === 'knock' && f.knockBounces > 0 && f.vy > 200) {
          f.y = FLOOR_Y - 2;
          f.vy = -215;
          f.vx *= 0.65;
          f.knockBounces -= 1;
          match.shake = Math.max(match.shake, 11);
          spawnDust(f.x, FLOOR_Y, 0);
          spawnBurst(f.x, FLOOR_Y - 10, '#e5e7eb', 10, 210, 'spark');
          audio.sfxPunch();
        } else {
          if (f.vy > 260) spawnDust(f.x, FLOOR_Y, 0);
          f.y = FLOOR_Y;
          f.vy = 0;
          if (f.state === 'jump') {
            f.state = 'land';
            f.landTimer = 0.13;
          }
        }
      }

      // Stage bounds (keep fighters inside visible mobile portrait crop too!)
      const isNarrowPortrait = window.innerWidth <= 720 && window.innerHeight > window.innerWidth;
      const lb = isNarrowPortrait ? 235 : STAGE_LEFT;
      const rb = isNarrowPortrait ? W - 235 : STAGE_RIGHT;
      f.x = Math.max(lb, Math.min(rb, f.x));
    });

    // Pushbox separation
    const minSep = 86;
    const dx = p2.x - p1.x;
    if (Math.abs(dx) < minSep && Math.abs(p1.y - p2.y) < 120) {
      const isNarrowPortrait = window.innerWidth <= 720 && window.innerHeight > window.innerWidth;
      const lb = isNarrowPortrait ? 235 : STAGE_LEFT;
      const rb = isNarrowPortrait ? W - 235 : STAGE_RIGHT;
      const push = (minSep - Math.abs(dx)) * 0.5;
      const sign = dx >= 0 ? 1 : -1;
      p1.x = Math.max(lb, p1.x - sign * push);
      p2.x = Math.min(rb, p2.x + sign * push);
    }

    // Update projectiles
    updateProjectiles(dt);
    updateParticles(dt);
    updateHud();
  }

  function handleActiveMove(f, opp, dt) {
    const m = f.move;
    if (!m) return;
    const elapsed = m.dur - f.stateTimer;

    // Melee hit checks
    if (m.activeStart !== undefined && elapsed >= m.activeStart && elapsed <= m.activeEnd) {
      if (m.kind === 'sergio_super') {
        // Giant charging headbutt across entire screen!
        f.vx = f.facing * 880;
        if (Math.random() < 0.55) spawnBurst(f.x + f.facing * 60, f.y - 115, '#ffbe2e', 3, 220);
        if (Math.abs(opp.x - f.x) < m.range && Math.abs(opp.y - f.y) < 150 && m.multiHits < 3 && Math.floor((elapsed - m.activeStart) / 0.16) >= m.multiHits) {
          m.multiHits++;
          audio.sfxBoom();
          applyHit(f, opp, 95, 360, -280, 0, opp.x, opp.y - 125, m.multiHits === 1);
          addPopup(f.x, f.y - 280, m.multiHits === 3 ? '¡¡CRÁNEO GIGANTE!!' : '¡BOOOOM!', '#ffe066', 32);
        }
      } else if (!f.moveHitDone) {
        const reach = m.range + (m.kind === 'sergio_sp1' ? 35 : 0);
        const dirOk = (opp.x - f.x) * f.facing >= -25;
        if (dirOk && Math.abs(opp.x - f.x) <= reach && Math.abs(opp.y - f.y) <= 125) {
          f.moveHitDone = true;
          // Special vs Special melee COUNTER / CLASH!
          if (f.state === 'special' && opp.state === 'special') {
            const mx = (f.x + opp.x) * 0.5;
            const my = Math.min(f.y, opp.y) - 125;
            audio.sfxClash();
            match.hitstop = 0.12;
            match.shake = 12;
            f.vx = -f.facing * 320;
            opp.vx = f.facing * 320;
            f.super = Math.min(100, f.super + 10);
            opp.super = Math.min(100, opp.super + 10);
            spawnBurst(mx, my, '#fde047', 22, 340, 'spark');
            spawnBurst(mx, my, '#38bdf8', 14, 280, 'spark');
            addPopup(mx, my - 46, '⚡ ¡COUNTER! ⚡', '#fde047', 36);
            return;
          }
          if (m.kind === 'sergio_sp1') audio.sfxBoom();
          const eff = window.FighterRig?.getEffectors ? window.FighterRig.getEffectors(f) : null;
          const isKickMove = m.kind === 'kick' || m.kind === 'kick_high' || m.kind === 'kick_low' || m.kind === 'nathan_sp2';
          const isPunchMove = m.kind === 'punch' || m.kind === 'punch_high' || m.kind === 'punch_low';
          const tipPt = eff ? (isKickMove ? eff.footFront : isPunchMove ? eff.handFront : null) : null;
          const hitYPos = tipPt ? tipPt.y : (opp.y + (m.hitYOff ?? -120));
          const hx = tipPt ? (tipPt.x * 0.65 + opp.x * 0.35) : ((f.x + opp.x) / 2);
          if (m.kind === 'kick_high') {
            audio.sfxBoom();
            spawnBurst(hx, hitYPos, '#ffe066', 18, 320, 'spark');
            addPopup(hx, hitYPos - 42, '¡PATADA ALTA!', '#ffe066', 26);
          } else if (m.kind === 'kick_low') {
            spawnDust(opp.x, FLOOR_Y, f.facing);
            spawnBurst(hx, FLOOR_Y - 22, '#38bdf8', 16, 280, 'spark');
            addPopup(hx, opp.y - 148, '¡BARRIDO!', '#38bdf8', 26);
          } else if (m.kind === 'punch_high') {
            spawnBurst(hx, hitYPos, '#fde047', 14, 280, 'spark');
            addPopup(hx, hitYPos - 36, '¡GANCHO ALTO!', '#fde047', 24);
          } else if (m.kind === 'punch_low') {
            spawnBurst(hx, hitYPos, '#f97316', 10, 220, 'spark');
            addPopup(hx, opp.y - 135, '¡GOLPE BAJO!', '#fdba74', 22);
          }
          const hitH = m.kind === 'kick_low' ? 'low' : (m.kind === 'kick_high' || m.kind === 'punch_high') ? 'high' : 'mid';
          applyHit(f, opp, m.dmg, m.knock, m.pop, m.gain, hx, hitYPos, false, hitH);
        }
      }
    }

    // Low sweep dust trail & decelerate lunges
    if (m.kind === 'kick_low' && elapsed >= m.activeStart && elapsed <= m.activeEnd && Math.random() < 0.65) {
      spawnDust(f.x + f.facing * 54, FLOOR_Y, f.facing);
    }
    if (m.kind === 'kick_low') {
      f.vx *= Math.pow(0.18, dt);
    }
    if (m.kind === 'enrico_sp2' || m.kind === 'nathan_sp2' || m.kind === 'sergio_sp1' || m.kind === 'mark_sp2') {
      f.vx *= Math.pow(0.25, dt);
    }

    // Projectile spawners
    if (m.kind === 'enrico_sp1' && !m.spawned && elapsed >= 0.11) {
      m.spawned = true;
      match.projectiles.push({
        type: 'grappa',
        owner: f.side,
        x: f.x + f.facing * 64,
        y: f.y - 122,
        vx: f.facing * 720,
        vy: 0,
        r: 26,
        dmg: 96,
        knock: 290,
        pop: -160,
        life: 1.7,
        rot: 0,
      });
    } else if (m.kind === 'nathan_sp1' && !m.spawned && elapsed >= 0.09) {
      m.spawned = true;
      match.projectiles.push({
        type: 'sweat',
        owner: f.side,
        x: f.x + f.facing * 62,
        y: f.y - 118,
        vx: f.facing * 840,
        vy: 0,
        r: 28,
        dmg: 88,
        knock: 260,
        pop: -140,
        life: 1.4,
        rot: 0,
      });
    } else if (m.kind === 'manu_sp1' && !m.spawned && elapsed >= 0.1) {
      m.spawned = true;
      match.projectiles.push({
        type: 'phone',
        owner: f.side,
        x: f.x + f.facing * 56,
        y: f.y - 130,
        vx: f.facing * 690,
        vy: -160,
        gravity: 540,
        r: 24,
        dmg: 92,
        knock: 250,
        pop: -160,
        life: 1.8,
        rot: 0,
      });
    } else if (m.kind === 'manu_sp2') {
      const targetCount = elapsed >= 0.28 ? 3 : elapsed >= 0.18 ? 2 : elapsed >= 0.08 ? 1 : 0;
      while (m.spawnedCount < targetCount) {
        const i = m.spawnedCount++;
        audio.sfxSpecial('manu');
        match.projectiles.push({
          type: 'phone',
          owner: f.side,
          x: f.x + f.facing * 54,
          y: f.y - 120 - i * 16,
          vx: f.facing * (600 + i * 95),
          vy: -120 - i * 120,
          gravity: 660,
          r: 22,
          dmg: 54,
          knock: 180,
          pop: -110,
          life: 2.0,
          rot: i * 1.1,
        });
      }
    } else if (m.kind === 'sergio_sp2' && !m.spawned && elapsed >= 0.16) {
      m.spawned = true;
      audio.sfxBoom();
      match.shake = Math.max(match.shake, 9);
      match.projectiles.push({
        type: 'shockwave',
        owner: f.side,
        x: f.x + f.facing * 70,
        y: FLOOR_Y - 72,
        vx: f.facing * 640,
        vy: 0,
        r: 48,
        dmg: 108,
        knock: 340,
        pop: -280,
        life: 1.6,
        rot: 0,
      });
    } else if (m.kind === 'enrico_super' && !m.spawned && elapsed >= 0.24) {
      m.spawned = true;
      audio.sfxBoom();
      match.shake = 16;
      match.projectiles.push({
        type: 'grappa_super',
        owner: f.side,
        x: f.x + f.facing * 95,
        y: FLOOR_Y - 125,
        vx: f.facing * 860,
        vy: 0,
        r: 72,
        dmg: 280,
        knock: 560,
        pop: -490,
        life: 1.8,
        rot: 0,
        unblockable: true,
      });
    } else if (m.kind === 'nathan_super' && !m.spawned && elapsed >= 0.22) {
      m.spawned = true;
      audio.sfxBoom();
      match.shake = 16;
      match.puddles.push({ x: W * 0.5, w: 680, life: 5.5, owner: f.side });
      match.projectiles.push({
        type: 'sweat_super',
        owner: f.side,
        x: f.x + f.facing * 90,
        y: FLOOR_Y - 125,
        vx: f.facing * 980,
        vy: 0,
        r: 82,
        dmg: 265,
        knock: 600,
        pop: -460,
        life: 1.4,
        rot: 0,
        unblockable: true,
      });
    } else if (m.kind === 'manu_super' && !m.spawned && elapsed >= 0.22) {
      m.spawned = true;
      audio.sfxBoom();
      match.shake = 14;
      match.projectiles.push({
        type: 'pineapple_super',
        owner: f.side,
        x: f.x + f.facing * 75,
        y: f.y - 165,
        vx: f.facing * 690,
        vy: -240,
        gravity: 680,
        r: 68,
        dmg: 285,
        knock: 560,
        pop: -520,
        life: 2.0,
        rot: 0,
        unblockable: true,
      });
    } else if (m.kind === 'mark_sp1' && !m.spawned && elapsed >= 0.11) {
      m.spawned = true;
      match.projectiles.push({
        type: 'iqos',
        owner: f.side,
        x: f.x + f.facing * 64,
        y: f.y - 124,
        vx: f.facing * 760,
        vy: 0,
        r: 30,
        dmg: 94,
        knock: 270,
        pop: -150,
        life: 1.6,
        rot: 0,
      });
    } else if (m.kind === 'mark_super' && !m.spawned && elapsed >= 0.22) {
      m.spawned = true;
      audio.sfxBoom();
      match.shake = 18;
      spawnBurst(f.x + f.facing * 50, f.y - 120, '#ffffff', 16, 260, 'dust');
      spawnBurst(f.x + f.facing * 50, f.y - 120, '#0039a6', 12, 260, 'confetti');
      spawnBurst(f.x + f.facing * 50, f.y - 120, '#d52b1e', 12, 260, 'confetti');
      match.projectiles.push({
        type: 'sukka_super',
        owner: f.side,
        x: f.x + f.facing * 98,
        y: FLOOR_Y - 122,
        vx: f.facing * 900,
        vy: 0,
        r: 82,
        dmg: 290,
        knock: 600,
        pop: -520,
        life: 1.7,
        rot: 0,
        unblockable: true,
      });
    } else if (m.kind === 'driss_sp1' && !m.spawned && elapsed >= 0.1) {
      m.spawned = true;
      match.projectiles.push({
        type: 'glass',
        owner: f.side,
        x: f.x + f.facing * 60,
        y: f.y - 130,
        vx: f.facing * 720,
        vy: -130,
        gravity: 480,
        r: 25,
        dmg: 92,
        knock: 260,
        pop: -160,
        life: 1.8,
        rot: 0,
      });
    } else if (m.kind === 'driss_sp2') {
      const targetCount = elapsed >= 0.28 ? 3 : elapsed >= 0.18 ? 2 : elapsed >= 0.08 ? 1 : 0;
      while (m.spawnedCount < targetCount) {
        const i = m.spawnedCount++;
        audio.sfxSpecial('driss');
        match.projectiles.push({
          type: 'glass',
          owner: f.side,
          x: f.x + f.facing * 56,
          y: f.y - 122 - i * 16,
          vx: f.facing * (610 + i * 95),
          vy: -110 - i * 115,
          gravity: 640,
          r: 23,
          dmg: 56,
          knock: 190,
          pop: -120,
          life: 2.0,
          rot: i * 1.2,
        });
      }
    } else if (m.kind === 'driss_super' && !m.spawned && elapsed >= 0.22) {
      m.spawned = true;
      audio.sfxBoom();
      match.shake = 18;
      spawnBurst(f.x + f.facing * 60, f.y - 130, '#c1272d', 16, 260, 'confetti');
      spawnBurst(f.x + f.facing * 60, f.y - 130, '#006233', 16, 260, 'confetti');
      match.projectiles.push({
        type: 'tamara_super',
        owner: f.side,
        x: f.x + f.facing * 88,
        y: f.y - 155,
        vx: f.facing * 720,
        vy: -195,
        gravity: 560,
        r: 72,
        dmg: 292,
        knock: 580,
        pop: -520,
        life: 2.1,
        rot: 0,
        unblockable: true,
      });
    } else if (m.kind === 'jose_sp1' && !m.spawned && elapsed >= 0.1) {
      m.spawned = true;
      const themes = [
        { col: '#ffe066', col2: '#ff007f', glow: 'rgba(255, 190, 46, 0.6)' },
        { col: '#00f5d4', col2: '#9b5de5', glow: 'rgba(0, 245, 212, 0.55)' },
        { col: '#ff70a6', col2: '#ffbe2e', glow: 'rgba(255, 112, 166, 0.58)' },
      ];
      const th = themes[Math.floor(Math.random() * themes.length)];
      spawnBurst(f.x + f.facing * 56, f.y - 138, th.col, 10, 180, 'spark');
      match.projectiles.push({
        type: 'tripeo',
        owner: f.side,
        x: f.x + f.facing * 72,
        y: f.y - 136,
        vx: f.facing * 740,
        vy: 0,
        gravity: 0,
        r: 38,
        dmg: 94,
        knock: 270,
        pop: -140,
        life: 1.9,
        rot: 0,
        col: th.col,
        col2: th.col2,
        glow: th.glow,
      });
    } else if (m.kind === 'jose_super' && !m.spawned && elapsed >= 0.2) {
      m.spawned = true;
      audio.sfxBoom();
      match.shake = 22;
      spawnDust(f.x + f.facing * 40, FLOOR_Y, -f.facing);
      spawnBurst(f.x + f.facing * 70, f.y - 125, '#ffffff', 22, 320, 'spark');
      spawnBurst(f.x + f.facing * 70, f.y - 125, '#ffbe2e', 18, 300, 'confetti');
      addPopup(f.x + f.facing * 60, f.y - 235, '¡¡CABALLO BLANCO!!', '#fff9db', 34);
      match.projectiles.push({
        type: 'caballo_super',
        owner: f.side,
        x: f.x + f.facing * 120,
        y: FLOOR_Y - 118,
        vx: f.facing * 860,
        vy: 0,
        gravity: 0,
        r: 92,
        dmg: 310,
        knock: 660,
        pop: -540,
        life: 2.2,
        rot: 0,
        unblockable: true,
      });
    } else if (m.kind === 'nick_sp1' && !m.spawned && elapsed >= 0.1) {
      m.spawned = true;
      spawnBurst(f.x + f.facing * 56, f.y - 146, '#f472b6', 14, 210, 'spark');
      spawnBurst(f.x + f.facing * 56, f.y - 146, '#fde047', 10, 180, 'spark');
      match.projectiles.push({
        type: 'nick_song',
        owner: f.side,
        x: f.x + f.facing * 72,
        y: f.y - 146,
        vx: f.facing * 650,
        vy: 0,
        gravity: 0,
        r: 44,
        dmg: 94,
        knock: 260,
        pop: -160,
        life: 1.9,
        rot: 0,
      });
    } else if (m.kind === 'nick_super' && !m.spawned && elapsed >= 0.2) {
      m.spawned = true;
      audio.sfxBoom();
      audio.sfxSpecial('nick');
      match.shake = 18;
      spawnDust(f.x + f.facing * 40, FLOOR_Y, -f.facing);
      spawnBurst(f.x + f.facing * 62, f.y - 180, '#f472b6', 20, 320, 'confetti');
      spawnBurst(f.x + f.facing * 62, f.y - 180, '#fde047', 18, 280, 'spark');
      addPopup(f.x + f.facing * 60, f.y - 236, '¡¡BANDEJA VOLADORA!!', '#fde047', 38);
      match.projectiles.push({
        type: 'nick_tray_super',
        owner: f.side,
        x: f.x + f.facing * 82,
        y: f.y - 178,
        vx: f.facing * 740,
        vy: -165,
        gravity: 460,
        r: 80,
        dmg: 290,
        knock: 640,
        pop: -520,
        life: 2.3,
        rot: 0,
        unblockable: true,
      });
      // Twin bonus flying cocktail glasses orbiting the hurled tray!
      [-260, -90].forEach((vy0, idx) => {
        match.projectiles.push({
          type: 'glass',
          owner: f.side,
          x: f.x + f.facing * 68,
          y: f.y - 190,
          vx: f.facing * (610 + idx * 140),
          vy: vy0,
          gravity: 520,
          r: 24,
          dmg: 48,
          knock: 210,
          pop: -140,
          life: 1.8,
          rot: 0,
        });
      });
    } else if (m.kind === 'andrea_sp1' && !m.spawned && elapsed >= 0.1) {
      m.spawned = true;
      spawnBurst(f.x + f.facing * 56, f.y - 135, '#a3e635', 8, 170, 'spark');
      spawnBurst(f.x + f.facing * 56, f.y - 135, '#facc15', 8, 160, 'drop');
      match.projectiles.push({
        type: 'oil_bottle',
        owner: f.side,
        x: f.x + f.facing * 64,
        y: f.y - 134,
        vx: f.facing * 700,
        vy: -140,
        gravity: 480,
        r: 28,
        dmg: 96,
        knock: 280,
        pop: -170,
        life: 1.9,
        rot: 0,
      });
    } else if (m.kind === 'andrea_super' && !m.spawned && elapsed >= 0.2) {
      m.spawned = true;
      audio.sfxBoom();
      match.shake = 18;
      spawnDust(f.x + f.facing * 40, FLOOR_Y, -f.facing);
      spawnBurst(f.x + f.facing * 60, f.y - 140, '#e5b880', 18, 280, 'confetti');
      spawnBurst(f.x + f.facing * 60, f.y - 140, '#facc15', 14, 260, 'spark');
      addPopup(f.x + f.facing * 60, f.y - 230, '¡¡VAYA PAQUETE!!', '#facc15', 36);
      match.projectiles.push({
        type: 'paquete_super',
        owner: f.side,
        x: f.x + f.facing * 88,
        y: f.y - 160,
        vx: f.facing * 700,
        vy: -195,
        gravity: 560,
        r: 76,
        dmg: 300,
        knock: 620,
        pop: -540,
        life: 2.2,
        rot: 0,
        unblockable: true,
      });
    } else if (m.kind === 'vanessa_sp1' && !m.spawned && elapsed >= 0.1) {
      m.spawned = true;
      spawnBurst(f.x + f.facing * 56, f.y - 140, '#facc15', 14, 210, 'spark');
      match.projectiles.push({
        type: 'dg_harmony',
        owner: f.side,
        x: f.x + f.facing * 72,
        y: f.y - 138,
        vx: f.facing * 740,
        vy: 0,
        gravity: 0,
        r: 38,
        dmg: 102,
        knock: 290,
        pop: -140,
        life: 1.9,
        rot: 0,
      });
    } else if (m.kind === 'vanessa_super' && !m.spawned && elapsed >= 0.22) {
      m.spawned = true;
      audio.sfxBoom();
      match.shake = 22;
      spawnBurst(f.x + f.facing * 72, f.y - 140, '#facc15', 28, 360, 'confetti');
      spawnBurst(f.x + f.facing * 72, f.y - 140, '#fffbeb', 22, 340, 'spark');
      addPopup(f.x + f.facing * 60, f.y - 242, '¡¡ARMONIZACIÓN D&G!!', '#fde047', 36);
      match.projectiles.push({
        type: 'dg_super',
        owner: f.side,
        x: f.x + f.facing * 105,
        y: f.y - 140,
        vx: f.facing * 820,
        vy: 0,
        gravity: 0,
        r: 90,
        dmg: 325,
        knock: 660,
        pop: -540,
        life: 2.2,
        rot: 0,
        unblockable: true,
      });
    } else if (m.kind === 'matt_sp1' && !m.spawned && elapsed >= 0.1) {
      m.spawned = true;
      spawnBurst(f.x + f.facing * 54, f.y - 135, '#38bdf8', 12, 190, 'spark');
      match.projectiles.push({
        type: 'vinyl',
        owner: f.side,
        x: f.x + f.facing * 72,
        y: f.y - 132,
        vx: f.facing * 720,
        vy: 0,
        gravity: 0,
        r: 32,
        dmg: 92,
        knock: 270,
        pop: -130,
        life: 1.9,
        rot: 0,
      });
    } else if (m.kind === 'matt_super' && !m.spawned && elapsed >= 0.22) {
      m.spawned = true;
      audio.sfxBoom();
      match.shake = 22;
      spawnBurst(f.x + f.facing * 70, f.y - 140, '#38bdf8', 28, 360, 'drop');
      spawnBurst(f.x + f.facing * 70, f.y - 140, '#e0f2fe', 20, 320, 'spark');
      match.puddles.push({ x: f.x + f.facing * 160, w: 220, life: 5.5, owner: f.side });
      addPopup(f.x + f.facing * 60, f.y - 242, '¡¡¿ME DAS UNA AGÜINCHI?!!', '#38bdf8', 32);
      match.projectiles.push({
        type: 'aguinchi',
        owner: f.side,
        x: f.x + f.facing * 105,
        y: f.y - 132,
        vx: f.facing * 790,
        vy: 0,
        gravity: 0,
        r: 86,
        dmg: 300,
        knock: 640,
        pop: -520,
        life: 2.2,
        rot: 0,
        unblockable: true,
      });
      // Trailing bonus vinyl record!
      match.projectiles.push({
        type: 'vinyl',
        owner: f.side,
        x: f.x + f.facing * 24,
        y: f.y - 190,
        vx: f.facing * 880,
        vy: 0,
        gravity: 0,
        r: 28,
        dmg: 52,
        knock: 180,
        pop: -140,
        life: 2.2,
        rot: 0,
      });
    } else if (m.kind === 'davide_sp1' && !m.spawned && elapsed >= 0.1) {
      m.spawned = true;
      spawnBurst(f.x + f.facing * 54, f.y - 135, '#facc15', 12, 200, 'confetti');
      match.projectiles.push({
        type: 'invoice',
        owner: f.side,
        x: f.x + f.facing * 72,
        y: f.y - 136,
        vx: f.facing * 740,
        vy: 0,
        gravity: 0,
        r: 34,
        dmg: 96,
        knock: 280,
        pop: -140,
        life: 1.9,
        rot: 0,
      });
    } else if (m.kind === 'davide_super' && !m.spawned && elapsed >= 0.22) {
      m.spawned = true;
      audio.sfxBoom();
      match.shake = 22;
      spawnBurst(f.x + f.facing * 70, f.y - 130, '#facc15', 26, 360, 'confetti');
      spawnBurst(f.x + f.facing * 70, f.y - 130, '#dc2626', 18, 300, 'spark');
      addPopup(f.x + f.facing * 60, f.y - 242, '¡¡GALOPE €999 · DE TOMAR!!', '#fde047', 34);
      match.projectiles.push({
        type: 'davide_horse',
        owner: f.side,
        x: f.x + f.facing * 120,
        y: f.y - 118,
        vx: f.facing * 830,
        vy: 0,
        gravity: 0,
        r: 92,
        dmg: 310,
        knock: 660,
        pop: -540,
        life: 2.2,
        rot: 0,
        unblockable: true,
      });
      match.projectiles.push({
        type: 'invoice',
        owner: f.side,
        x: f.x + f.facing * 40,
        y: f.y - 210,
        vx: f.facing * 900,
        vy: 0,
        gravity: 0,
        r: 30,
        dmg: 50,
        knock: 160,
        pop: -120,
        life: 2.2,
        rot: 0,
      });
    } else if (m.kind === 'blas_sp1' && !m.spawned && elapsed >= 0.1) {
      m.spawned = true;
      audio.sfxLaser();
      spawnBurst(f.x + f.facing * 56, f.y - 135, '#38bdf8', 12, 220, 'spark');
      match.projectiles.push({
        type: 'diapo',
        owner: f.side,
        x: f.x + f.facing * 74,
        y: f.y - 138,
        vx: f.facing * 760,
        vy: 0,
        gravity: 0,
        r: 36,
        dmg: 102,
        knock: 295,
        pop: -150,
        life: 1.9,
        rot: 0,
      });
    } else if (m.kind === 'blas_super' && !m.spawned && elapsed >= 0.22) {
      m.spawned = true;
      audio.sfxStamp();
      audio.sfxBoom();
      match.shake = 22;
      spawnBurst(f.x + f.facing * 72, f.y - 135, '#38bdf8', 26, 360, 'spark');
      spawnBurst(f.x + f.facing * 72, f.y - 135, '#ef4444', 18, 300, 'confetti');
      addPopup(f.x + f.facing * 60, f.y - 246, '¡¡ES IMPERDONABLE!!', '#fde047', 34);
      match.projectiles.push({
        type: 'blas_super_diapo',
        owner: f.side,
        x: f.x + f.facing * 124,
        y: f.y - 128,
        vx: f.facing * 820,
        vy: 0,
        gravity: 0,
        r: 96,
        dmg: 325,
        knock: 680,
        pop: -540,
        life: 2.25,
        rot: 0,
        unblockable: true,
      });
      match.projectiles.push({
        type: 'diapo',
        owner: f.side,
        x: f.x + f.facing * 42,
        y: f.y - 216,
        vx: f.facing * 920,
        vy: 0,
        gravity: 0,
        r: 32,
        dmg: 54,
        knock: 170,
        pop: -120,
        life: 2.25,
        rot: 0,
      });
    } else if (m.kind === 'ja_sp1' && !m.spawned && elapsed >= 0.1) {
      m.spawned = true;
      audio.sfxThrow();
      spawnBurst(f.x + f.facing * 56, f.y - 135, '#facc15', 10, 200, 'spark');
      match.projectiles.push({
        type: 'bolsa',
        owner: f.side,
        x: f.x + f.facing * 68,
        y: f.y - 135,
        vx: f.facing * 700,
        vy: -110,
        gravity: 260,
        r: 28,
        dmg: 86,
        knock: 260,
        pop: -130,
        life: 1.9,
        rot: 0,
      });
    } else if (m.kind === 'ja_super' && !m.spawned && elapsed >= 0.22) {
      m.spawned = true;
      audio.sfxBoom();
      match.shake = 20;
      spawnBurst(f.x + f.facing * 72, f.y - 135, '#facc15', 22, 340, 'confetti');
      addPopup(f.x + f.facing * 60, f.y - 246, '¡¡NO LAS COJAS MÁS!!', '#fde047', 34);
      match.projectiles.push({
        type: 'bolsa_super',
        owner: f.side,
        x: f.x + f.facing * 120,
        y: f.y - 130,
        vx: f.facing * 780,
        vy: 0,
        gravity: 0,
        r: 86,
        dmg: 285,
        knock: 640,
        pop: -490,
        life: 2.2,
        rot: 0,
        unblockable: true,
      });
      match.projectiles.push({
        type: 'bolsa',
        owner: f.side,
        x: f.x + f.facing * 42,
        y: f.y - 216,
        vx: f.facing * 880,
        vy: -30,
        gravity: 110,
        r: 26,
        dmg: 48,
        knock: 150,
        pop: -110,
        life: 2.1,
        rot: 0,
      });
    }
  }

  const isSuperProj = (pr) => !!pr.unblockable || pr.type.includes('super') || pr.type === 'aguinchi' || pr.type === 'davide_horse' || pr.type === 'blas_super_diapo' || pr.type === 'bolsa_super' || pr.type === 'nick_tray_super';

  function updateProjectiles(dt) {
    // 1. Special vs Special Projectile CLASH / COUNTER!
    const deadSet = new Set();
    for (let i = 0; i < match.projectiles.length; i++) {
      const a = match.projectiles[i];
      if (deadSet.has(i)) continue;
      for (let j = i + 1; j < match.projectiles.length; j++) {
        const b = match.projectiles[j];
        if (deadSet.has(j) || a.owner === b.owner) continue;
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < (a.r || 28) + (b.r || 28) + 14) {
          const aSup = isSuperProj(a);
          const bSup = isSuperProj(b);
          const mx = (a.x + b.x) * 0.5;
          const my = (a.y + b.y) * 0.5;
          if (aSup && !bSup) {
            deadSet.add(j);
            spawnBurst(mx, my, '#fde047', 18, 300, 'spark');
            addPopup(mx, my - 46, '¡ARRASADO!', '#ff9f1c', 30);
          } else if (bSup && !aSup) {
            deadSet.add(i);
            spawnBurst(mx, my, '#fde047', 18, 300, 'spark');
            addPopup(mx, my - 46, '¡ARRASADO!', '#ff9f1c', 30);
            break;
          } else if (aSup && bSup) {
            deadSet.add(i);
            deadSet.add(j);
            startSuperClash(match.fighters[0], match.fighters[1]);
            break;
          } else {
            // Equal clash! Both cancel each other out with a juicy COUNTER explosion!
            deadSet.add(i);
            deadSet.add(j);
            audio.sfxClash();
            match.hitstop = 0.12;
            match.shake = 13;
            match.fighters[0].super = Math.min(100, match.fighters[0].super + 10);
            match.fighters[1].super = Math.min(100, match.fighters[1].super + 10);
            spawnBurst(mx, my, '#fde047', 26, 360, 'spark');
            spawnBurst(mx, my, '#38bdf8', 18, 300, 'spark');
            spawnBurst(mx, my, '#ffffff', 12, 240, 'confetti');
            addPopup(mx, my - 56, '⚡ ¡COUNTER! ⚡', '#fde047', 38);
            break;
          }
        }
      }
    }
    if (deadSet.size > 0) {
      match.projectiles = match.projectiles.filter((_, idx) => !deadSet.has(idx));
    }

    match.projectiles = match.projectiles.filter((pr) => {
      pr.life -= dt;
      pr.x += pr.vx * dt;
      pr.vy += (pr.gravity || 0) * dt;
      pr.y += pr.vy * dt;
      pr.rot += dt * (pr.type === 'phone' || pr.type === 'glass' || pr.type === 'oil_bottle' ? 16 : pr.type === 'pineapple_super' || pr.type === 'tamara_super' || pr.type === 'paquete_super' || pr.type === 'nick_tray_super' ? 9 : 0);

      // Bounce pineapple / tamara / paquete / phones / glasses / oil bottles off floor
      if (pr.type !== 'caballo_super' && pr.type !== 'tripeo' && pr.type !== 'dg_harmony' && pr.type !== 'dg_super' && pr.type !== 'nick_song' && pr.y > FLOOR_Y - pr.r * 0.6) {
        if (pr.type === 'pineapple_super' || pr.type === 'tamara_super' || pr.type === 'paquete_super' || pr.type === 'nick_tray_super') {
          spawnBurst(pr.x, FLOOR_Y - 40, pr.type === 'tamara_super' ? '#006233' : pr.type === 'paquete_super' ? '#d8a66b' : '#ffe066', 24, 380, 'confetti');
          if (pr.type === 'tamara_super') spawnBurst(pr.x, FLOOR_Y - 40, '#c1272d', 20, 360, 'confetti');
          if (pr.type === 'paquete_super') spawnBurst(pr.x, FLOOR_Y - 40, '#facc15', 20, 360, 'confetti');
          if (pr.type === 'nick_tray_super') { spawnBurst(pr.x, FLOOR_Y - 40, '#f472b6', 24, 420, 'confetti'); spawnBurst(pr.x, FLOOR_Y - 40, '#e2e8f0', 20, 380, 'spark'); }
          audio.sfxBoom();
          match.shake = 18;
          return false;
        }
        pr.y = FLOOR_Y - pr.r * 0.6;
        pr.vy *= -0.58;
      }

      // Trail sparks
      if (Math.random() < (pr.type === 'caballo_super' || pr.type === 'paquete_super' || pr.type === 'dg_super' || pr.type === 'nick_tray_super' ? 0.92 : 0.65)) {
        const rusCols = ['#ffffff', '#0039a6', '#d52b1e'];
        const morCols = ['#c1272d', '#006233', '#ffe066'];
        const pkgCols = ['#e5b880', '#facc15', '#dc2626'];
        const col =
          pr.type.includes('grappa')
            ? '#ff9f1c'
            : pr.type.includes('sweat')
            ? '#00e5ff'
            : pr.type === 'pineapple_super'
            ? '#ffe066'
            : pr.type === 'shockwave'
            ? '#c084fc'
            : pr.type === 'iqos'
            ? '#e0f2fe'
            : pr.type === 'glass'
            ? '#a5f3fc'
            : pr.type === 'oil_bottle'
            ? (Math.random() < 0.6 ? '#facc15' : '#84cc16')
            : pr.type === 'paquete_super'
            ? pkgCols[Math.floor(Math.random() * 3)]
            : pr.type === 'dg_harmony' || pr.type === 'dg_super'
            ? (Math.random() < 0.6 ? '#facc15' : '#fffbeb')
            : pr.type === 'nick_song' || pr.type === 'nick_tray_super'
            ? (Math.random() < 0.5 ? '#f472b6' : '#fde047')
            : pr.type === 'tripeo'
            ? pr.col || '#ffe066'
            : pr.type === 'caballo_super'
            ? (Math.random() < 0.55 ? '#ffffff' : '#ffbe2e')
            : pr.type === 'tamara_super'
            ? morCols[Math.floor(Math.random() * 3)]
            : pr.type === 'sukka_super'
            ? rusCols[Math.floor(Math.random() * 3)]
            : '#fff3b0';
        match.particles.push({
          x: pr.x + (pr.type === 'caballo_super' ? -Math.sign(pr.vx) * 60 : 0),
          y: pr.y + (pr.type === 'caballo_super' ? 68 + Math.random() * 24 : (Math.random() - 0.5) * pr.r * 0.8),
          vx: -pr.vx * 0.08 + (Math.random() - 0.5) * 40,
          vy: (Math.random() - 0.5) * (pr.type === 'caballo_super' || pr.type === 'dg_super' ? 120 : 60),
          r: pr.type.includes('super') ? 9 : pr.type === 'iqos' ? 7 : pr.type === 'tripeo' || pr.type === 'dg_harmony' ? 6 : 4,
          color: col,
          life: pr.type === 'caballo_super' || pr.type === 'dg_super' ? 0.34 : 0.24,
          maxLife: pr.type === 'caballo_super' || pr.type === 'dg_super' ? 0.34 : 0.24,
          gravity: 0,
          shape: pr.type.includes('sweat') || pr.type === 'glass' || pr.type === 'oil_bottle' ? 'drop' : pr.type === 'sukka_super' || pr.type === 'tamara_super' || pr.type === 'paquete_super' || pr.type === 'dg_super' || pr.type === 'nick_tray_super' ? 'confetti' : 'spark',
        });
      }

      // Hit check
      const opp = match.fighters[1 - pr.owner];
      const att = match.fighters[pr.owner];
      if (
        Math.abs(pr.x - opp.x) < pr.r + 42 &&
        pr.y > opp.y - 210 &&
        pr.y < opp.y + 15
      ) {
        if (!isSuperProj(pr) && opp.state === 'special') {
          audio.sfxClash();
          match.hitstop = 0.1;
          match.shake = 11;
          opp.super = Math.min(100, opp.super + 12);
          spawnBurst(pr.x, pr.y, '#fde047', 22, 320, 'spark');
          spawnBurst(pr.x, pr.y, '#38bdf8', 14, 260, 'spark');
          addPopup(pr.x, pr.y - 58, '⚡ ¡COUNTER! ⚡', '#fde047', 34);
          return false;
        }
        if (pr.type === 'pineapple_super') {
          audio.sfxBoom();
          spawnBurst(pr.x, pr.y, '#ffe066', 34, 460, 'confetti');
          spawnBurst(pr.x, pr.y, '#22c55e', 16, 360, 'spark');
          addPopup(pr.x, pr.y - 70, '¡¡PIÑAZO!!', '#ffe066', 36);
        } else if (pr.type === 'grappa_super') {
          audio.sfxBoom();
          spawnBurst(pr.x, pr.y, '#ff5400', 34, 460);
          addPopup(pr.x, pr.y - 70, '¡¡FLAMBEADO!!', '#ffbe2e', 34);
        } else if (pr.type === 'sweat_super') {
          audio.sfxBoom();
          spawnBurst(pr.x, pr.y, '#00e5ff', 36, 460, 'drop');
          addPopup(pr.x, pr.y - 70, '¡¡EMPAPADO!!', '#00e5ff', 34);
        } else if (pr.type === 'sukka_super') {
          audio.sfxBoom();
          spawnBurst(pr.x, pr.y, '#ffffff', 20, 440, 'confetti');
          spawnBurst(pr.x, pr.y, '#0039a6', 20, 440, 'confetti');
          spawnBurst(pr.x, pr.y, '#d52b1e', 20, 440, 'confetti');
          addPopup(pr.x, pr.y - 80, '¡¡SUKKA!!', '#ffffff', 42);
        } else if (pr.type === 'glass') {
          spawnBurst(pr.x, pr.y, '#e0fbff', 14, 290, 'spark');
        } else if (pr.type === 'oil_bottle') {
          spawnBurst(pr.x, pr.y, '#facc15', 16, 310, 'drop');
          spawnBurst(pr.x, pr.y, '#84cc16', 12, 290, 'spark');
          addPopup(pr.x, pr.y - 54, '¡BOTELLA ROTA!', '#a3e635', 26);
        } else if (pr.type === 'nick_song') {
          spawnBurst(pr.x, pr.y, '#f472b6', 16, 300, 'spark');
          spawnBurst(pr.x, pr.y, '#fde047', 12, 260, 'spark');
          addPopup(pr.x, pr.y - 58, '♪ ¡DIME LA VERDAD! ♪', '#f472b6', 28);
        } else if (pr.type === 'nick_tray_super') {
          audio.sfxBoom();
          spawnBurst(pr.x, pr.y, '#e2e8f0', 26, 520, 'spark');
          spawnBurst(pr.x, pr.y, '#f472b6', 28, 500, 'confetti');
          spawnBurst(pr.x, pr.y, '#fde047', 22, 460, 'confetti');
          match.shake = 26;
          addPopup(pr.x, pr.y - 96, '¡¡BANDEJA VOLADORA!!', '#fde047', 44);
        } else if (pr.type === 'paquete_super') {
          audio.sfxBoom();
          spawnBurst(pr.x, pr.y, '#e5b880', 30, 520, 'confetti');
          spawnBurst(pr.x, pr.y, '#facc15', 24, 480, 'confetti');
          spawnBurst(pr.x, pr.y, '#dc2626', 18, 440, 'spark');
          match.shake = 24;
          addPopup(pr.x, pr.y - 96, '¡¡VAYA PAQUETE!!', '#facc15', 44);
        } else if (pr.type === 'dg_harmony') {
          spawnBurst(pr.x, pr.y, '#facc15', 18, 320, 'spark');
          spawnBurst(pr.x, pr.y, '#fffbeb', 12, 260, 'spark');
          addPopup(pr.x, pr.y - 56, '¡ARMONIZACIÓN!', '#fde047', 28);
        } else if (pr.type === 'dg_super') {
          audio.sfxBoom();
          spawnBurst(pr.x, pr.y, '#facc15', 36, 540, 'confetti');
          spawnBurst(pr.x, pr.y, '#fffbeb', 28, 500, 'spark');
          match.shake = 26;
          addPopup(pr.x, pr.y - 96, '¡¡ARMONIZACIÓN D&G!!', '#fde047', 44);
        } else if (pr.type === 'tamara_super') {
          audio.sfxBoom();
          spawnBurst(pr.x, pr.y, '#c1272d', 22, 460, 'confetti');
          spawnBurst(pr.x, pr.y, '#006233', 22, 460, 'confetti');
          spawnBurst(pr.x, pr.y, '#d97706', 18, 420, 'spark');
          addPopup(pr.x, pr.y - 80, '¡¡TAMARAS!!', '#ffe066', 42);
        } else if (pr.type === 'tripeo') {
          spawnBurst(pr.x, pr.y, pr.col || '#ffe066', 14, 300, 'spark');
          addPopup(pr.x, pr.y - 54, '¡TRIPEO!', pr.col || '#ffe066', 28);
        } else if (pr.type === 'caballo_super') {
          audio.sfxBoom();
          spawnBurst(pr.x, pr.y, '#ffffff', 30, 520, 'spark');
          spawnBurst(pr.x, pr.y, '#ffbe2e', 28, 480, 'confetti');
          match.shake = 24;
          addPopup(pr.x, pr.y - 92, '¡¡CABALLO BLANCO!!', '#fff9db', 44);
        }
        applyHit(att, opp, pr.dmg, pr.knock, pr.pop, pr.type.includes('super') ? 0 : 12, pr.x, pr.y, !!pr.unblockable);
        return false;
      }

      return pr.life > 0 && pr.x > -240 && pr.x < W + 240;
    });
  }

  function updateParticles(dt) {
    match.particles = match.particles.filter((p) => {
      p.life -= dt;
      p.x += p.vx * dt;
      p.vy += (p.gravity || 0) * dt;
      p.y += p.vy * dt;
      return p.life > 0;
    });
    match.popups = match.popups.filter((po) => {
      po.life -= dt;
      po.y += po.vy * dt;
      po.vy *= 0.94;
      return po.life > 0;
    });
    match.ambientDust.forEach((d) => {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.x > W + 10) d.x = -10;
      if (d.y < 10) d.y = FLOOR_Y - 50;
      if (d.y > FLOOR_Y - 20) d.y = 30;
    });
  }

  function showVictory(winner, loser, skipEpilogue = false) {
    const isStory = state.mode === 'story';
    const isCampaign = state.mode === 'campaign';
    const p1Won = winner.side === 0;
    if (isStory && p1Won && !skipEpilogue && state.storyIdx + 1 >= state.storyLadder.length) {
      showStoryEpilogue(winner, loser.def, () => showVictory(winner, loser, true));
      return;
    }
    if (isCampaign && p1Won && !skipEpilogue) {
      state.campaignStats.wins++;
      state.campaignStats.totalHits += winner.totalHits;
      state.campaignStats.totalDmg += winner.totalDmg;
      state.campaignStats.maxCombo = Math.max(state.campaignStats.maxCombo, winner.maxCombo);
      const nextIdx = state.campaignIdx + 1;
      if (loser.def.id === 'jose_almacen' && CAMPAIGN_ENEMIES[nextIdx]?.id === 'matt') {
        const matt = CAMPAIGN_ENEMIES[nextIdx];
        showCampaignOutro(winner, loser.def, () => {
          state.campaignIdx = nextIdx;
          state.stageIdx = matt.stageIdx ?? 0;
          state.cpuIdx = matt.cpuLevel ?? 0;
          if (els.lblCpu) els.lblCpu.textContent = CPU_LEVELS[state.cpuIdx];
          applyStageBackdrops();
          startMattCutscene(winner.def, matt, showVsIntro);
        });
        return;
      }
      if (loser.def.id === 'matt' && CAMPAIGN_ENEMIES[nextIdx]?.id === 'davide') {
        const davide = CAMPAIGN_ENEMIES[nextIdx];
        startMattToDavideCutscene(winner.def, loser.def, davide, () => {
          state.campaignIdx = nextIdx;
          state.stageIdx = davide.stageIdx ?? 1;
          state.cpuIdx = davide.cpuLevel ?? 1;
          if (els.lblCpu) els.lblCpu.textContent = CPU_LEVELS[state.cpuIdx];
          applyStageBackdrops();
          showVsIntro();
        });
        return;
      }
      if (loser.def.id === 'davide' && CAMPAIGN_ENEMIES[nextIdx]?.id === 'blas') {
        const blas = CAMPAIGN_ENEMIES[nextIdx];
        startDavideToBlasCutscene(winner.def, loser.def, blas, () => {
          state.campaignIdx = nextIdx;
          state.stageIdx = blas.stageIdx ?? 0;
          state.cpuIdx = blas.cpuLevel ?? 2;
          if (els.lblCpu) els.lblCpu.textContent = CPU_LEVELS[state.cpuIdx];
          applyStageBackdrops();
          showVsIntro();
        });
        return;
      }
      if (loser.def.id === 'blas') {
        showCampaignOutro(winner, loser.def, () => {
          state.stageIdx = 0; // DG Martini Puerto Banús bar
          applyStageBackdrops();
          startCafesEntradaCutscene(winner.def, () => showVictory(winner, loser, true));
        });
        return;
      }
      showCampaignOutro(winner, loser.def, () => showVictory(winner, loser, true));
      return;
    }
    audio.sfxConfirm();
    const badge = document.getElementById('vic-badge');
    const storyBar = document.getElementById('vic-story-progress');
    const btnNext = document.getElementById('btn-next-rival');
    const btnRematch = document.getElementById('btn-rematch');

    const q = winner.def.quotes[Math.floor(Math.random() * winner.def.quotes.length)];
    document.getElementById('vic-img').src = assetUrl(winner.def.portrait);
    document.getElementById('vic-name').textContent = winner.def.name;
    document.getElementById('vic-quote').textContent = q;

    if (isCampaign) {
      storyBar.classList.remove('hidden');
      const total = CAMPAIGN_ENEMIES.length;
      if (p1Won) {
        const hasNext = state.campaignIdx + 1 < total;
        if (hasNext) {
          badge.textContent = '¡CAPÍTULO SUPERADO!';
          storyBar.textContent = `MODO HISTORIA · CAP. ${state.campaignIdx + 1}/${total} · SIGUIENTE: ???`;
          btnNext.classList.remove('hidden');
          btnNext.textContent = `▶ CAP. ${state.campaignIdx + 2}: ???`;
          btnRematch.textContent = '↺ REVANCHA';
        } else {
          badge.textContent = `📖 ¡CAPÍTULO ${total} COMPLETADO!`;
          storyBar.textContent = `MODO HISTORIA · ¡${loser.def.name} DERROTADO!`;
          btnNext.classList.add('hidden');
          btnRematch.textContent = '↺ REPETIR HISTORIA';
        }
        document.getElementById('vic-stats').innerHTML = `
          <span>Golpes acertados: <strong>${winner.totalHits}</strong></span>
          <span>Combo máximo: <strong>${winner.maxCombo} golpes</strong></span>
          <span>Daño total: <strong>${winner.totalDmg} pts</strong></span>
          <span>Rival vencido: <strong>${loser.def.name}</strong></span>
        `;
      } else {
        badge.textContent = '¡DERROTA!';
        storyBar.textContent = `MODO HISTORIA · CAÍSTE ANTE ${winner.def.name}`;
        document.getElementById('vic-stats').innerHTML = `
          <span>Te derrotó: <strong>${winner.def.name}</strong></span>
          <span>Combo del rival: <strong>${winner.maxCombo} golpes</strong></span>
          <span>Daño recibido: <strong>${winner.totalDmg} pts</strong></span>
          <span>Capítulo: <strong>${state.campaignIdx + 1} / ${total}</strong></span>
        `;
        btnNext.classList.add('hidden');
        btnRematch.textContent = '↺ REINTENTAR';
      }
    } else if (isStory) {
      storyBar.classList.remove('hidden');
      const total = state.storyLadder.length;
      if (p1Won) {
        state.storyStats.wins++;
        state.storyStats.totalHits += winner.totalHits;
        state.storyStats.totalDmg += winner.totalDmg;
        state.storyStats.maxCombo = Math.max(state.storyStats.maxCombo, winner.maxCombo);
        const isFinalWin = state.storyIdx + 1 >= total;
        if (isFinalWin) {
          badge.textContent = '🏆 ¡CAMPEÓN DEL MARTINI BAR! 🏆';
          storyBar.textContent = `TORNEO MARTINI COMPLETADO · ${total}/${total} · ¡VANESSA PAPARELLI ARMONIZADA!`;
          document.getElementById('vic-stats').innerHTML = `
            <span>Combates ganados: <strong>${total} / ${total}</strong></span>
            <span>Golpes totales: <strong>${state.storyStats.totalHits}</strong></span>
            <span>Combo máximo: <strong>${state.storyStats.maxCombo} golpes</strong></span>
            <span>Daño total torneo: <strong>${state.storyStats.totalDmg} pts</strong></span>
          `;
          btnNext.classList.add('hidden');
          btnRematch.textContent = '↺ NUEVO TORNEO';
        } else {
          const nextIdx = state.storyLadder[state.storyIdx + 1];
          const nextIsBoss = !!FIGHTERS[nextIdx]?.isBoss;
          badge.textContent = '¡VICTORIA!';
          storyBar.textContent = nextIsBoss
            ? `COMBATE ${state.storyIdx + 1}/${total} SUPERADO · ¡AHORA LA JEFA FINAL!`
            : `TORNEO MARTINI · COMBATE ${state.storyIdx + 1} / ${total} SUPERADO`;
          document.getElementById('vic-stats').innerHTML = `
            <span>Golpes acertados: <strong>${winner.totalHits}</strong></span>
            <span>Combo máximo: <strong>${winner.maxCombo} golpes</strong></span>
            <span>Daño total: <strong>${winner.totalDmg} pts</strong></span>
            <span>Siguiente rival: <strong>${nextIsBoss ? '👑 VANESSA PAPARELLI' : FIGHTERS[nextIdx].name}</strong></span>
          `;
          btnNext.classList.remove('hidden');
          btnNext.textContent = nextIsBoss
            ? '👑 ¡A POR VANESSA!'
            : `▶ SIGUIENTE (${state.storyIdx + 2}/${total})`;
          btnRematch.textContent = '↺ REVANCHA';
        }
      } else {
        badge.textContent = '¡DERROTA!';
        storyBar.textContent = `TORNEO MARTINI · CAÍSTE EN EL COMBATE ${state.storyIdx + 1}/${total}`;
        document.getElementById('vic-stats').innerHTML = `
          <span>Te derrotó: <strong>${winner.def.name}</strong></span>
          <span>Combo del rival: <strong>${winner.maxCombo} golpes</strong></span>
          <span>Daño recibido: <strong>${winner.totalDmg} pts</strong></span>
          <span>Progreso: <strong>${state.storyIdx}/${total} superados</strong></span>
        `;
        btnNext.classList.add('hidden');
        btnRematch.textContent = '↺ REINTENTAR';
      }
    } else {
      badge.textContent = '¡GANADOR!';
      storyBar.classList.add('hidden');
      btnRematch.textContent = '↺ REVANCHA';
      document.getElementById('vic-stats').innerHTML = `
        <span>Golpes acertados: <strong>${winner.totalHits}</strong></span>
        <span>Combo máximo: <strong>${winner.maxCombo} golpes</strong></span>
        <span>Daño total: <strong>${winner.totalDmg} pts</strong></span>
        <span>Rival derrotado: <strong>${loser.def.name}</strong></span>
      `;
      btnNext.classList.toggle('hidden', state.mode !== 'arcade');
      btnNext.textContent = '▶ SIGUIENTE RIVAL';
    }
    els.modalVictory.classList.remove('hidden');
  }

  // === HUD UPDATE ===
  function updateHud() {
    if (!match) return;
    const [p1, p2] = match.fighters;
    els.hudP1Fill.style.width = `${(p1.hp / p1.maxHp) * 100}%`;
    els.hudP1Trail.style.width = `${(p1.trailHp / p1.maxHp) * 100}%`;
    els.hudP2Fill.style.width = `${(p2.hp / p2.maxHp) * 100}%`;
    els.hudP2Trail.style.width = `${(p2.trailHp / p2.maxHp) * 100}%`;
    els.hudTimer.textContent = state.mode === 'training' ? '∞' : String(Math.ceil(match.timer)).padStart(2, '0');
    els.hudRoundLabel.textContent = `RONDA ${match.round}`;

    [...els.hudP1Rounds.children].forEach((g, i) => g.classList.toggle('won', i < p1.wins));
    [...els.hudP2Rounds.children].forEach((g, i) => g.classList.toggle('won', i < p2.wins));

    if (p1.comboCount >= 2) {
      els.hudP1Combo.classList.remove('hidden');
      els.hudP1Combo.textContent = `${p1.comboCount} GOLPES · ${p1.comboDmg} DAÑO`;
    } else els.hudP1Combo.classList.add('hidden');

    if (p2.comboCount >= 2) {
      els.hudP2Combo.classList.remove('hidden');
      els.hudP2Combo.textContent = `${p2.comboCount} GOLPES · ${p2.comboDmg} DAÑO`;
    } else els.hudP2Combo.classList.add('hidden');

    const s1 = Math.floor(p1.super);
    const s2 = Math.floor(p2.super);
    els.hudP1Super.style.width = `${s1}%`;
    els.hudP2Super.style.width = `${s2}%`;
    els.hudP1Super.classList.toggle('ready', s1 >= 100);
    els.hudP2Super.classList.toggle('ready', s2 >= 100);
    els.hudP1SuperPct.textContent = `${s1}%`;
    els.hudP2SuperPct.textContent = `${s2}%`;
    els.hudP1SuperLbl.textContent = s1 >= 100 ? '🔥 ¡SÚPER LISTO! [R]' : 'ENERGÍA · SÚPER';
    els.hudP2SuperLbl.textContent = s2 >= 100 ? '🔥 ¡SÚPER LISTO! [I]' : 'ENERGÍA · SÚPER';
    els.hudP1SuperLbl.parentElement.classList.toggle('ready', s1 >= 100);
    els.hudP2SuperLbl.parentElement.classList.toggle('ready', s2 >= 100);

    // Special [H] cooldown indicators on HUD pills (hidden while combo badge is showing!)
    if (els.hudP1Sp) {
      const c1 = p1.spCooldown || 0;
      els.hudP1Sp.classList.toggle('cooling', c1 > 0);
      els.hudP1Sp.classList.toggle('hidden', p1.comboCount >= 2);
      els.hudP1Sp.textContent = c1 > 0 ? `⏳ ${c1.toFixed(1)}s` : '⚡ ESP';
    }
    if (els.hudP2Sp) {
      const c2 = p2.spCooldown || 0;
      els.hudP2Sp.classList.toggle('cooling', c2 > 0);
      els.hudP2Sp.classList.toggle('hidden', p2.comboCount >= 2);
      els.hudP2Sp.textContent = c2 > 0 ? `⏳ ${c2.toFixed(1)}s` : '⚡ ESP';
    }
    if (els.btnTouchSp1 && els.lblTouchSp1 && els.subTouchSp1) {
      const c1 = p1.spCooldown || 0;
      const cooling = c1 > 0;
      els.btnTouchSp1.classList.toggle('is-cooldown', cooling);
      els.btnTouchSp1.style.setProperty('--cd-pct', `${Math.min(100, (c1 / SP_COOLDOWN) * 100)}%`);
      els.lblTouchSp1.textContent = cooling ? `${c1.toFixed(1)}s` : '○';
      els.subTouchSp1.textContent = cooling ? 'RECARGA' : 'ESP';
    }
    if (els.btnTouchSuper) {
      els.btnTouchSuper.classList.toggle('is-ready', s1 >= 100);
    }
  }

  // === DRAGON BALL Z-STYLE MULTI-LAYER KI AURA & LIGHTNING ===
  function drawDbzAura(owner, flashLeft) {
    if (!owner) return;
    const t = performance.now() * 0.001;
    const progress = 1 - Math.min(1, flashLeft / SUPER_FLASH_DURATION);
    const powerEnv = progress < 0.12 ? progress / 0.12 : progress > 0.9 ? (1 - progress) / 0.1 : 1;
    const cx = owner.x;
    const cy = owner.y - 132;
    const c1 = owner.def.accent || '#facc15';
    const c2 = owner.def.accent2 || '#fff7d6';

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, powerEnv));

    // A) Expanding shockwave rings blasting out from the feet across the trencadís floor!
    for (let r = 0; r < 3; r++) {
      const rp = ((progress * 2.8 + r * 0.33) % 1);
      const rw = 80 + rp * 320;
      const rh = 18 + rp * 54;
      ctx.save();
      ctx.globalAlpha = (1 - rp) * 0.85 * powerEnv;
      ctx.strokeStyle = r % 2 === 0 ? c2 : c1;
      ctx.lineWidth = Math.max(2, 10 * (1 - rp));
      ctx.beginPath();
      ctx.ellipse(cx, FLOOR_Y + 4, rw, rh, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // B) Subtle cracked-energy dark ground ring
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(cx, FLOOR_Y + 4, 118, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // C) Giant soft outer Ki glow bloom lighting up the terrace
    const bloom = ctx.createRadialGradient(cx, cy, 18, cx, cy, 300);
    bloom.addColorStop(0, c2);
    bloom.addColorStop(0.32, c1 + 'cc');
    bloom.addColorStop(0.68, c1 + '44');
    bloom.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = bloom;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 10, 290, 340, 0, 0, Math.PI * 2);
    ctx.fill();

    // D) Roaring jagged Super-Saiyan outer Ki flame pillars (animated upward tongues!)
    const drawFlameLayer = (wBase, hBase, color, alpha, seed) => {
      ctx.save();
      ctx.globalAlpha = alpha * powerEnv;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(cx - wBase, FLOOR_Y + 12);
      const steps = 16;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps; // 0 left -> 1 right
        const xOff = (u - 0.5) * 2 * wBase;
        const arch = Math.sin(u * Math.PI); // tallest in center!
        const spike = (i % 2 === 0 ? 1.18 : 0.72) + Math.sin(t * 28 + i * 2.1 + seed) * 0.22;
        const yTop = FLOOR_Y - (hBase * arch * spike) - (Math.abs(Math.sin(t * 19 + i + seed)) * 34);
        ctx.lineTo(cx + xOff * (0.9 + Math.sin(t * 24 + i * 1.4) * 0.14), yTop);
      }
      ctx.lineTo(cx + wBase, FLOOR_Y + 12);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    drawFlameLayer(148, 395, c1, 0.72, 0.0);
    drawFlameLayer(118, 345, c2, 0.65, 2.3);
    drawFlameLayer(88, 295, '#ffffff', 0.52, 4.7);

    // E) Rising levitating debris/spark shards ripped off the ground!
    for (let i = 0; i < 18; i++) {
      const sp = ((t * 1.85 + i * 0.17) % 1);
      const px = cx + Math.sin(i * 4.3 + seedHash(i)) * (68 + (i % 5) * 26);
      const py = FLOOR_Y + 8 - sp * 410;
      const sz = 3 + (i % 4) * 2.2;
      ctx.save();
      ctx.globalAlpha = (1 - sp) * 0.9 * powerEnv;
      ctx.fillStyle = i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? c2 : c1;
      ctx.translate(px, py);
      ctx.rotate(t * 6 + i);
      ctx.fillRect(-sz * 0.5, -sz * 1.4, sz, sz * 2.8);
      ctx.restore();
    }

    // F) Crackling Super-Saiyan-style zig-zag lightning arcs!
    for (let b = 0; b < 5; b++) {
      if (Math.sin(t * 32 + b * 2.9) < 0.05) continue;
      const startAngle = (b / 5) * Math.PI * 2 + Math.floor(t * 14) * 0.9;
      let lx = cx + Math.cos(startAngle) * 58;
      let ly = cy + Math.sin(startAngle) * 78;
      ctx.save();
      ctx.strokeStyle = b % 2 === 0 ? '#ffffff' : '#7dd3fc';
      ctx.shadowColor = c1;
      ctx.shadowBlur = 12;
      ctx.lineWidth = 4;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      for (let seg = 0; seg < 4; seg++) {
        lx += Math.cos(startAngle) * 24 + (Math.random() - 0.5) * 38;
        ly += Math.sin(startAngle) * 24 - 16 + (Math.random() - 0.5) * 34;
        ctx.lineTo(lx, ly);
      }
      ctx.stroke();
      ctx.restore();
    }

    // G) Vertical radial manga impact streaks blasting outward
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2 + t * 1.4;
      ctx.strokeStyle = i % 2 === 0 ? c1 : '#fff7d6';
      ctx.lineWidth = i % 3 === 0 ? 5 : 2.5;
      ctx.globalAlpha = 0.36 * powerEnv;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 110, Math.sin(a) * 110);
      ctx.lineTo(Math.cos(a) * 860, Math.sin(a) * 860);
      ctx.stroke();
    }
    ctx.restore();

    ctx.restore();
  }
  function seedHash(i) { return Math.sin(i * 12.9898) * 43758.5453; }

  // === RENDER FIGHT ARENA ===
  function renderMatch() {
    const frameEl = canvas.parentElement;
    const rect = frameEl ? frameEl.getBoundingClientRect() : null;
    const isPortraitArena = !!(
      rect &&
      rect.width > 0 &&
      rect.height > 0 &&
      rect.height > rect.width * 0.94 &&
      window.innerWidth <= 720
    );
    const cW = isPortraitArena ? 720 : W;
    const cH = isPortraitArena
      ? Math.max(720, Math.min(1600, Math.round(720 * (rect.height / rect.width))))
      : H;
    if (canvas.width !== cW || canvas.height !== cH) {
      canvas.width = cW;
      canvas.height = cH;
    }

    const st = currentStage();
    const bgIm = images['stage_' + st.id];
    const hasBg = bgIm && bgIm.complete && bgIm.naturalWidth > 0;

    let shakeX = 0;
    let shakeY = 0;
    const superProg = match.superFlash > 0 ? 1 - Math.min(1, match.superFlash / SUPER_FLASH_DURATION) : -1;
    const superZoomEnv = superProg >= 0
      ? (superProg < 0.12 ? superProg / 0.12 : superProg > 0.86 ? (1 - superProg) / 0.14 : 1)
      : 0;
    const superActor = match.superFlash > 0 ? match.fighters[match.superOwner] : null;
    if (match.shake > 0.2) {
      shakeX = (Math.random() - 0.5) * match.shake * 1.8;
      shakeY = (Math.random() - 0.5) * match.shake * 1.2;
    }
    if (superZoomEnv > 0.05) {
      // Intense Dragon Ball power-up tremor!
      shakeX += (Math.random() - 0.5) * 9 * superZoomEnv;
      shakeY += (Math.random() - 0.5) * 7 * superZoomEnv;
    }

    if (isPortraitArena) {
      const p1 = match.fighters[0];
      const p2 = match.fighters[1];
      const dist = p1 && p2 ? Math.abs(p2.x - p1.x) : 480;
      const baseViewW = Math.max(660, Math.min(900, dist + 340));
      const targetViewW = superActor
        ? baseViewW * (1 - 0.16 * superZoomEnv) // Balanced crisp DBZ push-in (never clips!)
        : baseViewW;
      const midX = superActor
        ? ((p1.x + p2.x) * 0.5) * (1 - superZoomEnv) + superActor.x * superZoomEnv
        : (p1 && p2 ? (p1.x + p2.x) * 0.5 : W * 0.5);
      const halfV = targetViewW * 0.5;
      const targetCamX = superActor
        ? Math.max(halfV - 80, Math.min(W - halfV + 80, midX))
        : Math.max(halfV + 16, Math.min(W - halfV - 16, midX));
      if (match.camViewW == null) {
        match.camViewW = targetViewW;
        match.camX = targetCamX;
      } else {
        const lerpRate = superActor ? 0.26 : 0.14;
        match.camViewW += (targetViewW - match.camViewW) * lerpRate;
        match.camX += (targetCamX - match.camX) * lerpRate;
      }

      const scale = cW / match.camViewW;
      const camLeft = match.camX - match.camViewW * 0.5;
      const floorScreenY = cH * (superActor ? 0.72 + (1 - superZoomEnv) * 0.09 : 0.81);
      const offsetY = floorScreenY - FLOOR_Y * scale;
      const worldDrawX = -camLeft * scale + shakeX * scale;
      const worldDrawY = offsetY + shakeY * scale;
      const stageBottomY = worldDrawY + H * scale;

      // Seamless atmospheric sky/floor fill across entire tall portrait canvas
      const baseGrad = ctx.createLinearGradient(0, 0, 0, cH);
      if (st.id === 'night') {
        baseGrad.addColorStop(0, '#070b18');
        baseGrad.addColorStop(0.55, '#121d3c');
        baseGrad.addColorStop(1, '#090611');
      } else if (st.id === 'mar') {
        baseGrad.addColorStop(0, '#181028');
        baseGrad.addColorStop(0.55, '#3d243b');
        baseGrad.addColorStop(1, '#120814');
      } else {
        baseGrad.addColorStop(0, '#150c18');
        baseGrad.addColorStop(0.55, '#2e1620');
        baseGrad.addColorStop(1, '#12070e');
      }
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, cW, cH);

      if (hasBg) {
        const iw = bgIm.naturalWidth;
        const ih = bgIm.naturalHeight;
        // Seamless Puerto Banús sky extending cleanly upward behind the HUD (zero duplicate pillars!)
        if (worldDrawY > 0) {
          ctx.save();
          const skyGrad = ctx.createLinearGradient(0, 0, 0, worldDrawY + 46);
          if (st.id === 'night') {
            skyGrad.addColorStop(0, '#070b1a');
            skyGrad.addColorStop(0.65, '#111e3d');
            skyGrad.addColorStop(1, 'rgba(17, 30, 61, 0)');
          } else if (st.id === 'mar') {
            skyGrad.addColorStop(0, '#1d1430');
            skyGrad.addColorStop(0.58, '#4a2b42');
            skyGrad.addColorStop(0.92, '#c97a4f');
            skyGrad.addColorStop(1, 'rgba(201, 122, 79, 0)');
          } else {
            // EL MURO MARTINI — sunlit Mediterranean blue sky blending into the terrace awning
            skyGrad.addColorStop(0, '#143054');
            skyGrad.addColorStop(0.45, '#2b5f9e');
            skyGrad.addColorStop(0.84, '#5a8dc2');
            skyGrad.addColorStop(1, 'rgba(90, 141, 194, 0)');
          }
          ctx.fillStyle = skyGrad;
          ctx.fillRect(0, 0, cW, worldDrawY + 46);

          // Soft ambient sunlit / neon haze behind the HP bars so HUD pops cleanly
          const glow = ctx.createRadialGradient(cW * 0.5, worldDrawY * 0.4, 20, cW * 0.5, worldDrawY * 0.4, cW * 0.65);
          glow.addColorStop(0, st.id === 'night' ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255, 240, 200, 0.2)');
          glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = glow;
          ctx.fillRect(0, 0, cW, worldDrawY + 30);

          // Dark top readability vignette behind HP/timer bar
          const hudShade = ctx.createLinearGradient(0, 0, 0, Math.min(200, worldDrawY + 12));
          hudShade.addColorStop(0, 'rgba(8, 6, 18, 0.72)');
          hudShade.addColorStop(1, 'rgba(8, 6, 18, 0)');
          ctx.fillStyle = hudShade;
          ctx.fillRect(0, 0, cW, Math.min(200, worldDrawY + 12));
          ctx.restore();
        }
        // Smooth dark vignette blending below the crisp stage floor (zero stretched tile artifacts!)
        if (stageBottomY < cH) {
          ctx.save();
          const botGrad = ctx.createLinearGradient(0, stageBottomY - 28, 0, cH);
          botGrad.addColorStop(0, 'rgba(18, 10, 22, 0)');
          botGrad.addColorStop(0.28, 'rgba(14, 8, 22, 0.88)');
          botGrad.addColorStop(1, '#090612');
          ctx.fillStyle = botGrad;
          ctx.fillRect(0, stageBottomY - 28, cW, cH - stageBottomY + 30);
          ctx.restore();
        }
      }

      ctx.save();
      ctx.translate(worldDrawX, worldDrawY);
      ctx.scale(scale, scale);
    } else {
      ctx.fillStyle = '#08060f';
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      if (superActor && superZoomEnv > 0.01) {
        const dz = 1 + 0.32 * superZoomEnv;
        const focusX = Math.max(360, Math.min(W - 360, superActor.x));
        const focusY = Math.max(280, Math.min(H - 220, superActor.y - 135));
        ctx.translate(W * 0.5 + shakeX, H * 0.5 + shakeY);
        ctx.scale(dz, dz);
        ctx.translate(-focusX, -focusY);
      } else {
        ctx.translate(shakeX, shakeY);
      }
    }

    // 1. Stage background (Martini Bar Puerto Banús! Overscan slightly so screen shake never shows edges)
    if (hasBg) {
      ctx.drawImage(bgIm, -32, -24, W + 64, H + 48);
      if (isPortraitArena) {
        const topFeather = ctx.createLinearGradient(0, -24, 0, 56);
        topFeather.addColorStop(0, st.id === 'night' ? '#0e1832' : st.id === 'mar' ? '#704352' : '#4a7db3');
        topFeather.addColorStop(1, 'rgba(74, 125, 179, 0)');
        ctx.fillStyle = topFeather;
        ctx.fillRect(-32, -24, W + 64, 80);
      }
    } else {
      ctx.fillStyle = '#1b1433';
      ctx.fillRect(-32, -24, W + 64, H + 48);
    }

    // Subtle atmospheric lighting tint
    ctx.fillStyle = st.tint;
    ctx.fillRect(0, 0, W, H);

    // Subtle floor glow line for crisp readability
    const fg = ctx.createLinearGradient(0, FLOOR_Y - 12, 0, H);
    fg.addColorStop(0, 'rgba(0,0,0,0)');
    fg.addColorStop(0.18, 'rgba(0,0,0,0.08)');
    fg.addColorStop(1, 'rgba(8,5,14,0.34)');
    ctx.fillStyle = fg;
    ctx.fillRect(0, FLOOR_Y - 12, W, H - FLOOR_Y + 12);

    // Ambient golden dust motes
    match.ambientDust.forEach((d) => {
      ctx.fillStyle = st.id === 'night' ? `rgba(120, 225, 255, ${d.a})` : `rgba(255, 232, 165, ${d.a})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // 2. Sweat puddles on the trencadís floor!
    match.puddles.forEach((pud) => {
      const alpha = Math.min(0.62, pud.life * 0.25);
      ctx.save();
      ctx.fillStyle = `rgba(0, 229, 255, ${alpha})`;
      ctx.beginPath();
      ctx.ellipse(pud.x, FLOOR_Y + 6, pud.w * 0.5, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(220, 252, 255, ${alpha})`;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    });

    // 3. Super Freeze dramatic dim + roaring DRAGON BALL Z Ki Aura behind attacker!
    if (match.superFlash > 0) {
      ctx.fillStyle = `rgba(6, 3, 16, ${Math.min(0.76, 0.76 * superZoomEnv)})`;
      ctx.fillRect(-600, -600, W + 1200, H + 1200);
      const owner = match.fighters[match.superOwner];
      if (owner) {
        drawDbzAura(owner, match.superFlash);
      }
    }

    // 4. Fighters (retro 16-bit pixel art!)
    const sorted = [...match.fighters].sort((a, b) => {
      const sa = ['attack', 'special', 'super'].includes(a.state) ? 1 : 0;
      const sb = ['attack', 'special', 'super'].includes(b.state) ? 1 : 0;
      return sa - sb;
    });
    sorted.forEach((f) => {
      const isSuperOwner = match.superFlash > 0 && f.side === match.superOwner;
      if (isSuperOwner) {
        ctx.save();
        ctx.shadowColor = f.def.accent || '#facc15';
        ctx.shadowBlur = 28;
        window.PixelSprites.drawFighter(ctx, f);
        ctx.restore();
        // Front wisps of golden Ki licking upward across legs/waist
        const ft = performance.now() * 0.001;
        ctx.save();
        ctx.globalAlpha = 0.42 * superZoomEnv;
        ctx.fillStyle = f.def.accent2 || '#fff7d6';
        for (let k = -2; k <= 2; k++) {
          const wx = f.x + k * 28 + Math.sin(ft * 26 + k) * 9;
          const wh = 48 + Math.abs(Math.sin(ft * 20 + k * 1.7)) * 74;
          ctx.beginPath();
          ctx.moveTo(wx - 12, FLOOR_Y + 6);
          ctx.quadraticCurveTo(wx, FLOOR_Y - wh, wx + 12, FLOOR_Y + 6);
          ctx.fill();
        }
        ctx.restore();
      } else if (match.superFlash > 0) {
        ctx.save();
        ctx.globalAlpha = 0.35;
        window.PixelSprites.drawFighter(ctx, f);
        ctx.restore();
      } else {
        window.PixelSprites.drawFighter(ctx, f);
      }
    });

    // 5. Projectiles (retro 16-bit pixel art!)
    match.projectiles.forEach((pr) => window.PixelSprites.drawProjectile(ctx, pr));

    // 6. Particles
    match.particles.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / (p.maxLife || 0.5));
      ctx.fillStyle = p.color;
      if (p.shape === 'confetti') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.life * 10);
        ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // 7. Comic popups
    match.popups.forEach((po) => {
      ctx.save();
      const a = Math.min(1, po.life * 3.0);
      ctx.globalAlpha = a;
      ctx.font = `italic 900 ${po.size}px Impact, "Arial Black", sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 8;
      ctx.strokeStyle = '#0b0514';
      ctx.strokeText(po.text, po.x, po.y);
      ctx.fillStyle = po.color;
      ctx.fillText(po.text, po.x, po.y);
      ctx.restore();
    });

    ctx.restore();

    // 8. Center Round / KO / CINEMATIC DBZ SUPER OVERLAY (never hides the zoomed fighter!)
    screens.fight.classList.toggle('super-active', match.superFlash > 0);
    if (match.superFlash > 0 && match.superBanner) {
      drawSuperCinemaOverlay(match.fighters[match.superOwner], match.superBanner, match.superFlash, cW, cH, isPortraitArena);
    } else if (match.bannerText) {
      const bColor = match.bannerText === '¡K.O.!' ? '#ff5400' : '#ffe066';
      if (isPortraitArena) {
        const os = cW / W;
        ctx.save();
        ctx.translate(0, (cH - H * os) * 0.5);
        ctx.scale(os, os);
        drawBanner(match.bannerText, match.bannerSub, bColor);
        ctx.restore();
      } else {
        drawBanner(match.bannerText, match.bannerSub, bColor);
      }
    }
  }

  // === THEATRICAL DBZ SUPER OVERLAY (Letterbox bars + Side Anime Flash + Super Title + Impact Burst!) ===
  function drawSuperCinemaOverlay(owner, title, flashLeft, cW, cH, isPort) {
    if (!owner) return;
    const progress = 1 - Math.min(1, flashLeft / SUPER_FLASH_DURATION);
    const barEnv = progress < 0.14 ? progress / 0.14 : progress > 0.9 ? (1 - progress) / 0.1 : 1;
    const barH = Math.round(cH * (isPort ? 0.085 : 0.115) * barEnv);
    const c1 = owner.def.accent || '#facc15';
    const c2 = owner.def.accent2 || '#fff3b0';

    ctx.save();

    // 0. Full-arena speed-line starburst + double shockwave ring + lightning bolts!
    ctx.save();
    ctx.translate(cW * 0.5, cH * 0.48);
    ctx.globalAlpha = 0.24 + Math.sin(progress * 28) * 0.1;
    ctx.strokeStyle = c2;
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2 + progress * 1.4;
      const r0 = Math.min(cW, cH) * 0.22;
      const r1 = Math.max(cW, cH) * 0.85;
      ctx.lineWidth = i % 2 === 0 ? 5 : 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
      ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
      ctx.stroke();
    }
    const ringR = ((progress * 1.8) % 1) * Math.max(cW, cH) * 0.65 + 40;
    ctx.globalAlpha = Math.max(0, 0.55 - ringR / (Math.max(cW, cH) * 0.72));
    ctx.strokeStyle = c1;
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(0, 0, ringR, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // 1. Sleek cinema letterbox bars top & bottom
    ctx.fillStyle = '#05020a';
    ctx.fillRect(0, 0, cW, barH);
    ctx.fillRect(0, cH - barH, cW, barH);
    ctx.fillStyle = c1;
    ctx.fillRect(0, barH, cW, 4);
    ctx.fillRect(0, cH - barH - 4, cW, 4);

    // 2. Act 2 (0.44..0.88): Sleek angled Anime Portrait Flash along the top-corner (never covers zoomed fighter!)
    if (progress >= 0.42 && progress <= 0.9) {
      const pEnv = progress < 0.5 ? (progress - 0.42) / 0.08 : progress > 0.82 ? (0.9 - progress) / 0.08 : 1;
      const pImg = images['p_' + owner.def.id];
      if (pImg && pImg.complete && pImg.naturalWidth > 0) {
        const narrowCover = !isPort && window.innerWidth <= 720 && window.innerHeight > window.innerWidth;
        const edgePad = narrowCover ? 226 : 22;
        const size = isPort ? 228 : narrowCover ? 202 : 246;
        const onRight = owner.side === 0;
        const slideOffset = (1 - pEnv) * (narrowCover ? 160 : 260);
        const px = onRight ? cW - size - edgePad + slideOffset : edgePad - slideOffset;
        const py = barH + (isPort ? 22 : narrowCover ? 20 : 24);
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, pEnv));
        // Diagonal glow backing
        ctx.fillStyle = c1;
        ctx.beginPath();
        ctx.roundRect(px - 6, py - 6, size + 12, size + 12, 16);
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(px, py, size, size, 12);
        ctx.clip();
        ctx.drawImage(pImg, px, py, size, size);
        ctx.restore();

        // Crisp fighter tag above portrait
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, pEnv));
        ctx.font = `italic 900 ${isPort ? 22 : 26}px Impact, "Arial Black", sans-serif`;
        ctx.textAlign = onRight ? 'right' : 'left';
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#09060f';
        ctx.fillStyle = '#fff';
        const tx = onRight ? px + size : px;
        ctx.strokeText(owner.def.name, tx, py + size + 28);
        ctx.fillText(owner.def.name, tx, py + size + 28);
        ctx.restore();
      }
    }

    // 3. Giant slamming Super Attack Title across lower third
    const tEnv = progress < 0.14 ? progress / 0.14 : progress > 0.88 ? (1 - progress) / 0.12 : 1;
    const tScale = progress < 0.14 ? 1.55 - 0.55 * (progress / 0.14) : 1 + Math.sin(progress * 24) * 0.02;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, tEnv));
    ctx.translate(cW * 0.5, cH - barH - (isPort ? 88 : 74));
    ctx.scale(tScale, tScale);
    ctx.transform(1, 0, -0.14, 1, 0, 0);

    const fontSize = isPort ? 44 : (!isPort && window.innerWidth <= 720 && window.innerHeight > window.innerWidth) ? 46 : 62;
    ctx.font = `italic 900 ${fontSize}px Impact, "Arial Black", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const label = `⚡ ${title} ⚡`;

    // Dark banner strip behind title for 100% crisp contrast
    const tw = Math.min(cW * 0.94, ctx.measureText(label).width + 48);
    ctx.fillStyle = 'rgba(10, 6, 22, 0.84)';
    ctx.strokeStyle = c1;
    ctx.lineWidth = 4;
    ctx.fillRect(-tw * 0.5, -fontSize * 0.68, tw, fontSize * 1.36);
    ctx.strokeRect(-tw * 0.5, -fontSize * 0.68, tw, fontSize * 1.36);

    ctx.lineWidth = 10;
    ctx.strokeStyle = '#09060f';
    ctx.strokeText(label, 0, 2);
    const tg = ctx.createLinearGradient(0, -fontSize * 0.5, 0, fontSize * 0.5);
    tg.addColorStop(0, '#ffffff');
    tg.addColorStop(0.5, c2);
    tg.addColorStop(1, c1);
    ctx.fillStyle = tg;
    ctx.fillText(label, 0, 2);
    ctx.restore();

    // 4. Explosive white-gold launch flash at entry (0..0.08) and climax release (0.86..1.0)!
    let flashA = 0;
    if (progress < 0.08) flashA = (1 - progress / 0.08) * 0.68;
    else if (progress > 0.86) flashA = Math.sin(((progress - 0.86) / 0.14) * Math.PI) * 0.78;
    if (flashA > 0.01) {
      ctx.fillStyle = `rgba(255, 250, 224, ${flashA})`;
      ctx.fillRect(0, 0, cW, cH);
    }

    ctx.restore();
  }

  function drawSuperCutIn(owner, title, flashLeft) {
    if (!owner) return;
    const progress = 1 - Math.min(1, flashLeft / SUPER_FLASH_DURATION);
    // Snappy slide-in (0..0.14), long crisp hold (0.14..0.86), snappy exit (0.86..1.0)
    const slide =
      progress < 0.14
        ? (1 - progress / 0.14) * 380
        : progress > 0.86
        ? ((progress - 0.86) / 0.14) * 380
        : 0;
    const fadeAlpha =
      progress < 0.08 ? progress / 0.08 : progress > 0.9 ? (1 - progress) / 0.1 : 1;
    const sideDir = owner.side === 0 ? -1 : 1;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, fadeAlpha));

    // Stronger stage dim so the Super steals 100% of the spotlight (covers tall portrait arenas too)
    ctx.fillStyle = 'rgba(6, 3, 14, 0.84)';
    ctx.fillRect(0, -1200, W, 3600);

    // Tall dramatic diagonal slash strip across screen
    ctx.fillStyle = 'rgba(18, 10, 34, 0.96)';
    ctx.beginPath();
    ctx.moveTo(0, 125);
    ctx.lineTo(W, 82);
    ctx.lineTo(W, 500);
    ctx.lineTo(0, 543);
    ctx.closePath();
    ctx.fill();

    // Dynamic speed streaks + glowing accent wash clipped inside strip
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 125);
    ctx.lineTo(W, 82);
    ctx.lineTo(W, 500);
    ctx.lineTo(0, 543);
    ctx.closePath();
    ctx.clip();

    if (owner.def.id === 'mark') {
      // Bold Russian tricolor flag backdrop inside the 2s Super cut-in!
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fillRect(0, 75, W, 155);
      ctx.fillStyle = 'rgba(0, 57, 166, 0.92)';
      ctx.fillRect(0, 230, W, 155);
      ctx.fillStyle = 'rgba(213, 43, 30, 0.92)';
      ctx.fillRect(0, 385, W, 165);
    } else if (owner.def.id === 'driss') {
      // Bold Moroccan flag (crimson red + emerald-green interlaced 5-pointed star!)
      ctx.fillStyle = 'rgba(193, 39, 45, 0.96)';
      ctx.fillRect(0, 60, W, 500);
      ctx.save();
      ctx.translate(W * 0.5, 315);
      ctx.strokeStyle = '#006233';
      ctx.lineWidth = 24;
      ctx.lineJoin = 'miter';
      ctx.beginPath();
      const sr = 185;
      for (let i = 0; i < 6; i++) {
        const idx = (i * 2) % 5;
        const a = -Math.PI / 2 + (idx * 2 * Math.PI) / 5;
        const sx = Math.cos(a) * sr;
        const sy = Math.sin(a) * sr;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    } else if (owner.def.id === 'jose') {
      // Dramatic radiant ivory-to-gold sky with galloping El Caballo Blanco charging across the cut-in!
      const jg = ctx.createLinearGradient(0, 60, 0, 550);
      jg.addColorStop(0, '#0f172a');
      jg.addColorStop(0.5, '#f59e0b');
      jg.addColorStop(1, '#fffbeb');
      ctx.fillStyle = jg;
      ctx.fillRect(0, 60, W, 500);
      const cImg = window.PixelSprites?.caballoImg;
      if (cImg && cImg.complete && cImg.naturalWidth > 0) {
        ctx.save();
        ctx.globalAlpha = 0.85;
        const ch = 360;
        const cw = ch * (cImg.naturalWidth / cImg.naturalHeight);
        const cx = W * 0.5 - cw * 0.5 + (owner.side === 0 ? 110 : -110) + (progress - 0.5) * (owner.side === 0 ? 160 : -160);
        const cy = 128 + Math.sin(progress * 18) * 10;
        if (owner.side === 1) {
          ctx.translate(cx + cw / 2, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(cImg, -cw / 2, cy, cw, ch);
        } else {
          ctx.drawImage(cImg, cx, cy, cw, ch);
        }
        ctx.restore();
      }
    } else if (owner.def.id === 'nick') {
      // Glamorous pink & gold stage spotlight backdrop with musical notes!
      const ng = ctx.createLinearGradient(0, 60, W, 550);
      ng.addColorStop(0, '#3b0764');
      ng.addColorStop(0.5, '#be185d');
      ng.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = ng;
      ctx.fillRect(0, 60, W, 500);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(0, 128, W, 7);
      ctx.fillRect(0, 486, W, 7);
      ctx.save();
      ctx.font = '900 120px "Segoe UI", sans-serif';
      ctx.fillStyle = 'rgba(253, 224, 71, 0.22)';
      ctx.textAlign = 'center';
      ['♪', '♫', '♪', '♫'].forEach((nt, i) => {
        const nx = ((progress * 2600 + i * 320) % (W + 240)) - 120;
        const ny = 190 + (i % 2) * 190 + Math.sin(progress * 18 + i) * 18;
        ctx.fillText(nt, nx, ny);
      });
      ctx.restore();
    } else if (owner.def.id === 'andrea') {
      // Bold express-delivery crimson & kraft-amber backdrop with golden packing-tape stripe!
      const dg = ctx.createLinearGradient(0, 60, W, 550);
      dg.addColorStop(0, '#7c2d12');
      dg.addColorStop(0.5, '#d97706');
      dg.addColorStop(1, '#451a03');
      ctx.fillStyle = dg;
      ctx.fillRect(0, 60, W, 500);
      // Golden packing-tape horizontal band + red FRÁGIL accent stripe
      ctx.fillStyle = '#facc15';
      ctx.fillRect(0, 412, W, 38);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(0, 450, W, 28);
      // Express speed lines
      ctx.fillStyle = 'rgba(255, 243, 176, 0.34)';
      for (let i = 0; i < 10; i++) {
        const sy = 115 + i * 32;
        const sx = ((progress * 4800 + i * 240) % (W + 460)) - 230;
        ctx.fillRect(sx, sy, 290, 5);
      }
    } else if (owner.def.id === 'vanessa') {
      // Luxury Dolce & Gabbana obsidian black & molten gold baroque cut-in!
      const vg = ctx.createLinearGradient(0, 60, W, 550);
      vg.addColorStop(0, '#09060e');
      vg.addColorStop(0.5, '#2b1b05');
      vg.addColorStop(1, '#09060e');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 60, W, 500);
      // Giant watermark "D&G" monogram shimmering in center backdrop
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = '#facc15';
      ctx.font = '700 280px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('D&G', W * 0.5, 316);
      ctx.restore();
      // Crisp molten gold horizontal trim lines
      ctx.fillStyle = '#facc15';
      ctx.fillRect(0, 128, W, 8);
      ctx.fillRect(0, 486, W, 8);
      ctx.fillStyle = 'rgba(255, 243, 176, 0.35)';
      for (let i = 0; i < 8; i++) {
        const sy = 152 + i * 42;
        const sx = ((progress * 3800 + i * 260) % (W + 460)) - 230;
        ctx.fillRect(sx, sy, 240, 4);
      }
    } else if (owner.def.id === 'matt') {
      // Veteran DJ ("disyokei") neon club booth cut-in with equalizer bars + AGÜINCHI banner!
      const mg = ctx.createLinearGradient(0, 60, W, 550);
      mg.addColorStop(0, '#0c1228');
      mg.addColorStop(0.5, '#1e3a8a');
      mg.addColorStop(1, '#082f49');
      ctx.fillStyle = mg;
      ctx.fillRect(0, 60, W, 500);
      // Animated retro equalizer bars across the background
      for (let i = 0; i < 24; i++) {
        const bh = 70 + Math.abs(Math.sin(progress * 18 + i * 0.7)) * 220;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(250, 204, 21, 0.36)' : 'rgba(56, 189, 248, 0.38)';
        ctx.fillRect(i * 54 + 6, 495 - bh, 38, bh);
      }
      // Subtle giant vinyl silhouette watermark
      ctx.save();
      ctx.globalAlpha = 0.24;
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(W * 0.5, 315, 195, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(W * 0.5, 315, 58, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // Catchphrase ticker line
      ctx.fillStyle = '#facc15';
      ctx.font = 'italic 900 32px Impact, "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('«¿QUÉ PASA, TRONCO? · ¿ME DAS UNA AGÜINCHI?»', W * 0.5, 456);
    } else if (owner.def.id === 'davide') {
      // Italian tricolor meets golden ranch luxury + Russian love flair!
      ctx.fillStyle = 'rgba(22, 163, 74, 0.92)';
      ctx.fillRect(0, 60, W * 0.34, 500);
      ctx.fillStyle = 'rgba(255, 251, 235, 0.94)';
      ctx.fillRect(W * 0.34, 60, W * 0.32, 500);
      ctx.fillStyle = 'rgba(220, 38, 38, 0.92)';
      ctx.fillRect(W * 0.66, 60, W * 0.34, 500);
      // Warm gold wash across center + galloping horse silhouette
      const dw = ctx.createLinearGradient(0, 120, 0, 500);
      dw.addColorStop(0, 'rgba(15, 10, 26, 0.48)');
      dw.addColorStop(0.5, 'rgba(250, 204, 21, 0.25)');
      dw.addColorStop(1, 'rgba(15, 10, 26, 0.65)');
      ctx.fillStyle = dw;
      ctx.fillRect(0, 60, W, 500);
      const hImg = window.PixelSprites?.caballoImg;
      if (hImg && hImg.complete && hImg.naturalWidth > 0) {
        ctx.save();
        ctx.globalAlpha = 0.72;
        ctx.filter = 'sepia(0.8) brightness(0.45)';
        const ch = 340;
        const cw = ch * (hImg.naturalWidth / hImg.naturalHeight);
        const cx = W * 0.5 - cw * 0.5 + (progress - 0.5) * (owner.side === 0 ? 180 : -180);
        ctx.drawImage(hImg, cx, 136, cw, ch);
        ctx.filter = 'none';
        ctx.restore();
      }
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#1a0d02';
      ctx.lineWidth = 6;
      ctx.font = 'italic 900 32px Impact, "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeText('«¿QUÉ QUERÉIS DE TOMAR? · ¡€999!»', W * 0.5, 456);
      ctx.fillText('«¿QUÉ QUERÉIS DE TOMAR? · ¡€999!»', W * 0.5, 456);
    } else if (owner.def.id === 'jose_almacen') {
      const ag = ctx.createLinearGradient(0, 60, 0, 550);
      ag.addColorStop(0, '#18181b');
      ag.addColorStop(0.55, '#78350f');
      ag.addColorStop(1, '#facc15');
      ctx.fillStyle = ag;
      ctx.fillRect(0, 60, W, 500);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      for (let i = 0; i < 8; i++) {
        ctx.fillRect(((progress * 3800 + i * 280) % (W + 400)) - 200, 120 + i * 44, 240, 4);
      }
    } else if (owner.def.id === 'blas') {
      // Crisp blue-gold food-safety projector slide cut-in with allergen shield grid!
      const bg = ctx.createLinearGradient(0, 60, W, 550);
      bg.addColorStop(0, '#082f49');
      bg.addColorStop(0.5, '#0284c7');
      bg.addColorStop(1, '#0c192c');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 60, W, 500);
      // Subtle presentation grid lines
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.22)';
      ctx.lineWidth = 2;
      for (let gx = 40; gx < W; gx += 64) {
        ctx.beginPath(); ctx.moveTo(gx, 60); ctx.lineTo(gx, 560); ctx.stroke();
      }
      for (let gy = 90; gy < 560; gy += 64) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
      }
      // Animated red laser sweep across screen
      const ly = 140 + Math.abs(Math.sin(progress * 10)) * 280;
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, ly); ctx.lineTo(W, ly); ctx.stroke();
      // Giant translucent shield watermark
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(W * 0.5, 130);
      ctx.lineTo(W * 0.5 + 110, 175);
      ctx.lineTo(W * 0.5 + 88, 325);
      ctx.lineTo(W * 0.5, 400);
      ctx.lineTo(W * 0.5 - 88, 325);
      ctx.lineTo(W * 0.5 - 110, 175);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#09060f';
      ctx.lineWidth = 6;
      ctx.font = 'italic 900 32px Impact, "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeText('«¡VAMOS A VER LA DIAPO! · ¡IMPERDONABLE!»', W * 0.5, 456);
      ctx.fillText('«¡VAMOS A VER LA DIAPO! · ¡IMPERDONABLE!»', W * 0.5, 456);
    } else {
      const wash = ctx.createLinearGradient(0, 0, W, 0);
      wash.addColorStop(0, owner.side === 0 ? 'rgba(255,140,20,0.22)' : 'rgba(10,6,22,0.1)');
      wash.addColorStop(0.5, 'rgba(255,210,80,0.08)');
      wash.addColorStop(1, owner.side === 1 ? 'rgba(0,229,255,0.22)' : 'rgba(10,6,22,0.1)');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 60, W, 500);
    }

    for (let i = 0; i < 20; i++) {
      const sy = 96 + i * 22;
      const sx = ((progress * 3200 + i * 195) % (W + 460)) - 230;
      ctx.fillStyle = i % 2 === 0 ? owner.def.accent : '#fff3b0';
      ctx.globalAlpha = 0.3;
      ctx.fillRect(sx, sy, 250, 6);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // Glowing gold double borders on strip
    ctx.strokeStyle = owner.def.accent;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(0, 125);
    ctx.lineTo(W, 82);
    ctx.moveTo(0, 543);
    ctx.lineTo(W, 500);
    ctx.stroke();

    ctx.strokeStyle = '#fff3b0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 125);
    ctx.lineTo(W, 82);
    ctx.moveTo(0, 543);
    ctx.lineTo(W, 500);
    ctx.stroke();

    // HERO PHOTO / COMIC PORTRAIT CUT-IN (centered safely for both 16:9 and mobile portrait!)
    const pImg = images['p_' + owner.def.id];
    const pSize = 356;
    const pxPos = owner.side === 0 ? 186 - slide : W - 186 - pSize + slide;
    const pyPos = 136;

    if (pImg && pImg.complete && pImg.naturalWidth > 0) {
      ctx.save();
      ctx.shadowColor = owner.def.accent;
      ctx.shadowBlur = 44;
      ctx.drawImage(pImg, pxPos, pyPos, pSize, pSize);
      ctx.restore();
      ctx.strokeStyle = '#ffe066';
      ctx.lineWidth = 7;
      ctx.strokeRect(pxPos, pyPos, pSize, pSize);
      ctx.strokeStyle = '#120816';
      ctx.lineWidth = 3;
      ctx.strokeRect(pxPos - 4, pyPos - 4, pSize + 8, pSize + 8);
    }

    // Super name & description typography on opposite side (safe inside x=200..1080!)
    const textX = owner.side === 0 ? 825 : 455;
    ctx.save();
    ctx.translate(textX + sideDir * -slide * 0.25, 315);
    ctx.rotate(-0.032);
    ctx.textAlign = 'center';

    // Top badge pill
    const badgeText = `★ ¡SÚPER DE ${owner.def.name}! ★`;
    ctx.font = '900 24px "Segoe UI", sans-serif';
    const bw = ctx.measureText(badgeText).width + 38;
    ctx.fillStyle = owner.def.accent;
    ctx.strokeStyle = '#120816';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-bw / 2, -112, bw, 38, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#160c02';
    ctx.fillText(badgeText, 0, -85);

    // Huge super title (auto-scaled so long names always fit cleanly inside 4:3 safe zone)
    const fontSize = title.length > 18 ? 50 : title.length > 14 ? 58 : 66;
    ctx.font = `italic 900 ${fontSize}px Impact, "Arial Black", sans-serif`;
    ctx.lineJoin = 'round';
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#2d060b';
    ctx.strokeText(title, 0, -2);
    ctx.fillStyle = '#ffe066';
    ctx.fillText(title, 0, -2);

    // Super description line underneath (wrapped cleanly for readability)
    const desc = owner.def.superDesc || '';
    if (desc) {
      ctx.font = '800 20px "Segoe UI", sans-serif';
      const words = desc.split(' ');
      const lines = [];
      let cur = '';
      for (const w of words) {
        const test = cur ? `${cur} ${w}` : w;
        if (ctx.measureText(test).width > 460 && cur) {
          lines.push(cur);
          cur = w;
        } else {
          cur = test;
        }
      }
      if (cur) lines.push(cur);
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#0d0614';
      ctx.fillStyle = '#f8f5ef';
      lines.slice(0, 2).forEach((ln, idx) => {
        ctx.strokeText(ln, 0, 44 + idx * 28);
        ctx.fillText(ln, 0, 44 + idx * 28);
      });
    }

    // Mini charge/impact bar below text
    const barW = 360;
    const barH = 10;
    ctx.fillStyle = 'rgba(10, 6, 18, 0.9)';
    ctx.strokeStyle = '#ffe066';
    ctx.lineWidth = 2;
    ctx.fillRect(-barW / 2, 108, barW, barH);
    ctx.strokeRect(-barW / 2, 108, barW, barH);
    ctx.fillStyle = owner.def.accent;
    ctx.fillRect(-barW / 2 + 2, 110, (barW - 4) * (1 - progress), barH - 4);

    ctx.restore();
    ctx.restore();
  }

  function drawBanner(main, sub, color) {
    ctx.save();
    ctx.translate(W * 0.5, H * 0.41);
    ctx.fillStyle = 'rgba(10, 6, 20, 0.72)';
    ctx.fillRect(-W * 0.5, -62, W, 118);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-W * 0.5, -62);
    ctx.lineTo(W * 0.5, -62);
    ctx.moveTo(-W * 0.5, 56);
    ctx.lineTo(W * 0.5, 56);
    ctx.stroke();

    ctx.font = 'italic 900 72px Impact, "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#3b090e';
    ctx.strokeText(main, 0, 14);
    ctx.fillStyle = color;
    ctx.fillText(main, 0, 14);

    if (sub) {
      ctx.font = '800 20px "Segoe UI", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(sub, 0, 44);
    }
    ctx.restore();
  }

  // === ARTICULATED 2D COMIC FIGHTER RENDERER ===
  function drawFighter(f) {
    ctx.save();
    // Ground contact shadow
    const hRatio = Math.max(0.4, 1 - (FLOOR_Y - f.y) / 420);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(f.x, FLOOR_Y + 6, 56 * hRatio, 13 * hRatio, 0, 0, Math.PI * 2);
    ctx.fill();

    // Small overhead marker arrow (like Supremos Crew!)
    const markerY = f.y - 238 - (f.headScale - 1) * 48;
    ctx.fillStyle = f.side === 0 ? '#ffe066' : '#00e5ff';
    ctx.strokeStyle = '#120a1f';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(f.x, markerY + 12);
    ctx.lineTo(f.x - 10, markerY - 4);
    ctx.lineTo(f.x + 10, markerY - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Position & facing
    ctx.translate(f.x, f.y);
    ctx.scale(f.facing, 1);

    // Dynamic squash/stretch & pose angles
    const t = f.animTime;
    const isAttacking = ['attack', 'special', 'super'].includes(f.state);
    const bob = f.state === 'idle' ? Math.sin(t * 6.2) * 4.5 : f.state === 'walk' ? Math.abs(Math.sin(t * 14)) * -8 : 0;
    const crouchDrop = f.state === 'crouch' ? 42 : f.state === 'knock' ? 28 : 0;
    let bodyLean = 0;
    let frontArmAngle = -0.35 + Math.sin(t * 6.2) * 0.1;
    let backArmAngle = 0.55 - Math.sin(t * 6.2) * 0.1;
    let frontLegAngle = f.state === 'walk' ? Math.sin(t * 14) * 0.55 : 0.12;
    let backLegAngle = f.state === 'walk' ? -Math.sin(t * 14) * 0.55 : -0.18;

    if (f.state === 'hit') {
      bodyLean = -0.28;
      frontArmAngle = -1.2;
      backArmAngle = 1.1;
    } else if (f.state === 'block') {
      bodyLean = -0.08;
      frontArmAngle = -1.35;
      backArmAngle = -1.05;
    } else if (f.state === 'knock') {
      bodyLean = -0.95;
      frontArmAngle = -1.8;
      backArmAngle = 1.4;
      frontLegAngle = -0.5;
      backLegAngle = 0.4;
    } else if (f.state === 'victory') {
      bodyLean = 0.05;
      frontArmAngle = -2.2 + Math.sin(t * 8) * 0.15;
      backArmAngle = -1.9 - Math.sin(t * 8) * 0.15;
    } else if (f.move?.kind === 'punch') {
      bodyLean = 0.18;
      frontArmAngle = -0.05;
    } else if (f.move?.kind === 'kick' || f.move?.kind === 'nathan_sp2') {
      bodyLean = -0.2;
      frontLegAngle = -1.45;
      backLegAngle = 0.35;
    } else if (f.move?.kind === 'sergio_sp1' || f.move?.kind === 'sergio_super') {
      bodyLean = 0.58;
      frontArmAngle = 1.25;
      backArmAngle = 1.35;
    } else if (isAttacking) {
      bodyLean = 0.22;
      frontArmAngle = -0.05;
      backArmAngle = -0.18;
    }

    // White hit flash
    if (f.flashTimer > 0 && Math.floor(f.flashTimer * 40) % 2 === 0) {
      ctx.filter = 'brightness(2.2) contrast(1.2)';
    }

    ctx.translate(0, bob + crouchDrop);
    ctx.rotate(bodyLean);

    // Uniform palettes matched to each coworker's real photo!
    const pantsCol = f.def.outfit === 'sergio' ? '#2c303a' : '#14151c';
    const torsoCol = f.def.outfit === 'sergio' ? '#363b47' : '#171922';
    const sleeveCol = f.def.outfit === 'sergio' ? '#303440' : '#1e212d';
    const skinCol = f.def.id === 'nathan' ? '#d9a47e' : '#eab896';

    // Helper limb capsule with bold comic ink outline
    const limb = (x1, y1, len, w, ang, fill, shoe = false) => {
      ctx.save();
      ctx.translate(x1, y1);
      ctx.rotate(ang);
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#0e0a16';
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.roundRect(-w / 2, -6, w, len, w * 0.45);
      ctx.fill();
      ctx.stroke();
      if (shoe) {
        ctx.fillStyle = '#0f0f15';
        ctx.beginPath();
        ctx.roundRect(-w * 0.48, len - 14, w * 1.45, 16, 7);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    };

    // Back leg & arm
    limb(-10, -76, 74, 24, backLegAngle, pantsCol, true);
    limb(-8, -142, 56, 20, backArmAngle, sleeveCol, false);

    // Front leg
    limb(12, -76, 76, 25, frontLegAngle, pantsCol, true);

    // Torso (tailored blazer / bartender vest / 3-piece suit!)
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#0e0a16';
    ctx.fillStyle = torsoCol;
    ctx.beginPath();
    ctx.roundRect(-28, -158, 56, 86, 12);
    ctx.fill();
    ctx.stroke();

    if (f.def.outfit === 'sergio') {
      // Crisp white shirt V & dark charcoal tie!
      ctx.fillStyle = '#f8f9fa';
      ctx.beginPath();
      ctx.moveTo(-11, -156);
      ctx.lineTo(13, -156);
      ctx.lineTo(2, -110);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1b1d24';
      ctx.beginPath();
      ctx.moveTo(-3, -154);
      ctx.lineTo(5, -154);
      ctx.lineTo(8, -112);
      ctx.lineTo(1, -104);
      ctx.lineTo(-5, -112);
      ctx.closePath();
      ctx.fill();
      // Suit buttons
      ctx.fillStyle = '#8b95a5';
      ctx.beginPath();
      ctx.arc(4, -92, 3, 0, Math.PI * 2);
      ctx.arc(4, -79, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (f.def.outfit === 'enrico') {
      // Sleek black crew tee V under open black blazer
      ctx.fillStyle = '#0b0c10';
      ctx.beginPath();
      ctx.roundRect(-12, -156, 26, 80, 4);
      ctx.fill();
      // Subtle blazer lapel highlight
      ctx.strokeStyle = '#474c5c';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-12, -154);
      ctx.lineTo(-20, -108);
      ctx.moveTo(14, -154);
      ctx.lineTo(20, -108);
      ctx.stroke();
    } else {
      // Bartender waistcoat buttons (Nathan & Manu!)
      ctx.fillStyle = '#2d3142';
      ctx.beginPath();
      ctx.moveTo(0, -156);
      ctx.lineTo(0, -76);
      ctx.stroke();
      ctx.fillStyle = '#d4af37';
      [-126, -108, -90].forEach((by) => {
        ctx.beginPath();
        ctx.arc(4, by, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Front arm + hands + unique props!
    ctx.save();
    ctx.translate(10, -142);
    ctx.rotate(frontArmAngle + Math.PI * 0.5 * (f.move?.kind === 'punch' || (isAttacking && f.def.outfit !== 'sergio') ? -1 : 0));
    const armLen = f.move?.kind === 'punch' ? 68 : 54;
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#0e0a16';
    ctx.fillStyle = sleeveCol;
    ctx.beginPath();
    ctx.roundRect(-10, -6, 20, armLen, 9);
    ctx.fill();
    ctx.stroke();

    // Forearm detail: Manu's tattoos + smartwatch; Enrico's sand watch!
    if (f.def.id === 'manu') {
      ctx.fillStyle = skinCol;
      ctx.beginPath();
      ctx.roundRect(-9, armLen - 22, 18, 22, 7);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(40,40,55,0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-4, armLen - 20);
      ctx.lineTo(3, armLen - 10);
      ctx.stroke();
      // Smartwatch
      ctx.fillStyle = '#111';
      ctx.fillRect(-10, armLen - 16, 20, 8);
    } else if (f.def.id === 'enrico') {
      // Sand/olive chunky G-Shock watch
      ctx.fillStyle = '#a39f84';
      ctx.strokeStyle = '#0e0a16';
      ctx.lineWidth = 2;
      ctx.fillRect(-11, armLen - 16, 22, 10);
      ctx.strokeRect(-11, armLen - 16, 22, 10);
    }

    // Fist / palm
    ctx.fillStyle = skinCol;
    ctx.strokeStyle = '#0e0a16';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, armLen + 4, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Nathan glowing cyan sweat palm aura!
    if (f.def.id === 'nathan') {
      ctx.fillStyle = 'rgba(0, 229, 255, 0.55)';
      ctx.beginPath();
      ctx.arc(0, armLen + 8, 13 + Math.sin(t * 14) * 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Enrico glowing Grappa Poli bottle when using special/super/victory!
    if (f.def.id === 'enrico' && (f.bottleGlow > 0 || f.state === 'victory')) {
      ctx.save();
      ctx.translate(0, armLen + 8);
      ctx.rotate(-0.4);
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#0e0a16';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-8, -32, 16, 36, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff3b0';
      ctx.fillRect(-5, -18, 10, 12);
      ctx.fillStyle = '#ff5400';
      ctx.beginPath();
      ctx.arc(0, -34, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // HEAD (with real recognizable cropped face + Sergio's GIANT HEAD power!!)
    const hs = f.headScale;
    ctx.save();
    ctx.translate(0, -184 - (hs - 1) * 26);
    ctx.scale(hs, hs);

    // Enrico's bouncing ponytail drawn behind the head!
    if (f.def.id === 'enrico') {
      ctx.fillStyle = '#8b6f47';
      ctx.strokeStyle = '#0e0a16';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-22, -6);
      ctx.quadraticCurveTo(-46, 2 + Math.sin(t * 10) * 6, -42, 24);
      ctx.quadraticCurveTo(-28, 18, -22, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Giant Headbutt golden/violet shockwave aura when Sergio swells his head!
    if (f.def.id === 'sergio' && hs > 1.25) {
      ctx.strokeStyle = hs > 2.4 ? '#ff5400' : '#ffbe2e';
      ctx.lineWidth = 5 / hs;
      ctx.beginPath();
      ctx.arc(2, 0, 44 + Math.sin(t * 24) * 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 3 / hs;
      ctx.beginPath();
      ctx.arc(2, 0, 52, -0.8, 0.8);
      ctx.stroke();
    }

    // Head portrait clipped to crisp oval with comic outline
    const hImg = images['h_' + f.def.id];
    const rx = 31;
    const ry = 35;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.clip();
    if (hImg && hImg.complete && hImg.naturalWidth > 0) {
      ctx.drawImage(hImg, -rx - 2, -ry - 2, rx * 2 + 4, ry * 2 + 4);
    } else {
      ctx.fillStyle = skinCol;
      ctx.fillRect(-rx, -ry, rx * 2, ry * 2);
    }
    ctx.restore();

    ctx.strokeStyle = f.super >= 100 ? '#ffe066' : '#0e0a16';
    ctx.lineWidth = f.super >= 100 ? 4.5 : 4;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Block shield ring
    if (f.state === 'block') {
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.88)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(24, -120, 62, -1.1, 1.1);
      ctx.stroke();
    }

    ctx.restore();
  }

  // === DRAW PROJECTILES ===
  function drawProjectile(pr) {
    ctx.save();
    ctx.translate(pr.x, pr.y);
    const dir = Math.sign(pr.vx || 1);

    if (pr.type === 'grappa' || pr.type === 'grappa_super') {
      const big = pr.type === 'grappa_super';
      ctx.scale(dir * (big ? 2.1 : 1), big ? 2.1 : 1);
      // Fire aura
      ctx.fillStyle = 'rgba(255, 110, 0, 0.85)';
      ctx.beginPath();
      ctx.arc(-6, 0, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe066';
      ctx.beginPath();
      ctx.arc(2, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      // Flaming Poli bottle
      ctx.rotate(Math.PI * 0.48);
      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#120816';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-10, -24, 20, 44, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff3b0';
      ctx.fillRect(-7, -10, 14, 16);
      ctx.fillStyle = '#120816';
      ctx.font = 'bold 7px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('POLI', 0, 1);
    } else if (pr.type === 'sweat' || pr.type === 'sweat_super') {
      const big = pr.type === 'sweat_super';
      ctx.scale(dir, 1);
      const len = big ? 170 : 74;
      const h = big ? 68 : 26;
      const grad = ctx.createLinearGradient(-len, 0, 30, 0);
      grad.addColorStop(0, 'rgba(0, 229, 255, 0)');
      grad.addColorStop(0.55, '#00e5ff');
      grad.addColorStop(1, '#e0fbff');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(-len, -h / 2, len + 26, h, h / 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = big ? 5 : 3;
      ctx.beginPath();
      ctx.arc(16, 0, h * 0.56, -1.2, 1.2);
      ctx.stroke();
    } else if (pr.type === 'phone') {
      ctx.rotate(pr.rot);
      ctx.fillStyle = '#111827';
      ctx.strokeStyle = '#ffe066';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-12, -22, 24, 44, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-9, -17, 18, 32);
      // Tiny crack line!
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-7, -10);
      ctx.lineTo(2, -1);
      ctx.lineTo(6, 8);
      ctx.stroke();
    } else if (pr.type === 'pineapple_super') {
      ctx.rotate(pr.rot * 0.45);
      // Electric aura
      ctx.fillStyle = 'rgba(255, 224, 102, 0.42)';
      ctx.beginPath();
      ctx.arc(0, 0, 68, 0, Math.PI * 2);
      ctx.fill();
      // Leaves crown
      ctx.fillStyle = '#22c55e';
      ctx.strokeStyle = '#0e0a16';
      ctx.lineWidth = 3.5;
      [-22, 0, 22].forEach((ox, i) => {
        ctx.beginPath();
        ctx.moveTo(ox * 0.5, -34);
        ctx.lineTo(ox, -78 + Math.abs(i - 1) * 12);
        ctx.lineTo(ox * 0.5 + 14, -34);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      // Golden pineapple body
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.ellipse(0, 0, 38, 48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Diamond grid
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.5;
      for (let i = -24; i <= 24; i += 16) {
        ctx.beginPath();
        ctx.moveTo(i - 18, -32);
        ctx.lineTo(i + 18, 32);
        ctx.moveTo(i + 18, -32);
        ctx.lineTo(i - 18, 32);
        ctx.stroke();
      }
    } else if (pr.type === 'shockwave') {
      ctx.scale(dir, 1);
      ctx.strokeStyle = '#ffbe2e';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(0, 0, 44, -1.25, 1.25);
      ctx.stroke();
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(-14, 0, 32, -1.15, 1.15);
      ctx.stroke();
    }

    ctx.restore();
  }

  // === MAIN LOOP ===
  function loop(ts) {
    try {
      if (!lastTime) lastTime = ts;
      const dt = Math.min(0.05, (ts - lastTime) / 1000);
      lastTime = ts;

      pollGamepads();

      if (state.screen === 'title') {
        titlePreviewTimer += dt;
        if (titlePreviewTimer > 3.2) {
          titlePreviewTimer = 0;
          titlePreviewIdx = (titlePreviewIdx + 1) % FIGHTERS.length;
          const left = FIGHTERS[titlePreviewIdx];
          const right = FIGHTERS[(titlePreviewIdx + 1) % FIGHTERS.length];
          els.titleLeftImg.src = assetUrl(left.portrait);
          els.titleRightImg.src = assetUrl(right.portrait);
        }
      } else if (state.screen === 'vs') {
        vsTimer -= dt;
        const pct = Math.min(100, Math.max(0, ((VS_DURATION - vsTimer) / VS_DURATION) * 100));
        const fill = document.getElementById('vs-load-fill');
        if (fill) fill.style.width = `${pct}%`;
        if (vsTimer <= 0) {
          startMatch();
        }
      } else if (state.screen === 'cutscene' && cutState) {
        updateAndRenderCutscene(dt);
      } else if (state.screen === 'fight' && match) {
        updateMatch(dt);
        renderMatch();
      }

      justPressed.clear();
    } catch (err) {
      console.error('[MARTINI BATTLE loop error]', err);
    } finally {
      requestAnimationFrame(loop);
    }
  }

  // === EVENT WIRING ===
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    if (!keys.has(e.code)) justPressed.add(e.code);
    keys.add(e.code);

    // Quick global keys
    if (e.code === 'KeyQ' && state.screen !== 'fight') {
      cycleStage(1);
      return;
    }

    if (e.code === 'Escape') {
      if (!els.modalMoves.classList.contains('hidden')) {
        els.modalMoves.classList.add('hidden');
      } else if (state.screen === 'fight' && match?.roundPhase !== 'done') {
        togglePause();
      } else if (state.screen === 'select') {
        setScreen('title');
      }
      return;
    }

    if (state.screen === 'title') {
      const modeBtns = [...document.querySelectorAll('.mode-btn')];
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        state.menuIdx = (state.menuIdx + 1) % modeBtns.length;
        modeBtns.forEach((b, i) => b.classList.toggle('selected', i === state.menuIdx));
        audio.sfxSelect();
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        state.menuIdx = (state.menuIdx - 1 + modeBtns.length) % modeBtns.length;
        modeBtns.forEach((b, i) => b.classList.toggle('selected', i === state.menuIdx));
        audio.sfxSelect();
      } else if (e.code === 'Enter' || e.code === 'Space') {
        state.mode = modeBtns[state.menuIdx].dataset.mode;
        audio.ensure();
        audio.sfxConfirm();
        setScreen('select');
      }
    } else if (state.screen === 'select') {
      if (e.code === 'KeyD' || e.code === 'ArrowRight') {
        state.p1Idx = (state.p1Idx + 1) % FIGHTERS.length;
        if (state.mode !== 'versus' && state.p2Idx === state.p1Idx) state.p2Idx = (state.p1Idx + 1) % FIGHTERS.length;
        audio.sfxSelect();
        renderSelectUI();
      } else if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
        state.p1Idx = (state.p1Idx - 1 + FIGHTERS.length) % FIGHTERS.length;
        if (state.mode !== 'versus' && state.p2Idx === state.p1Idx) state.p2Idx = (state.p1Idx + 1) % FIGHTERS.length;
        audio.sfxSelect();
        renderSelectUI();
      } else if (e.code === 'Enter' || e.code === 'Space') {
        if (state.mode === 'story') startStoryRun();
        else if (state.mode === 'campaign') startCampaignRun(true);
        else showVsIntro();
      }
    } else if (state.screen === 'story') {
      if (e.code === 'Enter' || e.code === 'Space') {
        advanceStoryScene();
      }
    } else if (state.screen === 'cutscene') {
      if (e.code === 'Enter' || e.code === 'Space') {
        advanceCutscene();
      }
    } else if (state.screen === 'vs') {
      if (e.code === 'Enter' || e.code === 'Space') {
        startMatch();
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
  });

  // Title mode buttons
  document.querySelectorAll('.mode-btn').forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      state.menuIdx = idx;
      state.mode = btn.dataset.mode;
      audio.ensure();
      audio.sfxConfirm();
      setScreen('select');
    });
  });

  // Topbar buttons
  els.btnBack.addEventListener('click', () => setScreen('title'));
  els.btnPause.addEventListener('click', togglePause);
  els.btnStageTop.addEventListener('click', () => cycleStage(1));
  els.btnCpu.addEventListener('click', () => {
    state.cpuIdx = (state.cpuIdx + 1) % CPU_LEVELS.length;
    els.lblCpu.textContent = CPU_LEVELS[state.cpuIdx];
    audio.sfxSelect();
    if (state.screen === 'select') renderSelectUI();
  });
  els.selMusic.addEventListener('change', (e) => {
    state.musicChoice = e.target.value;
    syncMusic();
  });
  els.btnSound.addEventListener('click', () => {
    const next = !audio.enabled;
    audio.setEnabled(next);
    els.btnSound.textContent = next ? '🔊 SONIDO ON' : '🔇 SILENCIO';
    els.btnSound.classList.toggle('tb-btn-on', next);
  });
  els.btnTouch.addEventListener('click', () => {
    state.touchOn = !state.touchOn;
    syncTouchDeck();
  });
  const btnPauseFloat = document.getElementById('btn-pause-float');
  if (btnPauseFloat) btnPauseFloat.addEventListener('click', togglePause);
  els.btnMoves.addEventListener('click', () => {
    renderMovesDirectory();
    els.modalMoves.classList.remove('hidden');
  });
  document.getElementById('btn-close-moves').addEventListener('click', () => {
    els.modalMoves.classList.add('hidden');
  });
  els.btnPad.addEventListener('click', () => {
    audio.sfxSelect();
    alert('Conecta un mando Xbox, PlayStation o Bluetooth y pulsa cualquier botón para activarlo automáticamente.');
  });

  // Fullscreen / Theater mode (works even inside iOS Safari or preview panes!)
  const appEl = document.getElementById('app');
  const btnFs = document.getElementById('btn-fullscreen');
  const btnExitFs = document.getElementById('btn-exit-fs');
  function setTheater(on) {
    appEl.classList.toggle('is-fullscreen', on);
    btnExitFs.classList.toggle('hidden', !on);
    if (on) setTimeout(() => window.scrollTo(0, 1), 60);
  }
  btnFs.addEventListener('click', () => {
    audio.sfxSelect();
    const enter = !appEl.classList.contains('is-fullscreen');
    setTheater(enter);
    try {
      if (enter) {
        const req = appEl.requestFullscreen || appEl.webkitRequestFullscreen;
        if (req) req.call(appEl)?.catch?.(() => {});
      } else {
        const ex = document.exitFullscreen || document.webkitExitFullscreen;
        if (document.fullscreenElement && ex) ex.call(document)?.catch?.(() => {});
      }
    } catch (_) {}
  });
  btnExitFs.addEventListener('click', () => {
    setTheater(false);
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    } catch (_) {}
  });
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && appEl.classList.contains('is-fullscreen')) {
      setTheater(false);
    }
  });

  // Stage picker arrows
  els.spPrev.addEventListener('click', (e) => { e.stopPropagation(); cycleStage(-1); });
  els.spNext.addEventListener('click', (e) => { e.stopPropagation(); cycleStage(1); });
  els.stagePicker.addEventListener('click', () => cycleStage(1));
  els.btnFight.addEventListener('click', () => {
    if (state.mode === 'story') startStoryRun();
    else if (state.mode === 'campaign') startCampaignRun(true);
    else showVsIntro();
  });
  document.getElementById('btn-pick-p1').addEventListener('click', () => {
    state.selectTurn = 1;
    audio.sfxSelect();
    renderSelectUI();
  });
  document.getElementById('btn-pick-p2').addEventListener('click', () => {
    if (state.mode === 'story' || state.mode === 'campaign') return;
    state.selectTurn = 2;
    audio.sfxSelect();
    renderSelectUI();
  });
  document.getElementById('btn-pick-rand').addEventListener('click', () => {
    if (state.mode === 'story' || state.mode === 'campaign') {
      const reg = nonBossIndices();
      state.p1Idx = reg[Math.floor(Math.random() * reg.length)];
    } else {
      const others = FIGHTERS.map((_, i) => i).filter((i) => i !== state.p1Idx);
      state.p2Idx = others[Math.floor(Math.random() * others.length)];
    }
    audio.sfxConfirm();
    renderSelectUI();
  });
  screens.story.addEventListener('click', (e) => {
    if (e.target.closest('#btn-story-skip')) return;
    if (state.screen === 'story') advanceStoryScene();
  });
  document.getElementById('btn-story-skip').addEventListener('click', (e) => {
    e.stopPropagation();
    audio.sfxConfirm();
    finishStoryScene();
  });
  screens.cutscene.addEventListener('click', (e) => {
    if (e.target.closest('#btn-cut-skip')) return;
    if (state.screen === 'cutscene') advanceCutscene();
  });
  document.getElementById('btn-cut-skip').addEventListener('click', (e) => {
    e.stopPropagation();
    audio.sfxConfirm();
    finishCutscene();
  });
  screens.vs.addEventListener('click', () => {
    if (state.screen === 'vs') startMatch();
  });

  // Pause modal
  function togglePause() {
    if (state.screen !== 'fight' || !match || match.roundPhase === 'done') return;
    state.paused = !state.paused;
    els.modalPause.classList.toggle('hidden', !state.paused);
  }
  document.getElementById('btn-resume').addEventListener('click', togglePause);
  document.getElementById('btn-restart').addEventListener('click', () => {
    state.paused = false;
    els.modalPause.classList.add('hidden');
    startMatch();
  });
  document.getElementById('btn-to-select').addEventListener('click', () => setScreen('select'));
  document.getElementById('btn-to-title').addEventListener('click', () => setScreen('title'));

  // Victory modal
  document.getElementById('btn-rematch').addEventListener('click', () => {
    const storyComplete = state.mode === 'story' && state.storyLadder.length > 0 && state.storyIdx + 1 >= state.storyLadder.length && state.storyStats.wins >= state.storyLadder.length;
    const campComplete = state.mode === 'campaign' && state.campaignIdx + 1 >= CAMPAIGN_ENEMIES.length && state.campaignStats.wins >= CAMPAIGN_ENEMIES.length;
    if (storyComplete) startStoryRun();
    else if (campComplete) startCampaignRun(true);
    else startMatch();
  });
  document.getElementById('btn-next-rival').addEventListener('click', () => {
    if (state.mode === 'campaign') {
      if (state.campaignIdx + 1 < CAMPAIGN_ENEMIES.length) {
        state.campaignIdx++;
        startCampaignRun(false);
      } else {
        startCampaignRun(true);
      }
      return;
    }
    if (state.mode === 'story') {
      if (state.storyIdx + 1 < state.storyLadder.length) {
        state.storyIdx++;
        state.p2Idx = state.storyLadder[state.storyIdx];
        applyStoryStageAndDifficulty();
        showPreFightStory(showVsIntro);
      } else {
        startStoryRun();
      }
      return;
    }
    state.p2Idx = (state.p2Idx + 1) % FIGHTERS.length;
    if (state.p2Idx === state.p1Idx) state.p2Idx = (state.p2Idx + 1) % FIGHTERS.length;
    showVsIntro();
  });
  document.getElementById('btn-vic-select').addEventListener('click', () => setScreen('select'));

  // On-screen multi-touch controls (supports holding direction while tapping attacks!)
  const touchPointers = new Map(); // pointerId -> keyCode
  function updateTouchKey(pointerId, newCode, btn) {
    const oldCode = touchPointers.get(pointerId);
    if (oldCode === newCode) return;
    if (oldCode) {
      touchPointers.delete(pointerId);
      if (![...touchPointers.values()].includes(oldCode)) {
        keys.delete(oldCode);
      }
      document.querySelectorAll(`.t-btn[data-key="${oldCode}"]`).forEach((b) => b.classList.remove('t-active'));
    }
    if (newCode) {
      touchPointers.set(pointerId, newCode);
      if (!keys.has(newCode)) justPressed.add(newCode);
      keys.add(newCode);
      if (btn) btn.classList.add('t-active');
    }
  }

  document.querySelectorAll('.t-btn[data-key]').forEach((btn) => {
    const code = btn.dataset.key;
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      audio.ensure();
      if (btn.setPointerCapture) {
        try { btn.setPointerCapture(e.pointerId); } catch (_) {}
      }
      updateTouchKey(e.pointerId, code, btn);
    });
    const end = (e) => {
      e.preventDefault();
      updateTouchKey(e.pointerId, null, btn);
    };
    btn.addEventListener('pointerup', end);
    btn.addEventListener('pointercancel', end);
    btn.addEventListener('lostpointercapture', end);
  });

  // === 8-DIRECTION MULTI-TOUCH VIRTUAL D-PAD (TRUE DIAGONALS + FLOATING THUMB KNOB) ===
  const dpad8 = document.getElementById('dpad-8');
  const dpad8Knob = document.getElementById('dpad8-knob');
  const dpad8Segs = dpad8 ? [...dpad8.querySelectorAll('.dpad8-seg')] : [];
  let dpad8PointerId = null;
  const dpad8Keys = new Set();

  function setDpad8State(newCodes, knobX, knobY, dirNames, isDiag) {
    // Release directions no longer held (unless another pointer holds them)
    for (const oldCode of [...dpad8Keys]) {
      if (!newCodes.has(oldCode)) {
        dpad8Keys.delete(oldCode);
        if (![...touchPointers.values()].includes(oldCode)) {
          keys.delete(oldCode);
        }
      }
    }
    // Activate newly pressed directions (triggers dual directions on diagonals!)
    for (const code of newCodes) {
      if (!dpad8Keys.has(code)) {
        dpad8Keys.add(code);
        if (!keys.has(code)) justPressed.add(code);
        keys.add(code);
      }
    }
    if (dpad8) {
      dpad8.classList.toggle('is-active', newCodes.size > 0);
      dpad8.classList.toggle('is-diag', isDiag && newCodes.has('AimLow'));
      dpad8.classList.toggle('is-diag-high', isDiag && newCodes.has('AimHigh'));
    }
    if (dpad8Knob) {
      dpad8Knob.style.transform = `translate3d(${knobX.toFixed(1)}px, ${knobY.toFixed(1)}px, 0)`;
    }
    dpad8Segs.forEach((el) => {
      el.classList.toggle('is-on', dirNames.has(el.dataset.dir));
    });
  }

  function applyDpad8Point(clientX, clientY) {
    if (!dpad8) return;
    const rect = dpad8.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const maxR = rect.width * 0.5;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clampR = Math.min(dist, maxR * 0.62);
    const ang = Math.atan2(dy, dx);
    const kx = dist > 0 ? Math.cos(ang) * clampR : 0;
    const ky = dist > 0 ? Math.sin(ang) * clampR : 0;

    // Comfortable center deadzone (17% of radius) prevents jitter while resting thumb
    if (dist < maxR * 0.17) {
      setDpad8State(new Set(), kx * 0.5, ky * 0.5, new Set(), false);
      return;
    }

    // 8 exact 45-degree sectors (22.5° boundaries)
    const deg = (ang * 180) / Math.PI; // -180..+180 (0=right, 90=down, -90=up)
    const newCodes = new Set();
    const dirNames = new Set();
    let isDiag = false;
    if (deg >= -22.5 && deg < 22.5) {
      newCodes.add('KeyD'); dirNames.add('e');
    } else if (deg >= 22.5 && deg < 67.5) {
      // ↘ Diagonal down-right: NO jump! Low aim + advance right (Tekken d/f)
      newCodes.add('AimLow'); newCodes.add('KeyD'); dirNames.add('e'); dirNames.add('se'); isDiag = true;
    } else if (deg >= 67.5 && deg < 112.5) {
      newCodes.add('KeyS'); dirNames.add('s');
    } else if (deg >= 112.5 && deg < 157.5) {
      // ↙ Diagonal down-left: NO jump! Low aim + low block / retreat (Tekken d/b)
      newCodes.add('AimLow'); newCodes.add('KeyA'); dirNames.add('w'); dirNames.add('sw'); isDiag = true;
    } else if (deg >= 157.5 || deg < -157.5) {
      newCodes.add('KeyA'); dirNames.add('w');
    } else if (deg >= -157.5 && deg < -112.5) {
      // ↖ Diagonal up-left: NO jump! High aim + back/guard (Tekken u/b -> High strike!)
      newCodes.add('AimHigh'); newCodes.add('KeyA'); dirNames.add('w'); dirNames.add('nw'); isDiag = true;
    } else if (deg >= -112.5 && deg < -67.5) {
      newCodes.add('KeyW'); dirNames.add('n');
    } else {
      // ↗ Diagonal up-right: NO jump! High aim + forward (Tekken u/f -> High strike!)
      newCodes.add('AimHigh'); newCodes.add('KeyD'); dirNames.add('e'); dirNames.add('ne'); isDiag = true;
    }
    setDpad8State(newCodes, kx, ky, dirNames, isDiag);
  }

  function releaseDpad8() {
    dpad8PointerId = null;
    setDpad8State(new Set(), 0, 0, new Set(), false);
  }

  if (dpad8) {
    dpad8.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      audio.ensure();
      if (dpad8PointerId !== null) return;
      dpad8PointerId = e.pointerId;
      if (dpad8.setPointerCapture) {
        try { dpad8.setPointerCapture(e.pointerId); } catch (_) {}
      }
      applyDpad8Point(e.clientX, e.clientY);
    });
    dpad8.addEventListener('pointermove', (e) => {
      if (e.pointerId !== dpad8PointerId) return;
      e.preventDefault();
      applyDpad8Point(e.clientX, e.clientY);
    });
    const endDpad = (e) => {
      if (e.pointerId !== dpad8PointerId) return;
      e.preventDefault();
      releaseDpad8();
    };
    dpad8.addEventListener('pointerup', endDpad);
    dpad8.addEventListener('pointercancel', endDpad);
    dpad8.addEventListener('lostpointercapture', endDpad);
  }

  // Auto-enable touch controls on mobile / coarse-pointer devices (still toggleable via topbar!)
  const isTouchDevice =
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    window.innerWidth <= 900;
  if (isTouchDevice) {
    state.touchOn = true;
  }

  // === iOS SAFARI ANTI-ZOOM (kills double-tap zoom & pinch zoom!) ===
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((evt) => {
    document.addEventListener(evt, (e) => e.preventDefault(), { passive: false });
  });
  document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });
  document.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches.length > 1) e.preventDefault();
  }, { passive: false });
  let _lastTouchEnd = 0;
  document.addEventListener('touchend', (e) => {
    if (e.touches && e.touches.length > 0) return;
    const target = e.target;
    if (!target || target.closest('input, select, textarea')) return;
    const now = Date.now();
    const isRapid = now - _lastTouchEnd <= 340;
    _lastTouchEnd = now;
    if (isRapid) {
      e.preventDefault();
      // Keep rapid taps responsive on non-deck click targets (dialogue, VS, buttons!)
      if (!target.closest('.touch-layer')) {
        const clickable = target.closest('button, #screen-cutscene, #screen-vs, #screen-story, .r-card');
        if (clickable && typeof clickable.click === 'function') {
          clickable.click();
        }
      }
    }
  }, { passive: false });

  document.getElementById('btn-clash-mash')?.addEventListener('click', (e) => {
    e.stopPropagation();
    mashSuperClash();
  });
  document.getElementById('super-clash-overlay')?.addEventListener('pointerdown', (e) => {
    if (e.target.closest('#btn-clash-mash')) return;
    mashSuperClash();
  });
  window.addEventListener('keydown', (e) => {
    if (clashState && !clashState.resolved && ['Space', 'Enter', 'KeyR', 'KeyI', 'KeyH', 'KeyJ', 'KeyK'].includes(e.code)) {
      e.preventDefault();
      mashSuperClash();
    }
  });

  // Boot!
  els.titleLeftImg.src = assetUrl(FIGHTERS[0].portrait);
  els.titleRightImg.src = assetUrl(FIGHTERS[1].portrait);
  applyStageBackdrops();
  renderMovesDirectory();
  syncTouchDeck();
  requestAnimationFrame(loop);
  try {
    const _qs = new URLSearchParams(window.location.search);
    if (_qs.get('clash') === '1') {
      state.mode = 'arcade';
      state.p1Idx = 0;
      state.p2Idx = 3;
      setTimeout(() => {
        startMatch();
        setTimeout(() => startSuperClash(match.fighters[0], match.fighters[1]), 180);
      }, 100);
    }
    const _esc = _qs.get('escena');
    if ((_esc === 'jose' || _esc === 'almacen') && CAMPAIGN_ENEMIES.length >= 1) {
      state.mode = 'campaign';
      state.campaignIdx = 0;
      state.stageIdx = CAMPAIGN_ENEMIES[0].stageIdx ?? 3;
      state.cpuIdx = CAMPAIGN_ENEMIES[0].cpuLevel ?? 0;
      if (els.lblCpu) els.lblCpu.textContent = CPU_LEVELS[state.cpuIdx];
      applyStageBackdrops();
      setTimeout(() => {
        const hero = FIGHTERS[state.p1Idx];
        startJoseAlmacenCutscene(hero, CAMPAIGN_ENEMIES[0], showVsIntro);
      }, 120);
    } else if (_esc === 'davide' && CAMPAIGN_ENEMIES.length >= 3) {
      state.mode = 'campaign';
      state.campaignIdx = 1;
      state.stageIdx = 0;
      applyStageBackdrops();
      setTimeout(() => {
        startMattToDavideCutscene(FIGHTERS[state.p1Idx], CAMPAIGN_ENEMIES[1], CAMPAIGN_ENEMIES[2], () => {
          state.campaignIdx = 2;
          state.stageIdx = CAMPAIGN_ENEMIES[2].stageIdx ?? 1;
          state.cpuIdx = CAMPAIGN_ENEMIES[2].cpuLevel ?? 1;
          if (els.lblCpu) els.lblCpu.textContent = CPU_LEVELS[state.cpuIdx];
          applyStageBackdrops();
          showVsIntro();
        });
      }, 120);
    } else if (_esc === 'blas' && CAMPAIGN_ENEMIES.length >= 4) {
      state.mode = 'campaign';
      state.campaignIdx = 2;
      state.stageIdx = 0;
      applyStageBackdrops();
      setTimeout(() => {
        startDavideToBlasCutscene(FIGHTERS[state.p1Idx], CAMPAIGN_ENEMIES[2], CAMPAIGN_ENEMIES[3], () => {
          state.campaignIdx = 3;
          state.stageIdx = CAMPAIGN_ENEMIES[3].stageIdx ?? 0;
          state.cpuIdx = CAMPAIGN_ENEMIES[3].cpuLevel ?? 2;
          if (els.lblCpu) els.lblCpu.textContent = CPU_LEVELS[state.cpuIdx];
          applyStageBackdrops();
          showVsIntro();
        });
      }, 120);
    } else if (_esc === 'cafes') {
      state.mode = 'campaign';
      state.campaignIdx = 3;
      state.stageIdx = 0;
      applyStageBackdrops();
      setTimeout(() => {
        startCafesEntradaCutscene(FIGHTERS[state.p1Idx], () => setScreen('title'));
      }, 120);
    } else if (_esc === 'minijuego' || _esc === 'cafe') {
      state.mode = 'campaign';
      state.campaignIdx = 3;
      state.stageIdx = 0;
      applyStageBackdrops();
      setTimeout(() => {
        window.MartiniCafe?.open({ fromStory: false, heroId: FIGHTERS[state.p1Idx]?.id || 'enrico' });
      }, 120);
    } else if (_esc === 'cafes_cierre') {
      state.mode = 'campaign';
      state.campaignIdx = 3;
      state.stageIdx = 0;
      applyStageBackdrops();
      setTimeout(() => {
        startCafesCierreCutscene(FIGHTERS[state.p1Idx], () => setScreen('title'));
      }, 120);
    } else if (_esc === 'cartones' || _esc === 'raul' || _esc === 'pablo') {
      state.mode = 'campaign';
      state.campaignIdx = 3;
      state.stageIdx = 3; // Almacén
      applyStageBackdrops();
      const _suerte = _qs.get('suerte');
      const forceLuck = _suerte === 'si' ? true : _suerte === 'no' ? false : null;
      setTimeout(() => {
        startRaulPabloEventCutscene(FIGHTERS[state.p1Idx], () => setScreen('title'), forceLuck);
      }, 120);
    }
  } catch (_) {}
})();
