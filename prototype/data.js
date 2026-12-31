// ===== IRON EMPIRE (prototipo "Gimnasio de barrio") - DATOS =====
// Textos bilingües como { es, en }: se resuelven con tx() al dibujar.

var lang = (function () {
  try { var s = localStorage.getItem('ironEmpireLang'); if (s === 'es' || s === 'en') return s; } catch (e) {}
  var n = ((typeof navigator !== 'undefined' && navigator.language) || 'es').toLowerCase();
  return n.indexOf('es') === 0 ? 'es' : 'en';
})();
function L(es, en) { return lang === 'en' ? en : es; }
function tx(v) { return v && typeof v === 'object' ? v[lang] : v; }

// ----- Máquinas y comodidades. w/h en baldosas; el cliente las usa desde adentro de la huella -----
const ITEMS = {
  mat:       { name: { es: 'Colchoneta', en: 'Mat' },            w: 2, h: 1, cost: 2500,  lvl: 1, pose: 'abs' },
  dumbbell:  { name: { es: 'Mancuernas', en: 'Dumbbells' },      w: 2, h: 1, cost: 4000,  lvl: 1, pose: 'curl' },
  bench:     { name: { es: 'Banco plano', en: 'Flat bench' },    w: 2, h: 1, cost: 6000,  lvl: 1, pose: 'bench' },
  bike:      { name: { es: 'Bici fija', en: 'Exercise bike' },   w: 1, h: 1, cost: 5500,  lvl: 2, pose: 'bike' },
  rack:      { name: { es: 'Jaula de sentadillas', en: 'Squat rack' }, w: 1, h: 2, cost: 9000,  lvl: 3, pose: 'squat' },
  bag:       { name: { es: 'Bolsa de boxeo', en: 'Punching bag' }, w: 2, h: 1, cost: 12000, lvl: 4, pose: 'punch' },
  treadmill: { name: { es: 'Cinta', en: 'Treadmill' },           w: 2, h: 1, cost: 20000, lvl: 5, pose: 'run' },
  cable:     { name: { es: 'Polea', en: 'Cable machine' },       w: 2, h: 1, cost: 28000, lvl: 6, pose: 'pull' },
  legpress:  { name: { es: 'Prensa', en: 'Leg press' },          w: 2, h: 1, cost: 42000, lvl: 8, pose: 'press' },
  ring:      { name: { es: 'Ring', en: 'Boxing ring' },          w: 3, h: 3, cost: 95000, lvl: 10, pose: 'spar' },

  plant:     { name: { es: 'Potus', en: 'Pothos plant' },        w: 1, h: 1, cost: 1200,  lvl: 1, comfort: 3 },
  water:     { name: { es: 'Dispenser de agua', en: 'Water cooler' }, w: 1, h: 1, cost: 2500, lvl: 2, comfort: 5 },
  fan:       { name: { es: 'Ventilador', en: 'Fan' },            w: 1, h: 1, cost: 4000,  lvl: 3, comfort: 6 },
  speaker:   { name: { es: 'Parlante', en: 'Speaker' },          w: 1, h: 1, cost: 9000,  lvl: 4, comfort: 7 },
  buffet:    { name: { es: 'Buffet', en: 'Snack bar' },          w: 2, h: 1, cost: 26000, lvl: 5, comfort: 4, sells: 0.35 }
};
const COMFORT_RADIUS = 2.6;
const ITEM_LEVELS = [
  { es: 'Usada', en: 'Second-hand' }, { es: 'Nueva', en: 'New' }, { es: 'Profesional', en: 'Pro' }
];
const ITEM_UPGRADE_MULT = [0, 0.9, 2.2];   // costo de pasar al nivel 2 y 3, sobre el precio base
const BREAK_CHANCE = [0.045, 0.022, 0.009];

// ----- Lo que busca cada socio -----
const GOALS = {
  fuerza:  { name: { es: 'Quiere fuerza', en: 'Wants strength' },       uses: ['bench', 'rack', 'dumbbell', 'cable'], lvl: 1 },
  salud:   { name: { es: 'Viene por la espalda', en: 'Here for their back' }, uses: ['mat', 'dumbbell', 'bike', 'cable'], lvl: 1 },
  piernas: { name: { es: 'Quiere piernas', en: 'Wants legs' },          uses: ['rack', 'bike', 'mat', 'legpress'], lvl: 2 },
  cardio:  { name: { es: 'Quiere aire', en: 'Wants stamina' },          uses: ['bike', 'treadmill', 'bag'], lvl: 2 },
  pelea:   { name: { es: 'Quiere guantes', en: 'Wants to box' },        uses: ['bag', 'ring', 'dumbbell', 'mat'], lvl: 4 }
};

// ----- Etapas del local: cada una agranda y cambia la arquitectura -----
const TIERS = [
  { name: { es: 'El garage', en: 'The garage' },                    W: 6,  H: 6,  wall: 2.3, cost: 0,      lvl: 1,  rent: 1500,  mult: 1 },
  { name: { es: 'Gimnasio de barrio', en: 'Neighborhood gym' },     W: 8,  H: 7,  wall: 2.6, cost: 12000,  lvl: 4,  rent: 4500,  mult: 1.5 },
  { name: { es: 'El club', en: 'The club' },                        W: 10, H: 9,  wall: 3.0, cost: 75000,  lvl: 8,  rent: 14000, mult: 2.4 },
  { name: { es: 'Templo de hierro', en: 'Iron temple' },            W: 12, H: 11, wall: 3.5, cost: 260000, lvl: 12, rent: 38000, mult: 4 }
];
const DOOR_X = 2;

// ----- Los barrios: cada sucursal es un gimnasio completo, con su gente, su alquiler y su cuadra -----
// x/y: lugar en el mapa (0 a 100). goals: qué busca la gente de ahí (repetido = más común). start: lo que viene con el local.
const HOODS = [
  { id: 'colegiales', name: { es: 'Colegiales', en: 'Colegiales' }, x: 24, y: 27, cost: 0, lvl: 1, tier: 0, rent: 1, pay: 1, crowd: 1, mood: 0,
    goals: ['fuerza', 'salud', 'piernas', 'cardio', 'pelea'], ride: { k: 'bus', n: '60', body: '#c8372d', roof: '#f2b91d' },
    about: { es: 'Donde empezó todo. Vecinos de siempre, y el 60 en la puerta.', en: 'Where it all began. The usual neighbors, and the 60 at the door.' },
    crew: { cleaner: 'Nelly', coach: 'Raúl', fixer: 'El Tano', manager: 'Graciela', guard: 'Pulpo' } },
  { id: 'boca', name: { es: 'La Boca', en: 'La Boca' }, x: 78, y: 80, cost: 40000, lvl: 6, tier: 1, rent: 0.7, pay: 0.9, crowd: 1.1, mood: 4,
    goals: ['pelea', 'pelea', 'pelea', 'fuerza', 'fuerza', 'piernas'], ride: { k: 'bus', n: '64', body: '#2f7fc0', roof: '#eef1f2' }, start: [['bag', 0, 0, 0], ['dumbbell', 0, 3, 1]],
    about: { es: 'Piden bolsa y guantes. Alquiler barato, pase barato.', en: 'They want bags and gloves. Cheap rent, cheap passes.' },
    crew: { cleaner: 'Chela', coach: 'Tito', fixer: 'El Gringo', manager: 'Yolanda', guard: 'Rulo' } },
  { id: 'caballito', name: { es: 'Caballito', en: 'Caballito' }, x: 36, y: 68, cost: 110000, lvl: 8, tier: 1, rent: 1.1, pay: 1, crowd: 1.7, mood: 0,
    goals: ['salud', 'salud', 'salud', 'cardio', 'cardio', 'piernas'], ride: { k: 'tram' }, start: [['mat', 0, 0, 0], ['mat', 0, 1, 0], ['bike', 7, 0, 0]],
    about: { es: 'Familias enteras. Viene muchísima gente: colchonetas, bicis y cintas.', en: 'Whole families. Big crowds: mats, bikes and treadmills.' },
    crew: { cleaner: 'Elsa', coach: 'Damián', fixer: 'Coco', manager: 'Silvina', guard: 'Tanque' } },
  { id: 'palermo', name: { es: 'Palermo', en: 'Palermo' }, x: 54, y: 34, cost: 240000, lvl: 10, tier: 1, rent: 2, pay: 1.9, crowd: 1, mood: -9,
    goals: ['cardio', 'cardio', 'piernas', 'piernas', 'salud', 'fuerza'], ride: { k: 'bus', n: '39', body: '#eef1f2', roof: '#c8372d' }, start: [['bike', 7, 0, 0], ['mat', 0, 0, 0], ['plant', 7, 6, 0]],
    about: { es: 'Pagan casi el doble, pero se quejan de todo. Tiene que estar impecable.', en: 'They pay almost double and complain about everything. Keep it spotless.' },
    crew: { cleaner: 'Dora', coach: 'Santi', fixer: 'Kike', manager: 'Juana', guard: 'Ramón' } },
  { id: 'micro', name: { es: 'Microcentro', en: 'Downtown' }, x: 80, y: 49, cost: 480000, lvl: 13, tier: 2, rent: 1.8, pay: 1.7, crowd: 1.3, mood: -3, lunch: true,
    goals: ['cardio', 'cardio', 'fuerza', 'fuerza', 'salud', 'pelea'], ride: { k: 'taxi' }, start: [['treadmill', 0, 0, 1], ['bench', 2, 0, 1], ['bike', 9, 0, 0]],
    about: { es: 'Oficinistas. Caen todos juntos al mediodía y tienen una hora.', en: 'Office workers. They all show up at noon and have one hour.' },
    crew: { cleaner: 'Zulma', coach: 'Marcos', fixer: 'Beto', manager: 'Miriam', guard: 'Oso' } }
];
const MAP_LVL = 6;      // antes de esto el mapa ni aparece

// ----- Gente que manda una visita del barrio: vienen al otro día y se los reconoce -----
const KINDS = {
  driver:  { goal: 'salud', tag: { es: 'Chofer del 60', en: 'Drives the 60' }, look: { shirt: 8, shorts: 1, long: true } },
  osvaldo: { goal: 'salud', name: 'Don Osvaldo', tag: { es: 'El vecino de enfrente', en: 'From across the street' }, look: { skin: 0, hair: 1, hairC: 4, shirt: 4, shorts: 3, long: true, sleeve: true } },
  suit:    { goal: 'cardio', tag: { es: 'Del piso 14', en: 'From the 14th floor' }, look: { shirt: 9, shorts: 0, long: true, sleeve: true } }
};

// ----- Arreglos del local: 4 partes, 3 mejoras cada una. Todas se ven. -----
const PARTS = {
  sign:   { name: { es: 'Cartel', en: 'Sign' },    why: { es: 'Entra más gente nueva', en: 'Brings in more new people' }, cost: [1500, 9000, 40000],
            steps: [{ es: 'Cartón con fibrón', en: 'Cardboard and marker' }, { es: 'Pintado a mano', en: 'Hand-painted' }, { es: 'Cartel luminoso', en: 'Lightbox' }, { es: 'Marquesina', en: 'Marquee' }] },
  walls:  { name: { es: 'Paredes', en: 'Walls' },  why: { es: 'Llegan con mejor humor', en: 'People arrive in a better mood' }, cost: [2000, 12000, 50000],
            steps: [{ es: 'Revoque caído', en: 'Peeling plaster' }, { es: 'Esmalte a dos tonos', en: 'Two-tone enamel' }, { es: 'Franjas del club', en: 'Club stripes' }, { es: 'Mural', en: 'Mural' }] },
  lights: { name: { es: 'Luces', en: 'Lights' },   why: { es: 'De noche rinden más', en: 'Better evenings' }, cost: [2000, 11000, 45000],
            steps: [{ es: 'Lamparita pelada', en: 'Bare bulb' }, { es: 'Tubos', en: 'Tube lights' }, { es: 'Campanas esmaltadas', en: 'Enamel lamps' }, { es: 'Neón', en: 'Neon' }] },
  floor:  { name: { es: 'Piso', en: 'Floor' },     why: { es: 'Se ensucia menos', en: 'Gets dirty less often' }, cost: [3500, 15000, 60000],
            steps: [{ es: 'Cemento', en: 'Concrete' }, { es: 'Damero', en: 'Checkerboard' }, { es: 'Parquet', en: 'Parquet' }, { es: 'Caucho', en: 'Rubber' }] }
};

// ----- Gente que trabaja -----
const STAFF = {
  cleaner: { name: { es: 'Nelly', en: 'Nelly' }, job: { es: 'Limpieza', en: 'Cleaning' },       why: { es: 'Limpia sola las manchas', en: 'Cleans up spills on her own' }, wage: 900,  lvl: 2, color: '#e86f8a' },
  coach:   { name: { es: 'Raúl', en: 'Raúl' },   job: { es: 'Profe', en: 'Coach' },             why: { es: 'Quien entrena cerca suyo sale más contento', en: 'Anyone training near him leaves happier' }, wage: 1800, lvl: 3, color: '#f2b91d' },
  fixer:   { name: { es: 'El Tano', en: 'Tano' }, job: { es: 'Mantenimiento', en: 'Maintenance' }, why: { es: 'Arregla gratis lo que se rompe', en: 'Repairs breakdowns for free' }, wage: 1500, lvl: 5, color: '#3f7fc4' },
  manager: { name: { es: 'Graciela', en: 'Graciela' }, job: { es: 'Encargada', en: 'Manager' }, why: { es: 'Limpia y arregla. En las sucursales donde no estás, además compra máquinas y mejora el local con la plata de esa caja', en: 'Cleans and repairs. In branches you\'re not in, she also buys machines and improves the place with that till\'s money' }, wage: 1300, lvl: 6, color: '#17b2a4' },
  guard: { name: { es: 'Pulpo', en: 'Pulpo' }, job: { es: 'Seguridad', en: 'Security' }, why: { es: 'De día está en la puerta. De noche corre a los ladrones, si no se duerme', en: 'At the door by day. At night he chases off thieves, if he stays awake' }, wage: 1000, lvl: 6, color: '#22262e' }
};

// ----- Robos: muy de vez en cuando, y recién cuando hay algo que valga la pena -----
// Siempre avisan antes (WARNING), siempre es una sola máquina, nunca socios ni plata, y se puede recuperar.
const HEIST = {
  lvl: 7, wait: 2, gap: 6, first: 0.35, chance: 0.12,            // nivel, días desde el aviso, días entre robos, chance por noche
  risk: { alarm: 0.5, guard: 0.4 },                              // cuánto baja la chance de que te elijan
  away: { none: 0.9, alarm: 0.4, guard: 0.2, both: 0.05 },       // si no estás mirando, chance de que se la lleven
  nerve: 7, alarmNerve: 4, shoutCd: 1.4, work: 5, asleep: 0.15,
  loot: ['dumbbell', 'bench', 'bike', 'bag', 'treadmill', 'speaker', 'fan'], maxValue: 45000
};
const ALARM_COST = 6000;       // por la etapa del local
const WARNING = { who: { es: 'Betty, la de la ferretería', en: 'Betty, from the hardware store' }, text: { es: '«Anoche me entraron. Se llevaron hasta el mate. Vos que tenés máquinas lindas, cuidate.»', en: '"I got robbed last night. They even took my mate. You\'ve got nice machines, so watch out."' },
  a: { t: { es: 'Gracias por avisar', en: 'Thanks for the warning' }, xp: 4, r: { es: 'Ya podés contratar seguridad en Gente y poner una alarma en El local.', en: 'You can now hire security under People and fit an alarm under The gym.' } },
  b: { t: { es: 'Acá no pasa nada', en: 'Nothing ever happens here' }, r: { es: '«Eso decía yo.» Igual te dejó anotado: seguridad en Gente, alarma en El local.', en: '"That\'s what I used to say." She left you a note: security under People, alarm under The gym.' } } };

// ----- Precio del pase -----
const PRICES = [
  { name: { es: 'Barato', en: 'Cheap' },  pay: 700,  mood: 8,   crowd: 1.35 },
  { name: { es: 'Normal', en: 'Fair' },   pay: 1000, mood: 0,   crowd: 1 },
  { name: { es: 'Caro', en: 'Pricey' },   pay: 1500, mood: -12, crowd: 0.6 }
];

const NAMES = ['Marta', 'Cacho', 'Nahuel', 'Yami', 'Ramiro', 'Susana', 'Brenda', 'Osvaldo', 'Lautaro', 'Mica', 'Rulo', 'Gaby', 'Toto', 'Vane', 'Colo',
  'Pocha', 'Germán', 'Sol', 'Walter', 'Juli', 'Norma', 'Fede', 'Cintia', 'Bruno', 'Mirta', 'Axel', 'Pato', 'Romi', 'Hugo', 'Dai', 'Quique', 'Nati',
  'Beto', 'Lore', 'Chino', 'Moni', 'Tincho', 'Ale', 'Coca', 'Emi', 'Facu', 'Guille', 'Ine', 'Kevin', 'Luján', 'Maxi', 'Nico', 'Olga', 'Rocío', 'Tomi'];

const SAY = {
  missing: [{ es: '¿No hay {x}?', en: 'Where\'s the {x}?' }, { es: 'Falta {x} acá', en: 'No {x} here' }],
  broken:  [{ es: 'Está rota…', en: 'It\'s broken…' }, { es: 'Otra vez rota', en: 'Broken again' }],
  wait:    [{ es: '¿Te falta mucho?', en: 'You almost done?' }, { es: '¿Alternamos?', en: 'Can I work in?' }, { es: '¿Cuántas te quedan?', en: 'How many sets left?' }],
  bored:   [{ es: 'Me cansé de esperar', en: 'Done waiting' }],
  good:    [{ es: '¡Una más!', en: 'One more!' }, { es: '¡Vamos!', en: 'Let\'s go!' }, { es: 'Salió fácil', en: 'Easy' }, { es: 'Hoy subo peso', en: 'Going heavier' }],
  dirt:    [{ es: 'Che, esto está sucio', en: 'This is filthy' }],
  bye:     [{ es: '¡Mañana vuelvo!', en: 'See you tomorrow!' }, { es: 'Quedé destruido', en: 'I\'m wrecked' }],
  bad:     [{ es: 'No vuelvo más', en: 'Not coming back' }, { es: 'Qué desastre', en: 'What a mess' }],
  help:    [{ es: '¡Gracias, capo!', en: 'Thanks, boss!' }, { es: '¡Ahora sí!', en: 'That\'s it!' }],
  flyer:   [{ es: 'Vengo por el volante', en: 'I got the flyer' }, { es: 'A ver qué tal es', en: 'Let\'s see this place' }],
  took:    [{ es: 'Ah, mirá', en: 'Oh, nice' }, { es: 'Después paso', en: 'I\'ll drop by' }, { es: '¿Hay duchas?', en: 'Got showers?' }, { es: 'Lo pego en la heladera', en: 'Going on the fridge' }],
  rival:   [{ es: '¡{x}, primera clase gratis!', en: '{x}! First class free!' }, { es: '¡Conocé {x}!', en: 'Come see {x}!' }],
  mate:    [{ es: '¿Un mate? Dale, un ratito', en: 'Some mate? Sure, just a minute' }],
  bus:     [{ es: '¡Chau, 60!', en: 'Bye, 60!' }, { es: '¡Ahí va el 60!', en: 'There goes the 60!' }, { es: '¡Buen viaje!', en: 'Safe trip!' }],
  food:    [{ es: '¿Hay de humita?', en: 'Any corn ones?' }, { es: '¡Qué bien pican!', en: 'Nice and spicy!' }, { es: 'Una más y sigo', en: 'One more, then I train' }],
  sneak:   [{ es: 'Shhh…', en: 'Shhh…' }, { es: '¿Trajiste la llave 14?', en: 'Did you bring the wrench?' }, { es: 'No hagas ruido', en: 'Keep it down' }, { es: 'Esa, esa', en: 'That one, that one' }],
  haul:    [{ es: '¡Pesa un montón!', en: 'This weighs a ton!' }, { es: 'Con las piernas, no con la espalda', en: 'Lift with your legs' }, { es: 'Cuidado el marco', en: 'Mind the door' }],
  scared:  [{ es: '¿Escuchaste?', en: 'Did you hear that?' }, { es: '¡Nos vieron!', en: 'They saw us!' }, { es: '¡Apurate!', en: 'Hurry up!' }],
  run:     [{ es: '¡Rajemos!', en: 'Run for it!' }, { es: '¡Dejala, dejala!', en: 'Drop it, drop it!' }],
  guard:   [{ es: '¡Eh, ustedes!', en: 'Hey, you two!' }, { es: '¡Vengan para acá!', en: 'Get over here!' }],
  asleep:  [{ es: 'Zzz…', en: 'Zzz…' }],
  candle:  [{ es: '¿Quién está ahí?', en: 'Who\'s there?' }, { es: '¡No veo la barra!', en: 'I can\'t see the bar!' }]
};

// ----- Visitas del barrio: una por día, desde el segundo -----
// money va multiplicado por la etapa del local.
const STORIES = [
  { who: { es: 'Don Osvaldo, de enfrente', en: 'Don Osvaldo, from across the street' }, text: { es: '«Pibe, las pesas me hacen temblar el televisor. Arreglalo o llamo a la comuna.»', en: '"Kid, your weights are shaking my TV. Fix it or I\'m calling the city."' },
    a: { t: { es: 'Le pongo gomas al piso', en: 'Put rubber down' }, money: -2000, xp: 8, r: { es: 'Te trajo una docena de facturas.', en: 'He brought you a dozen pastries.' } },
    b: { t: { es: 'Lo invito a entrenar gratis', en: 'Invite him to train for free' }, mood: -4, send: ['osvaldo', 1], r: { es: 'Mañana viene. En camisa.', en: 'He\'s coming tomorrow. In a dress shirt.' } } },
  { who: { es: 'La profe de la escuela 14', en: 'The teacher from School 14' }, text: { es: '«¿Nos prestás el salón para el acto? Son veinte chicos y una bandera.»', en: '"Can we borrow the room for the school play? It\'s twenty kids and a flag."' },
    a: { t: { es: 'Obvio, pasen', en: 'Of course, come in' }, dirt: 5, dirtK: 3, guests: 3, r: { es: 'Quedó papel picado hasta en la polea. Los padres, encantados.', en: 'Confetti everywhere. The parents loved it.' } },
    b: { t: { es: 'Esta vez no puedo', en: 'Not this time' }, r: { es: 'Entendió. Más o menos.', en: 'She understood. More or less.' } } },
  { who: { es: 'Un flaco con un bolso', en: 'A guy with a duffel bag' }, text: { es: '«Tengo unos discos importados. No preguntes de dónde.»', en: '"I\'ve got imported plates. Don\'t ask where from."' },
    a: { t: { es: 'Los compro', en: 'Buy them' }, money: -3000, gamble: { p: 0.55, win: { mood: 14, xp: 14, r: { es: 'Eran buenos en serio. Todos chochos.', en: 'They were the real thing. Everyone\'s thrilled.' } }, lose: { mood: -4, r: { es: 'Eran de telgopor pintado.', en: 'They were painted styrofoam.' } } } },
    b: { t: { es: 'Paso', en: 'I\'ll pass' }, r: { es: 'Se fue silbando.', en: 'He left whistling.' } } },
  { who: { es: 'Brisa, 2.400 seguidores', en: 'Brisa, 2,400 followers' }, text: { es: '«Te hago un video si me dejás grabar en hora pico.»', en: '"I\'ll make you a video if I can film at rush hour."' },
    a: { t: { es: 'Dale, grabá', en: 'Sure, film away' }, mood: -8, guests: 4, r: { es: 'Molestó a medio gimnasio, pero lo vio todo el barrio.', en: 'She annoyed half the gym, but the whole neighborhood saw it.' } },
    b: { t: { es: 'Mejor a la mañana', en: 'Mornings only' }, guests: 1, r: { es: 'Salió oscuro. Algo es algo.', en: 'It came out dark. Better than nothing.' } } },
  { hood: 'colegiales', who: { es: 'El colectivero del 60', en: 'The number 60 bus driver' }, text: { es: '«Somos cinco choferes con la espalda a la miseria. ¿Hay precio?»', en: '"There\'s five of us drivers with wrecked backs. Any discount?"' },
    a: { t: { es: 'Precio de amigos', en: 'Friends\' price' }, money: -1500, send: ['driver', 5], honk: true, r: { es: 'Hoy y mañana, el 60 te va a saludar con la bocina.', en: 'Today and tomorrow, the 60 will honk hello.' } },
    b: { t: { es: 'El pase vale lo mismo para todos', en: 'Same price for everyone' }, send: ['driver', 1], r: { es: 'Mañana viene uno solo, a ver.', en: 'Just one is coming tomorrow, to check it out.' } } },
  { at: 19.3, who: { es: 'Se cortó la luz', en: 'Power cut' }, text: { es: 'Toda la cuadra a oscuras. Adentro hay gente a mitad de la serie.', en: 'The whole block is dark. People are mid-set.' },
    a: { t: { es: 'Alquilo un grupo electrógeno', en: 'Rent a generator' }, dark: 'gen', money: -2500, mood: 8, r: { es: 'El único local con luz de la cuadra.', en: 'The only place on the block with lights on.' } },
    b: { t: { es: 'Velas y a seguir', en: 'Candles, keep going' }, dark: 'candle', yell: 'candle', gamble: { p: 0.5, win: { mood: 12, xp: 10, r: { es: 'Fue la mejor clase del año.', en: 'Best session of the year.' } }, lose: { mood: -10, dirt: 3, r: { es: 'Cera en todas las colchonetas.', en: 'Wax on every mat.' } } } } },
  { who: { es: 'Tu tía', en: 'Your aunt' }, text: { es: '«Nene, traje empanadas para los muchachos. Son sesenta.»', en: '"I brought empanadas for everyone. There\'s sixty."' },
    a: { t: { es: 'Que coman todos', en: 'Everybody eats' }, yell: 'food', mood: 12, dirt: 3, r: { es: 'Nadie entrenó. Todos felices.', en: 'Nobody trained. Everyone\'s happy.' } },
    b: { t: { es: 'Las vendemos', en: 'Sell them' }, money: 2500, mood: -2, r: { es: 'Tu tía se enteró. Suerte el domingo.', en: 'Your aunt found out. Good luck on Sunday.' } } },
  { hood: 'boca', who: { es: 'El utilero del club', en: 'The club\'s kit man' }, text: { es: '«Hoy juega la primera. ¿Ponés la radio fuerte?»', en: '"Big match today. Will you turn the radio up?"' },
    a: { t: { es: 'A todo volumen', en: 'Full blast' }, gamble: { p: 0.6, win: { mood: 16, dirt: 2, r: { es: 'Ganaron en el descuento. Siguen abrazados.', en: 'Won it in stoppage time. They\'re still hugging.' } }, lose: { mood: -8, r: { es: 'Perdieron. Nadie habla. La bolsa la está pagando.', en: 'They lost. Nobody\'s talking. The punching bag is paying for it.' } } } },
    b: { t: { es: 'Acá se entrena', en: 'We train here' }, mood: -3, r: { es: 'Lo escucharon igual, en el teléfono.', en: 'They listened anyway, on a phone.' } } },
  { hood: 'caballito', who: { es: 'Los ajedrecistas del parque', en: 'The chess players from the park' }, text: { es: '«Somos seis y hace treinta años que estamos sentados. ¿Hay precio?»', en: '"There\'s six of us and we\'ve been sitting for thirty years. Any discount?"' },
    a: { t: { es: 'Precio de grupo', en: 'Group rate' }, money: -1500, guests: 5, r: { es: 'Mañana vienen. Piensan cada serie veinte minutos.', en: 'They\'re coming tomorrow. They think about each set for twenty minutes.' } },
    b: { t: { es: 'Paso', en: 'No thanks' }, r: { es: '«Jaque», dijo uno, y se fueron.', en: '"Check," said one, and they left.' } } },
  { hood: 'palermo', who: { es: 'Una chica con un salchicha', en: 'A girl with a dachshund' }, text: { es: '«¿Son pet friendly? Fideo entrena conmigo.»', en: '"Are you pet friendly? Noodle trains with me."' },
    a: { t: { es: 'Que pase Fideo', en: 'Let Noodle in' }, mood: 12, dirt: 3, guests: 2, r: { es: 'Lo quieren más que a vos. Dejó recuerdos.', en: 'They like him more than you. He left souvenirs.' } },
    b: { t: { es: 'Solo humanos', en: 'Humans only' }, mood: -5, r: { es: 'Te puso una estrella. Fideo también.', en: 'She left one star. So did Noodle.' } } },
  { hood: 'micro', who: { es: 'El gerente del piso 14', en: 'The manager from the 14th floor' }, text: { es: '«Me piden bienestar corporativo. ¿Te mando seis empleados?»', en: '"I\'ve been told to do corporate wellness. Can I send you six employees?"' },
    a: { t: { es: 'Mandalos', en: 'Send them over' }, send: ['suit', 6], r: { es: 'Mañana vienen. De camisa y pantalón de vestir.', en: 'They\'re coming tomorrow. In dress shirts and slacks.' } },
    b: { t: { es: 'Que paguen por adelantado', en: 'Pay up front' }, money: 3000, send: ['suit', 2], r: { es: 'Pagó. Vienen dos.', en: 'He paid. Two are coming.' } } }
];

if (typeof module !== 'undefined') module.exports = {};
