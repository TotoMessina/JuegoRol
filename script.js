// ===========================================
// 1. Datos del juego: Nodos de la historia
// ===========================================
const gameData = {
    // ---------- INICIO ----------
    start: {
        sceneType: "forest",
        locationName: "Bosque Susurrante",
        text: "Te encuentras en la encrucijada del Bosque Susurrante. El viento trae un antiguo olor a magia. Debes recuperar el Amuleto de Eldoria, robado por las Sombras hace eones. Los árboles parecen observarte mientras eliges tu camino.",
        choices: [
            { text: "Tomar el sendero del este (hacia el río embravecido)", next: "eastPath" },
            { text: "Tomar el sendero del oeste (hacia el antiguo campamento de bandidos)", next: "westPath" },
            { text: "Seguir el viejo camino de piedra (rumbo al santuario olvidado)", next: "oldRoad" }
        ]
    },

    // ---------- RUTA ESTE: RÍO ----------
    eastPath: {
        sceneType: "forest",
        locationName: "Río Embravecido",
        text: "El sendero del este es tranquilo al principio. A tu alrededor, las hojas susurran historias en un idioma antiguo. Tras un rato, llegas a un río furioso. Un puente de cuerda cruje con cada ráfaga de viento. El agua golpea las rocas con violencia.",
        choices: [
            {
                text: "Cruzar el puente de cuerda con cuidado (requiere agilidad)",
                next: "riverBank",
                skillCheck: {
                    stat: "agility",
                    baseChance: 35,
                    successText: "Te balanceas con cuidado, usando tu agilidad. El puente cruje, pero llegas al otro lado sano y salvo.",
                    successEffects: { xp: 25, agility: 1 },
                    failText: "Una tabla cede bajo tus pies y caes al río. Sales empapado y magullado.",
                    failEffects: { health: -20, xp: 10 }
                }
            },
            {
                text: "Buscar un vado río arriba (más tiempo, menos riesgo)",
                next: "riverBank",
                effects: { xp: 15 }
            },
            {
                text: "Explorar la orilla del río (quizás haya algo oculto)",
                next: "riverSide"
            }
        ]
    },

    riverSide: {
        sceneType: "river",
        locationName: "Río Embravecido",
        text: "Sigues la orilla del río, examinando las rocas. Encuentras el cadáver de un antiguo aventurero, casi cubierto por el musgo. Junto a su mano, un pequeño cofre oxidado asoma.",
        choices: [
            {
                text: "Examinar el cuerpo y abrir el cofre",
                next: "riverCorpse"
            },
            {
                text: "Respetar al caído y seguir adelante",
                next: "riverBank",
                effects: { reputation: 5, xp: 10 }
            }
        ]
    },

    riverCorpse: {
        sceneType: "river",
        locationName: "Río Embravecido",
        text: "Al abrir el cofre, un olor rancio invade el aire. Dentro encuentras unas monedas, una vieja daga y un frasco con líquido rojizo.",
        effects: { gold: 15, item: "Poción de Salud", xp: 10 },
        next: "riverBank"
    },

    riverBank: {
        sceneType: "forest",
        locationName: "Río Embravecido",
        text: "Tras superar el río, el bosque se abre en un área más clara. El camino se divide de nuevo: hacia el norte ves un resplandor extraño entre las rocas; hacia el sur escuchas aullidos que erizan la piel.",
        choices: [
            { text: "Ir al norte (hacia el resplandor)", next: "glowingCave" },
            { text: "Ir al sur (hacia los aullidos)", next: "howlingWoods" },
            { text: "Seguir un pequeño sendero lateral cubierto de flores azules", next: "enchantedGrove" }
        ]
    },

    enchantedGrove: {
        sceneType: "forest",
        locationName: "Bosque Profundo",
        text: "Llegas a un claro cubierto de flores azules que emiten un leve brillo. El aire aquí es más liviano. Al centro, un pequeño estanque refleja el cielo.",
        choices: [
            {
                text: "Beber del estanque",
                next: "enchantedWater",
                effects: { health: 20, xp: 15 }
            },
            {
                text: "Descansar un momento entre las flores",
                next: "enchantedRest",
                effects: { health: 10, reputation: 5, xp: 10 }
            },
            {
                text: "Rezar en silencio por protección",
                next: "enchantedBlessing",
                effects: { xp: 20, reputation: 10 }
            }
        ]
    },

    enchantedWater: {
        sceneType: "forest",
        locationName: "Bosque Profundo",
        text: "El agua tiene un sabor extraño pero agradable. Sientes cómo tus heridas se cierran poco a poco, aunque una sensación de cosquilleo recorre tu cuerpo.",
        next: "crossroads2"
    },

    enchantedRest: {
        sceneType: "forest",
        locationName: "Bosque Profundo",
        text: "Cierras los ojos y respiras el aroma de las flores. Te sientes más tranquilo, como si el bosque aprobara tu presencia.",
        next: "crossroads2"
    },

    enchantedBlessing: {
        sceneType: "forest",
        locationName: "Bosque Profundo",
        text: "Te arrodillas y pides protección. Una brisa suave responde a tu plegaria. No ves a nadie, pero sientes que algo te ha escuchado.",
        next: "crossroads2"
    },

    // ---------- RUTA OESTE: CUEVA DE BANDIDOS ----------
    westPath: {
        sceneType: "forest",
        locationName: "Campamento de Bandidos",
        text: "El sendero del oeste te lleva a un antiguo campamento de bandidos. Las hogueras apagadas y las tiendas rotas son testigos de un pasado violento. Una cueva oscura se abre en la ladera de la montaña. El misterioso tintineo proviene de dentro.",
        choices: [
            { text: "Entrar en la cueva oscura (peligroso)", next: "enterCave" },
            { text: "Rodear la montaña (evitar peligros)", next: "aroundMountain" },
            { text: "Registrar el campamento antes de continuar", next: "searchCamp" }
        ]
    },

    searchCamp: {
        sceneType: "road",
        locationName: "Campamento de Bandidos",
        text: "Revisas las tiendas, cofres y restos de equipo. Encuentras algunas monedas, un amuleto rudimentario y un mapa garabateado.",
        effects: { gold: 10, xp: 10, knowledge: "Ruta de Bandidos" },
        next: "westPath"
    },

    enterCave: {
        sceneType: "cave",
        locationName: "Cueva de Bandidos",
        text: "Dentro de la cueva, encuentras una pila de oro abandonada por los bandidos. Mientras observas, un murciélago gigante desciende del techo con un chillido estridente.",
        effects: { gold: 30 },
        combat: {
            enemyHealth: 30,
            enemyAttack: 15,
            enemyDefense: 1,
            successText: "Derrotas al murciélago gigante. Entre las sombras, encuentras restos de la guarida.<br><span class=\"npc-dialogue\">\"Incluso las criaturas más pequeñas pueden guardar tesoros\"</span>, piensas al recoger una Poción de Salud.",
            successEffects: { health: 25, item: "Poción de Salud", xp: 25 },
            failText: "El murciélago te desorienta con sus aleteos y te hiere seriamente antes de que logres escapar.",
            failEffects: { health: -40 },
            next: "afterCaveCombat",
            questName: "Criatura de la cueva"
        }
    },

    aroundMountain: {
        sceneType: "mountain",
        locationName: "Campamento de Bandidos",
        text: "Rodeas la montaña con seguridad, aunque te toma más tiempo. El viento sopla frío y la roca cruje bajo tus pies. Encuentras un cofre pequeño escondido entre dos rocas.",
        effects: { gold: 15, xp: 10 },
        next: "afterCaveCombat"
    },

    afterCaveCombat: {
        sceneType: "road",
        locationName: "Campamento de Bandidos",
        text: "Saliendo de la zona de la cueva, te reencuentras con el camino principal. Más adelante, ves la silueta de una torre lejana y, hacia el este, el humo de un pueblo.",
        choices: [
            { text: "Ir a la Torre del Hechicero", next: "wizardsTower" },
            { text: "Ir al Pueblo de Oakshire", next: "oakshireVillage" }
        ]
    },

    // ---------- VIEJO CAMINO DE PIEDRA: SANTUARIO ----------
    oldRoad: {
        sceneType: "road",
        locationName: "Santuario Olvidado",
        text: "Sigues el viejo camino de piedra, gastado por el tiempo y casi devorado por la maleza. Tras un rato, llegas a un santuario olvidado, con estatuas rotas y un altar cubierto de musgo.",
        choices: [
            { text: "Acercarte al altar del santuario", next: "oldShrine" },
            { text: "Rodear el santuario y seguir más adelante", next: "oldShrineBypass" }
        ]
    },

    oldShrine: {
        sceneType: "forest",
        locationName: "Santuario Olvidado",
        text: "El altar tiene inscripciones apenas legibles. Una figura tallada con un sol y una luna te observa. Sientes una presencia antigua.",
        choices: [
            {
                text: "Ofrecer unas monedas en señal de respeto",
                next: "oldShrineBlessing",
                effects: { gold: -5, reputation: 10, xp: 15 }
            },
            {
                text: "Intentar saquear las reliquias del altar",
                next: "oldShrineCurse",
                skillCheck: {
                    stat: "agility",
                    baseChance: 30,
                    successText: "Con manos rápidas, tomas algunas reliquias sin que nada extraño ocurra... de momento.",
                    successEffects: { gold: 20, xp: 20, reputation: -10 },
                    failText: "Al tocar las reliquias, una energía oscura recorre tu cuerpo. Un escalofrío te paraliza.",
                    failEffects: { health: -15, reputation: -15 }
                }
            },
            {
                text: "Rezar en silencio sin tocar nada",
                next: "oldShrineVision",
                effects: { xp: 20, knowledge: "Cima Sombría" }
            }
        ]
    },

    oldShrineBlessing: {
        sceneType: "forest",
        locationName: "Santuario Olvidado",
        text: "Dejas unas monedas sobre el altar. La piedra vibra levemente y una calidez recorre tu pecho. Sientes que alguna fuerza te observa con agrado.",
        next: "crossroads2"
    },

    oldShrineCurse: {
        sceneType: "forest",
        locationName: "Santuario Olvidado",
        text: "Algo en el ambiente cambia: el canto de los pájaros se detiene y el aire se vuelve más denso. Aun así, te marchas con tu botín.",
        next: "crossroads2"
    },

    oldShrineVision: {
        sceneType: "forest",
        locationName: "Santuario Olvidado",
        text: "Al cerrar los ojos, ves fugazmente la silueta de una montaña oscura y una luz en su cima. Una voz susurra: 'Cima Sombría... allí aguarda el destino'.",
        next: "crossroads2"
    },

    oldShrineBypass: {
        sceneType: "forest",
        locationName: "Santuario Olvidado",
        text: "Decides no perturbar el lugar y sigues adelante. Tras un rato, el camino se une con otros senderos que parecen venir del bosque y de las montañas.",
        next: "crossroads2"
    },

    // ---------- RESPLANDOR DEL NORTE ----------
    glowingCave: {
        sceneType: "cave",
        locationName: "Cueva Elemental",
        text: "El resplandor te lleva a una pequeña cueva donde una gema mágica irradia luz. Un guardián elemental de piedra protege la gema, inmóvil pero amenazante. El aire vibra con energía.",
        choices: [
            { text: "Luchar por la gema (riesgo alto)", next: "elementalCombat" },
            { text: "Ignorar la gema y seguir adelante", next: "crossroads2", effects: { xp: 5 } },
            {
                text: "Intentar dialogar con el guardián (Carisma)",
                next: "elementalParley",
                skillCheck: {
                    stat: "charisma",
                    baseChance: 25,
                    successText: "Hablas con respeto, reconociendo su labor. <span class=\"npc-dialogue\">\"Tu voz no amenaza, así que no seré tu enemigo\"</span>, parece responder el elemental al bajar la guardia.",
                    successEffects: { xp: 20, reputation: 10, knowledge: "Gema Elemental" },
                    failText: "Tus palabras se pierden en el eco de la cueva. El elemental no responde, pero la tensión aumenta.",
                    failEffects: { reputation: -5 }
                }
            }
        ]
    },

    elementalParley: {
        sceneType: "cave",
        locationName: "Cueva Elemental",
        text: "La piedra que forma el rostro del elemental se relaja ligeramente. No te entrega la gema, pero tampoco te ataca. Decides no tentar más tu suerte.",
        next: "crossroads2"
    },

    elementalCombat: {
        sceneType: "cave",
        locationName: "Cueva Elemental",
        text: "El elemental de piedra se anima y avanza hacia ti, haciendo temblar el suelo. Sus golpes prometen ser devastadores.",
        effects: { health: -30 },
        combat: {
            enemyHealth: 50,
            enemyAttack: 20,
            enemyDefense: 4,
            successText: "¡Derrotaste al elemental! La gema se disuelve y sientes una oleada de energía curativa. <span class=\"npc-dialogue\">\"Lleva este poder más allá de esta cueva\"</span>, susurra una voz en tu mente.",
            successEffects: { health: 40, item: "Gema Elemental", xp: 40 },
            failText: "El elemental te abruma. Caes inconsciente y el elemental te deja tirado en la entrada de la cueva.",
            failEffects: { health: -50 },
            next: "crossroads2",
            questName: "Desafío del elemental"
        }
    },

    // ---------- BOSQUE DE AULLIDOS ----------
    howlingWoods: {
        sceneType: "forest",
        locationName: "Bosque Profundo",
        text: "Los aullidos te guían hasta un claro donde un lobo gigante se alimenta de un venado. Sus ojos brillan con un extraño fulgor. Si te acercas imprudentemente, te atacará.",
        choices: [
            {
                text: "Intentar escabullirte (requiere agilidad)",
                next: "crossroads2",
                skillCheck: {
                    stat: "agility",
                    baseChance: 30,
                    successText: "Te mueves en silencio entre las sombras y logras escabullirte sin que el lobo te detecte.",
                    successEffects: { xp: 25, reputation: 5 },
                    failText: "Una rama cruje bajo tus pies. El lobo te detecta, te hiere al pasar y te ves obligado a huir.",
                    failEffects: { health: -15, xp: 10, reputation: -5 },
                    failNext: "wolfCombat"
                }
            },
            { text: "Atacar al lobo (combate)", next: "wolfCombat" },
            {
                text: "Dejar una parte de tus provisiones y retirarte",
                next: "crossroads2",
                effects: { reputation: 10, xp: 15 }
            }
        ]
    },

    wolfCombat: {
        sceneType: "forest",
        locationName: "Bosque Profundo",
        text: "El lobo gigante alza la cabeza, mostrando sus colmillos aún manchados de sangre. Se lanza hacia ti en un torbellino de dientes y garras.",
        combat: {
            enemyHealth: 40,
            enemyAttack: 18,
            enemyDefense: 2,
            successText: "¡El lobo cae! Buscas en el claro y encuentras una extraña hierba medicinal entre las raíces de un árbol viejo. <span class=\"npc-dialogue\">\"Gracias por devolver el equilibrio\"</span>, parece murmurar el bosque a tu alrededor.",
            successEffects: { health: 15, item: "Hierba Medicinal", xp: 30, reputation: 5 },
            failText: "El lobo te muerde y te derrota. Apenas logras escapar, sangrando, hacia el interior del bosque.",
            failEffects: { health: -35, reputation: -5 },
            next: "crossroads2",
            questName: "El lobo del claro"
        }
    },

    // ---------- SEGUNDO CRUCE GENERAL ----------
    crossroads2: {
        sceneType: "road",
        locationName: "Cruce de Caminos",
        text: "Después de tus aventuras en el bosque, llegas a un segundo cruce de caminos. A lo lejos, ves la Torre del Hechicero recortada contra el cielo; un cartel indica un pueblo cercano, y unas ruinas se adivinan entre la neblina. Cerca del camino, un viajero encapuchado alimenta una pequeña fogata. Otro letrero apunta hacia el \"Puerto de Bruma\".",
        choices: [
            { text: "Ir a la Torre del Hechicero", next: "wizardsTower" },
            { text: "Ir al Pueblo de Oakshire", next: "oakshireVillage" },
            { text: "Explorar las ruinas antiguas cubiertas de niebla", next: "ancientRuins" },
            { text: "Acercarte al viajero misterioso", next: "mysteriousTraveler" },
            { text: "Tomar el camino al Puerto de Bruma", next: "mistHarbor" }
        ]
    },

    // ---------- EVENTO RARO: VIAJERO MISTERIOSO ----------
    mysteriousTraveler: {
        sceneType: "road",
        locationName: "Cruce de Caminos",
        text: "Te acercas al viajero misterioso. Lleva una capa raída y un colgante con símbolos que no reconoces. <span class=\"npc-dialogue\">\"Muchos caminan, pocos entienden a dónde van\"</span>, dice con voz tranquila.",
        choices: [
            {
                text: "Pedirle orientación sobre la Cima Sombría (Carisma)",
                next: "crossroads2",
                skillCheck: {
                    stat: "charisma",
                    baseChance: 25,
                    successText: "El viajero te mira a los ojos y asiente. <span class=\"npc-dialogue\">\"Sube con respeto y tu camino se abrirá\"</span>. Te revela atajos y advertencias sobre la montaña.",
                    successEffects: { xp: 30, reputation: 10, knowledge: "Cima Sombría" },
                    failText: "El viajero sonríe con tristeza. <span class=\"npc-dialogue\">\"Aún no estás listo para escuchar\"</span>.",
                    failEffects: { reputation: -5 }
                }
            },
            {
                text: "Compartir parte de tu oro a cambio de una bendición (requiere buena reputación)",
                next: "crossroads2",
                requiresReputationMin: 20,
                effects: { gold: -10, health: 15, xp: 25, reputation: 5 }
            },
            {
                text: "Ignorar sus palabras y marcharte",
                next: "crossroads2",
                effects: { xp: 5 }
            }
        ]
    },

    // ---------- RUINAS ANTIGUAS ----------
    ancientRuins: {
        sceneType: "cave",
        locationName: "Ruinas Antiguas",
        text: "Te internas en unas ruinas de piedra medio derruidas. Columnas rotas y estatuas sin rostro te rodean. El aire está cargado de polvo y recuerdos.",
        choices: [
            {
                text: "Investigar una cámara interior oscura",
                next: "ruinsSpecter"
            },
            {
                text: "Buscar tesoros entre los escombros",
                next: "ruinsLoot",
                effects: { xp: 10 }
            },
            {
                text: "Abandonar las ruinas y volver al cruce",
                next: "crossroads2"
            }
        ]
    },

    ruinsLoot: {
        sceneType: "cave",
        locationName: "Ruinas Antiguas",
        text: "Revolviendo entre piedras y restos de muebles antiguos, encuentras una bolsa de monedas y un frasco polvoriento.",
        effects: { gold: 20, xp: 15, item: "Poción de Salud" },
        next: "ancientRuins"
    },

    ruinsSpecter: {
        sceneType: "cave",
        locationName: "Ruinas Antiguas",
        text: "En la cámara interior, una figura espectral se desprende de la pared. Sus ojos vacíos se clavan en ti.",
        combat: {
            enemyHealth: 35,
            enemyAttack: 17,
            enemyDefense: 3,
            successText: "Con valor y determinación, dispersas al espectro. Una voz susurra agradecida: <span class=\"npc-dialogue\">\"Por fin descanso... no dejes que el amuleto caiga en malas manos\"</span>.",
            successEffects: { xp: 40, reputation: 10, knowledge: "Camino de Sombras" },
            failText: "El espectro atraviesa tu cuerpo con frío mortal antes de desvanecerse. Quedas temblando en el suelo.",
            failEffects: { health: -40 },
            next: "crossroads2",
            questName: "El espectro de las ruinas"
        }
    },

    // ---------- NUEVO LUGAR: PUERTO DE BRUMA ----------
    mistHarbor: {
        sceneType: "village",
        locationName: "Puerto de Bruma",
        text: "Llegas al Puerto de Bruma, una ciudad costera donde la niebla casi nunca se disipa. Barcos crujen en los muelles y las gaviotas chillan sobre tu cabeza. El olor a sal y pescado invade tus sentidos.",
        choices: [
            { text: "Visitar la taberna del puerto", next: "harborTavern" },
            { text: "Pasear por los muelles", next: "harborDocks" },
            { text: "Entrar al pequeño templo junto al faro", next: "harborTemple" },
            { text: "Regresar al cruce de caminos", next: "crossroads2" }
        ]
    },

    harborTavern: {
        sceneType: "village",
        locationName: "Puerto de Bruma",
        text: "La taberna del puerto está llena de marineros ruidosos. Un capitán con una cicatriz te observa con curiosidad.",
        choices: [
            {
                text: "Escuchar historias de un capitán veterano",
                next: "mistHarbor",
                effects: { xp: 20, knowledge: "Ruta Oceánica" }
            },
            {
                text: "Pagar una ronda para hacerte amigos (10 oro)",
                next: "mistHarbor",
                requires: { gold: 10 },
                effects: { gold: -10, reputation: 10, xp: 10 }
            },
            {
                text: "Intentar intimidar a los marineros para conseguir información (Carisma)",
                next: "mistHarbor",
                skillCheck: {
                    stat: "charisma",
                    baseChance: 25,
                    successText: "<span class=\"npc-dialogue\">\"Ok, ok… no hace falta ponerse así\"</span>, dice un marinero mientras te cuenta rumores sobre criaturas en la Cima Sombría.",
                    successEffects: { xp: 25, reputation: -5, knowledge: "Cima Sombría" },
                    failText: "Los marineros se ríen de ti y alguien te empuja.",
                    failEffects: { reputation: -5, health: -5 }
                }
            }
        ]
    },

    harborDocks: {
        sceneType: "village",
        locationName: "Puerto de Bruma",
        text: "En los muelles, ves a un mercader discutiendo con un guardia. <span class=\"npc-dialogue\">\"¡Me han robado una caja de mercancías!\"</span>, grita el mercader.",
        choices: [
            {
                text: "Ofrecer tu ayuda para atrapar al ladrón",
                next: "dockThiefQuest"
            },
            {
                text: "Ignorar el problema y seguir caminando",
                next: "mistHarbor",
                effects: { xp: 5 }
            }
        ]
    },

    dockThiefQuest: {
        sceneType: "village",
        locationName: "Puerto de Bruma",
        text: "Sigues unas huellas ligeras entre cajas y barriles. Un joven ladrón se gira de golpe, sosteniendo un cuchillo con manos temblorosas.",
        combat: {
            enemyHealth: 22,
            enemyAttack: 11,
            enemyDefense: 1,
            successText: "Desarmas al ladrón sin matarlo. El mercader recupera su caja y te da una recompensa.<br><span class=\"npc-dialogue\">\"No todos los héroes llevan armaduras brillantes\"</span>, dice, agradecido.",
            successEffects: { gold: 25, xp: 30, reputation: 15, item: "Amuleto de Bruma" },
            failText: "El ladrón te corta y huye entre la niebla. El mercader maldice tu ineptitud.",
            failEffects: { health: -20, reputation: -10 },
            next: "mistHarbor",
            questName: "Ladrón del puerto"
        }
    },

    harborTemple: {
        sceneType: "village",
        locationName: "Puerto de Bruma",
        text: "El templo es sencillo, con un faro detrás. Una sacerdotisa en ropas sobrias enciende velas. <span class=\"npc-dialogue\">\"Los mares escuchan más de lo que parece\"</span>, susurra.",
        choices: [
            {
                text: "Hacer una pequeña ofrenda (5 oro)",
                next: "mistHarbor",
                requires: { gold: 5 },
                effects: { gold: -5, reputation: 10, health: 10, xp: 10 }
            },
            {
                text: "Pedir una bendición para tu viaje",
                next: "mistHarbor",
                effects: { xp: 15, reputation: 5 }
            }
        ]
    },

    // ---------- TORRE DEL HECHICERO ----------
    wizardsTower: {
        sceneType: "tower",
        locationName: "Torre del Hechicero",
        text: "La Torre del Hechicero se alza imponente, con ventanas estrechas y luces danzando en su interior. <span class=\"npc-dialogue\">Una anciana hechicera te recibe. Parece que sabe del Amuleto, pero quiere algo a cambio: 50 de oro o la Gema Elemental (si la tienes).</span>",
        choices: [
            { text: "Darle 50 de oro", next: "giveGold", requires: { gold: 50 } },
            { text: "Ofrecer la Gema Elemental", next: "giveGem", requires: { item: "Gema Elemental" } },
            {
                text: "Intentar convencerla (Carisma)",
                next: "convinceWizard",
                skillCheck: {
                    stat: "charisma",
                    baseChance: 25,
                    successText: "Tus palabras conmueven a la hechicera. <span class=\"npc-dialogue\">\"Está bien, muchacho... el mundo ya sufre bastante\"</span>, dice mientras te ofrece la información que necesitas.",
                    successEffects: { xp: 30, reputation: 10, knowledge: "Cima Sombría" },
                    failText: "La hechicera se ríe de tu intento. <span class=\"npc-dialogue\">\"Necesitarás más que palabras, joven\"</span>.",
                    failEffects: { reputation: -5 }
                }
            },
            {
                text: "Preguntar por la Cima Sombría (requiere conocimiento previo)",
                next: "askAboutSummit",
                requiresKnowledge: "Cima Sombría"
            },
            { text: "Abandonar la torre y seguir tu viaje", next: "finalChallenge" }
        ]
    },

    giveGold: {
        sceneType: "tower",
        locationName: "Torre del Hechicero",
        text: "<span class=\"npc-dialogue\">La hechicera toma el oro y te revela que el amuleto está en la 'Cima Sombría'. También te da un mapa místico que destaca rutas seguras.</span>",
        effects: { gold: -50, item: "Mapa Místico", xp: 20, reputation: 5, knowledge: "Cima Sombría" },
        next: "finalChallenge"
    },

    giveGem: {
        sceneType: "tower",
        locationName: "Torre del Hechicero",
        text: "<span class=\"npc-dialogue\">La hechicera sonríe al ver la Gema Elemental. La sostiene un momento y luego te revela que el amuleto está en la 'Cima Sombría'. Te entrega una Poción de Fuerza.</span>",
        effects: { item: "Poción de Fuerza", removeItem: "Gema Elemental", xp: 25, reputation: 10, knowledge: "Cima Sombría" },
        next: "finalChallenge"
    },

    convinceWizard: {
        sceneType: "tower",
        locationName: "Torre del Hechicero",
        text: "Intentas convencerla con tus palabras, pero ella simplemente se ríe. <span class=\"npc-dialogue\">\"Vuelve cuando hayas demostrado algo en el mundo real\"</span>.",
        next: "finalChallenge"
    },

    askAboutSummit: {
        sceneType: "tower",
        locationName: "Torre del Hechicero",
        text: "<span class=\"npc-dialogue\">Al mencionar la Cima Sombría, la hechicera asiente en silencio. Te revela un camino secreto que evita parte de los peligros y te advierte sobre el Guardián de Sombras.</span>",
        effects: { xp: 25, reputation: 10, knowledge: "Camino Secreto" },
        next: "finalChallenge"
    },

    // ---------- PUEBLO DE OAKSHIRE ----------
    oakshireVillage: {
        sceneType: "village",
        locationName: "Pueblo de Oakshire",
        text: "Llegas al tranquilo Pueblo de Oakshire. Casas de madera, humo saliendo de chimeneas y niños corriendo por las calles. Los aldeanos te observan con curiosidad. Aquí puedes recuperar fuerzas, equiparte mejor o enterarte de rumores sobre el amuleto.",
        choices: [
            { text: "Descansar en la posada (cura y buena fama)", next: "restInn" },
            { text: "Comprar provisiones (cuesta 10 oro)", next: "buyProvisions", requires: { gold: 10 } },
            { text: "Comprar espada sencilla (30 oro)", next: "buySword", requires: { gold: 30 } },
            {
                text: "Negociar por la espada (Carisma, puede salir bien o mal)",
                next: "oakshireVillage",
                requires: { gold: 20 },
                skillCheck: {
                    stat: "charisma",
                    baseChance: 30,
                    successText: "<span class=\"npc-dialogue\">\"Está bien, te la dejaré a mejor precio\"</span>, dice el herrero, impresionado por tu labia.",
                    successEffects: { gold: -20, item: "Espada Sencilla", xp: 25, reputation: 10 },
                    failText: "El herrero se enfada por tu regateo. <span class=\"npc-dialogue\">\"¿Quieres acero gratis también?\"</span>, gruñe mientras solo te vende algo menor.",
                    failEffects: { gold: -10, xp: 5, reputation: -5 }
                }
            },
            { text: "Comprar armadura ligera (25 oro)", next: "buyArmor", requires: { gold: 25 } },
            {
                text: "Hablar con el anciano del pueblo",
                next: "talkElder",
                requiresReputationMin: -10
            },
            {
                text: "Ayudar al herrero con una plaga de ratas (misión de combate)",
                next: "ratQuest"
            },
            {
                text: "Escoltar una pequeña caravana hasta las afueras (misión de escolta)",
                next: "caravanQuest"
            },
            {
                text: "Los aldeanos te miran con desconfianza (reputación muy baja)",
                next: "oakshireVillage",
                requiresReputationMax: -11
            },
            {
                text: "Robar al mercader (acción deshonesta)",
                next: "oakshireVillage",
                skillCheck: {
                    stat: "agility",
                    baseChance: 25,
                    successText: "Aprovechas un descuido del mercader y le arrebatas una bolsa de monedas.",
                    successEffects: { gold: 25, xp: 20, reputation: -20 },
                    failText: "El mercader te descubre y pide ayuda. Recibes algunos golpes antes de escapar.",
                    failEffects: { health: -20, reputation: -10 }
                }
            },
            { text: "Dejar el pueblo y seguir tu viaje", next: "roadToSummit" }
        ]
    },

    restInn: {
        sceneType: "village",
        locationName: "Pueblo de Oakshire",
        text: "Descansas en la posada, disfrutando de un plato caliente y una cama decente. Los aldeanos parecen apreciar tu presencia. Escuchas murmullos sobre un \"héroe del bosque\"… quizás hablen de ti.",
        effects: { health: 30, xp: 10, reputation: 5 },
        next: "oakshireVillage"
    },

    buyProvisions: {
        sceneType: "village",
        locationName: "Pueblo de Oakshire",
        text: "Gastas 10 de oro en provisiones y raciones. Te sientes más preparado para lo que venga.",
        effects: { gold: -10, item: "Raciones", xp: 5 },
        next: "oakshireVillage"
    },

    buySword: {
        sceneType: "village",
        locationName: "Pueblo de Oakshire",
        text: "Compras una espada sencilla, bien equilibrada. Aumentará tu capacidad de combate.",
        effects: { gold: -30, item: "Espada Sencilla", xp: 10 },
        next: "oakshireVillage"
    },

    buyArmor: {
        sceneType: "village",
        locationName: "Pueblo de Oakshire",
        text: "Adquieres una armadura ligera de cuero. Reducirá el daño que recibes.",
        effects: { gold: -25, item: "Armadura Ligera", xp: 10 },
        next: "oakshireVillage"
    },

    talkElder: {
        sceneType: "village",
        locationName: "Pueblo de Oakshire",
        text: "<span class=\"npc-dialogue\">El anciano del pueblo, de barba blanca y mirada cansada, te habla sobre la 'Cima Sombría' y cómo el Amuleto fue llevado allí. 'No todos los que suben regresan', dice en tono grave.</span>",
        effects: { xp: 20, reputation: 10, knowledge: "Cima Sombría" },
        next: "oakshireVillage"
    },

    // ---------- SIDE QUESTS EN OAKSHIRE ----------
    ratQuest: {
        sceneType: "village",
        locationName: "Pueblo de Oakshire",
        text: "El herrero te lleva a su taller. <span class=\"npc-dialogue\">\"Las ratas gigantes han estado destrozando mis reservas de carbón. Si me ayudas, te recompensaré\"</span>, se queja. En el sótano, ojos brillantes te observan.",
        combat: {
            enemyHealth: 25,
            enemyAttack: 12,
            enemyDefense: 1,
            successText: "Vences a las ratas gigantes. El herrero, agradecido, te da una bolsa con monedas y ajusta tus armas de forma gratuita.<br><span class=\"npc-dialogue\">\"¡Sabía que podía confiar en vos!\"</span>",
            successEffects: { gold: 20, xp: 35, reputation: 15 },
            failText: "Las ratas te muerden y arañan más de lo que esperabas. Huyes del sótano como puedes.",
            failEffects: { health: -25, reputation: -5 },
            next: "oakshireVillage",
            questName: "Plaga de ratas"
        }
    },

    caravanQuest: {
        sceneType: "road",
        locationName: "Pueblo de Oakshire",
        text: "Te unes a una pequeña caravana de comerciantes que quiere salir del pueblo para llegar a un cruce seguro. El camino es tranquilo... hasta que aparecen unos bandidos de los matorrales.",
        choices: [
            {
                text: "Enfrentar a los bandidos (combate directo)",
                next: "banditCombat"
            },
            {
                text: "Intentar intimidarlos (Carisma y reputación)",
                next: "caravanIntimidate",
                skillCheck: {
                    stat: "charisma",
                    baseChance: 20,
                    successText: "Tu mirada firme y tu reputación les hacen pensarlo dos veces. <span class=\"npc-dialogue\">\"No vale la pena meterse con este\"</span>, murmuran antes de retirarse.",
                    successEffects: { xp: 30, reputation: 15 },
                    failText: "Tus palabras no los impresionan. Los bandidos se ríen y atacan.",
                    failEffects: {},
                    failNext: "banditCombat"
                }
            }
        ]
    },

    banditCombat: {
        sceneType: "road",
        locationName: "Pueblo de Oakshire",
        text: "Los bandidos se abalanzan sobre ti con cuchillos y garrotes.",
        combat: {
            enemyHealth: 35,
            enemyAttack: 16,
            enemyDefense: 2,
            successText: "Derrotas a los bandidos. Los comerciantes te recompensan generosamente.<br><span class=\"npc-dialogue\">\"Si volvemos a ver tu cara en Oakshire, las bebidas corren por nuestra cuenta\"</span>, prometen mientras se alejan.",
            successEffects: { gold: 30, xp: 40, reputation: 20 },
            failText: "Los bandidos logran herirte y la caravana se dispersa. Sobrevives, pero sin gloria.",
            failEffects: { health: -30, reputation: -10 },
            next: "oakshireVillage",
            questName: "Escolta de la caravana"
        }
    },

    caravanIntimidate: {
        sceneType: "road",
        locationName: "Pueblo de Oakshire",
        text: "Tratas de imponerte con palabras antes de llegar a las armas.",
        next: "oakshireVillage"
    },

    // ---------- RUTA HACIA LA CIMA ----------
    roadToSummit: {
        sceneType: "road",
        locationName: "Camino a la Cima",
        text: "Abandonas Oakshire y tomas el camino hacia las montañas. El sendero se hace cada vez más empinado y el aire más frío. Pasas por pequeñas granjas y rocas cubiertas de musgo.",
        choices: [
            { text: "Continuar hacia la base de la Cima Sombría", next: "finalChallenge" },
            {
                text: "Tomar un desvío señalizado como 'Ruta de Bandidos' (si la conoces)",
                next: "banditShortcut",
                requiresKnowledge: "Ruta de Bandidos"
            },
            {
                text: "Desviarte al Monasterio del Alba",
                next: "sunMonastery"
            },
            {
                text: "Responder al llamado de una figura envuelta en sombras (requiere mala reputación)",
                next: "shadowCaller",
                requiresReputationMax: -5
            }
        ]
    },

    banditShortcut: {
        sceneType: "mountain",
        locationName: "Camino a la Cima",
        text: "Sigues la 'Ruta de Bandidos' que aprendiste del campamento abandonado. Evitas algunos peajes improvisados y atajos peligrosos, ahorrando tiempo pero exponiéndote a riesgos.",
        effects: { xp: 25 },
        next: "finalChallenge"
    },

    // ---------- NUEVO LUGAR: MONASTERIO DEL ALBA ----------
    sunMonastery: {
        sceneType: "village",
        locationName: "Monasterio del Alba",
        text: "Llegas al Monasterio del Alba, encaramado en una ladera tranquila. Monjes y monjas trabajan en silencio en huertos y talleres. El aire aquí es sorprendentemente pacífico.",
        choices: [
            {
                text: "Rezar en la sala principal",
                next: "sunMonasteryPrayer",
                effects: { health: 20, xp: 15, reputation: 10 }
            },
            {
                text: "Hablar con el maestro del monasterio",
                next: "sunMonasteryMaster"
            },
            {
                text: "Pedir entrenamiento espiritual (requiere buena reputación)",
                next: "sunMonasteryTraining",
                requiresReputationMin: 15
            },
            {
                text: "Abandonar el monasterio y volver al camino de la montaña",
                next: "roadToSummit"
            }
        ]
    },

    sunMonasteryPrayer: {
        sceneType: "village",
        locationName: "Monasterio del Alba",
        text: "Te arrodillas en la sala silenciosa. La luz de las velas danza sobre las paredes. Sientes una calma profunda en tu interior.",
        next: "sunMonastery"
    },

    sunMonasteryMaster: {
        sceneType: "village",
        locationName: "Monasterio del Alba",
        text: "<span class=\"npc-dialogue\">El maestro del monasterio te observa en silencio. \"Persigues un poder antiguo. No todos están preparados para cargarlo\"</span>, dice. Te habla de rutas ocultas en la Cima Sombría.",
        effects: { xp: 20, knowledge: "Camino Secreto" },
        next: "sunMonastery"
    },

    sunMonasteryTraining: {
        sceneType: "village",
        locationName: "Monasterio del Alba",
        text: "Pasas varias horas entrenando. Ejercicios de respiración, concentración y combate ligero fortalecen tu cuerpo y mente.",
        effects: { strength: 2, agility: 2, xp: 30 },
        next: "sunMonastery"
    },

    // ---------- EVENTO RARO: LLAMADO DE LAS SOMBRAS ----------
    shadowCaller: {
        sceneType: "mountain",
        locationName: "Camino a la Cima",
        text: "Entre las rocas, una figura envuelta en sombras se separa de la montaña misma. <span class=\"npc-dialogue\">\"Veo que tu corazón ya conoce la oscuridad\"</span>, susurra. Sientes que algo dentro de ti responde.",
        choices: [
            {
                text: "Aceptar el pacto y renunciar a tu misión",
                next: "guardianPath",
                effects: { reputation: -30, xp: 40 }
            },
            {
                text: "Rechazar el pacto y aferrarte a tu misión",
                next: "finalChallenge",
                effects: { reputation: 10, xp: 10 }
            }
        ]
    },

    guardianPath: {
        sceneType: "summit",
        locationName: "Cima Sombría",
        text: "Aceptas el llamado de la oscuridad. La figura se disuelve en ti y una fuerza antigua te arrastra hacia lo alto de la montaña. No recuperarás el amuleto para el reino, pero algo distinto te espera en la cima.",
        next: "guardianEnding"
    },

    // ---------- DESAFÍO FINAL: CIMA SOMBRÍA ----------
    finalChallenge: {
        sceneType: "mountain",
        locationName: "Camino a la Cima",
        text: "Finalmente, tu camino te lleva a la base de la 'Cima Sombría', un pico oscuro y amenazante. El viento sopla con fuerza y las nubes parecen girar sobre la cima. Sabes que el amuleto está allí. Te preparas para el asalto final.",
        choices: [
            { text: "Ascender la Cima Sombría", next: "climbSummit" },
            {
                text: "Usar el camino secreto (más seguro)",
                next: "secretPath",
                requiresKnowledge: "Camino Secreto"
            }
        ]
    },

    secretPath: {
        sceneType: "mountain",
        locationName: "Camino a la Cima",
        text: "Usas el camino secreto revelado por la hechicera o por los monjes. Evitas trampas de roca suelta y zonas de hielo traicionero. Llegas a la parte alta con menos desgaste.",
        effects: { health: 15, xp: 25, reputation: 5 },
        next: "climbSummit"
    },

    climbSummit: {
        sceneType: "summit",
        locationName: "Cima Sombría",
        text: "Ascendiendo la cima, te encuentras con el Sombra Guardián, el protector del Amuleto. Una forma negra, humanoide, con ojos como brasas, se interpone en tu camino. ¡Es tu último desafío!",
        combat: {
            enemyHealth: 80,
            enemyAttack: 25,
            enemyDefense: 5,
            successText: "¡Con un último golpe, el Sombra Guardián se disipa en la oscuridad! El Amuleto de Eldoria brilla entre las sombras disipadas. Lo has obtenido.",
            successEffects: { item: "Amuleto de Eldoria", xp: 100, reputation: 20 },
            failText: "El Guardián te derriba y te arroja de la cima. Tu cuerpo rueda por la pendiente hasta quedar inconsciente.",
            failEffects: { health: -80 },
            next: "afterAmulet"
        },
        requiresItemBonus: {
            "Poción de Fuerza": {
                text: "La Poción de Fuerza te da una ventaja inicial en la batalla.",
                bonus: { playerAttack: 10 },
                removeItem: true
            },
            "Mapa Místico": {
                text: "El mapa te muestra una debilidad oculta del guardián.",
                bonus: { enemyHealth: -10 }
            }
        }
    },

    afterAmulet: {
        sceneType: "summit",
        locationName: "Cima Sombría",
        text: "Con el Amuleto de Eldoria en tus manos, sientes su poder palpitando como un corazón antiguo. Sabes que tu decisión final marcará el destino de la región.",
        choices: [
            {
                text: "Devolver el amuleto al reino (acto heroico)",
                next: "winGame",
                effects: { reputation: 30, xp: 50, gold: 50 }
            },
            {
                text: "Quedarte el amuleto para ti (egoísta)",
                next: "winGame",
                effects: { reputation: -20, xp: 50 }
            },
            {
                text: "Vender el amuleto en secreto (mercenario)",
                next: "winGame",
                effects: { reputation: -30, gold: 120, xp: 60 }
            },
            {
                text: "Fundirte con el poder del amuleto y convertirte en su guardián eterno",
                next: "guardianEnding",
                effects: { reputation: -5, xp: 80, knowledge: "Guardián de la Cima" }
            }
        ]
    },

    // ---------- FINALES ----------
    winGame: {
        sceneType: "summit",
        locationName: "Cima Sombría",
        text: "Has recuperado el Amuleto de Eldoria y restaurado la paz en la región.",
        end: true,
        win: true
    },

    guardianEnding: {
        sceneType: "summit",
        locationName: "Cima Sombría",
        text: "No devolviste el Amuleto al reino. En su lugar, te uniste a su poder y te convertiste en el nuevo Guardián de la Cima Sombría. Los siglos pasarán y tu nombre se perderá, pero nadie volverá a arrebatar el amuleto de este lugar.",
        end: true,
        win: true
    },

    gameOver: {
        sceneType: "default",
        text: "Tu aventura termina aquí. Has sido derrotado y el Amuleto permanece perdido. Quizás la próxima vez tengas más suerte, o seas más fuerte.",
        end: true,
        win: false
    }
};

// ===========================================
// 2. Estado del Jugador, diario y referencias DOM
// ===========================================

const ITEM_DEFINITIONS = {
    "Poción de Salud": {
        type: "consumable",
        effects: { health: 30 },
        description: "Restaura 30 puntos de salud."
    },
    "Hierba Medicinal": {
        type: "consumable",
        effects: { health: 20 },
        description: "Una hierba curativa que restaura 20 de salud."
    },
    "Raciones": {
        type: "consumable",
        effects: { health: 15 },
        description: "Comida sencilla que recupera 15 de salud."
    },
    "Poción de Fuerza": {
        type: "consumable",
        effects: { strength: 5 },
        description: "Aumenta tu Fuerza en 5 de forma permanente."
    },
    "Espada Sencilla": {
        type: "weapon",
        attackBonus: 5,
        description: "Una espada confiable que aumenta tu ataque."
    },
    "Armadura Ligera": {
        type: "armor",
        defenseBonus: 3,
        description: "Armadura de cuero que reduce el daño recibido."
    },
    "Amuleto de Bruma": {
        type: "consumable",
        effects: { charisma: 3 },
        description: "Un amuleto marino que aumenta tu Carisma."
    }
};

let player = null;

let currentScene = "start";
let combatActive = false;
let currentEnemy = null;
let sceneHistory = []; // pila de escenas anteriores

// Diario
let visitedLocations = new Set();
let questLog = {}; // questName -> "Activa" | "Completada" | "Fallida"

// Referencias DOM
const playerHealthDisplay = document.getElementById("playerHealth");
const playerGoldDisplay = document.getElementById("playerGold");
const playerInventoryDisplay = document.getElementById("playerInventory");
const storyTextDisplay = document.getElementById("storyText");
const choicesContainer = document.getElementById("choicesContainer");
const restartButton = document.getElementById("restartButton");
const gameContainer = document.querySelector(".game-container");
const storyPanel = document.querySelector(".story-panel");
const playerLevelDisplay = document.getElementById("playerLevel");
const playerXPDisplay = document.getElementById("playerXP");
const playerStrengthDisplay = document.getElementById("playerStrength");
const playerAgilityDisplay = document.getElementById("playerAgility");
const playerCharismaDisplay = document.getElementById("playerCharisma");
const playerReputationDisplay = document.getElementById("playerReputation");
const playerWeaponDisplay = document.getElementById("playerWeapon");
const playerArmorDisplay = document.getElementById("playerArmor");
const playerAttackDisplay = document.getElementById("playerAttack");
const playerDefenseDisplay = document.getElementById("playerDefense");
const useItemButton = document.getElementById("useItemButton");
const itemActionContainer = document.getElementById("itemActionContainer");
const combatLogDisplay = document.getElementById("combatLog");

const journalLocationsList = document.getElementById("journalLocations");
const journalQuestsList = document.getElementById("journalQuests");

const mapNodesByLocation = {};
document.querySelectorAll(".map-node").forEach(node => {
    const loc = node.dataset.location;
    if (loc) mapNodesByLocation[loc] = node;
});

// ===========================================
// 3. Utilidades de estadísticas y diario
// ===========================================

function initializePlayer() {
    player = {
        health: 100,
        maxHealth: 100,
        gold: 0,
        inventory: [],
        baseAttack: 10,
        strength: 10,
        agility: 10,
        charisma: 10,
        baseDefense: 0,
        level: 1,
        xp: 0,
        reputation: 0,
        knowledge: [],
        equipment: {
            weapon: null,
            armor: null
        }
    };
}

function getWeaponBonus() {
    if (!player.equipment.weapon) return 0;
    const def = ITEM_DEFINITIONS[player.equipment.weapon];
    return def && def.attackBonus ? def.attackBonus : 0;
}

function getArmorBonus() {
    if (!player.equipment.armor) return 0;
    const def = ITEM_DEFINITIONS[player.equipment.armor];
    return def && def.defenseBonus ? def.defenseBonus : 0;
}

function calculateAttackPower() {
    return player.baseAttack + player.strength + getWeaponBonus();
}

function calculateDefense() {
    return player.baseDefense + getArmorBonus();
}

function checkLevelUp() {
    let leveledUp = false;
    while (player.xp >= player.level * 100) {
        player.xp -= player.level * 100;
        player.level += 1;
        player.maxHealth += 10;
        player.health = player.maxHealth;
        player.strength += 2;
        player.agility += 2;
        player.charisma += 1;
        leveledUp = true;
    }
    if (leveledUp) {
        storyTextDisplay.innerHTML += `<br><strong>¡Has subido al nivel ${player.level}!</strong> Tus atributos han mejorado.`;
    }
}

// Diario: ubicaciones y misiones
function registerLocation(locationName) {
    if (!locationName) return;
    if (!visitedLocations.has(locationName)) {
        visitedLocations.add(locationName);
    }
    const node = mapNodesByLocation[locationName];
    if (node) {
        node.classList.add("visited");
    }
    updateJournalUI();
}

function updateQuestStatus(questName, status) {
    if (!questName) return;
    questLog[questName] = status;
    updateJournalUI();
}

function updateJournalUI() {
    if (journalLocationsList) {
        journalLocationsList.innerHTML = "";
        Array.from(visitedLocations).forEach(loc => {
            const li = document.createElement("li");
            li.textContent = loc;
            journalLocationsList.appendChild(li);
        });
    }

    if (journalQuestsList) {
        journalQuestsList.innerHTML = "";
        Object.entries(questLog).forEach(([name, status]) => {
            const li = document.createElement("li");
            li.textContent = `${name} — ${status}`;
            const cls = `quest-${status.toLowerCase()}`;
            li.classList.add(cls);
            journalQuestsList.appendChild(li);
        });
    }
}

// ===========================================
// 4. Actualización de interfaz
// ===========================================

function updatePlayerStats() {
    if (!player) return;

    playerHealthDisplay.textContent = `${player.health}/${player.maxHealth}`;
    playerGoldDisplay.textContent = player.gold;
    playerInventoryDisplay.textContent = player.inventory.length > 0 ? player.inventory.join(", ") : "Vacío";

    playerLevelDisplay.textContent = player.level;
    playerXPDisplay.textContent = player.xp;
    playerStrengthDisplay.textContent = player.strength;
    playerAgilityDisplay.textContent = player.agility;
    playerCharismaDisplay.textContent = player.charisma;
    playerReputationDisplay.textContent = player.reputation;

    const effectiveAttack = calculateAttackPower();
    const effectiveDefense = calculateDefense();
    playerAttackDisplay.textContent = effectiveAttack;
    playerDefenseDisplay.textContent = effectiveDefense;

    playerWeaponDisplay.textContent = player.equipment.weapon || "Ninguna";
    playerArmorDisplay.textContent = player.equipment.armor || "Ninguna";
}

function setSceneBackground(scene) {
    if (!gameContainer) return;
    const baseClass = "game-container";
    const sceneClass = scene.sceneType ? `scene-${scene.sceneType}` : "scene-default";
    gameContainer.className = `${baseClass} ${sceneClass}`;
}

function clearCombatLog() {
    if (combatLogDisplay) {
        combatLogDisplay.innerHTML = "";
    }
}

function appendCombatLog(html) {
    if (combatLogDisplay) {
        combatLogDisplay.innerHTML += html;
        combatLogDisplay.scrollTop = combatLogDisplay.scrollHeight;
    }
}

// Cambio centralizado de escena con historial
function changeScene(newScene, pushHistory = true) {
    if (!newScene) return;
    if (
        pushHistory &&
        currentScene &&
        currentScene !== newScene &&
        !combatActive &&
        currentScene !== "gameOver" &&
        currentScene !== "winGame" &&
        currentScene !== "guardianEnding"
    ) {
        sceneHistory.push(currentScene);
    }
    currentScene = newScene;
    updatePlayerStats();
    renderScene();
}

function goBack() {
    if (sceneHistory.length === 0) return;
    const previous = sceneHistory.pop();
    combatActive = false;
    currentEnemy = null;
    clearCombatLog();
    currentScene = previous;
    renderScene();
}

function renderScene() {
    const scene = gameData[currentScene];
    if (!scene) {
        storyTextDisplay.innerHTML = "ERROR: Escena no encontrada: " + currentScene + ". Reinicia el juego.";
        storyTextDisplay.className = "story-text game-over-text";
        restartButton.style.display = "block";
        return;
    }

    setSceneBackground(scene);

    if (storyPanel) {
        storyPanel.classList.remove("visible");
        void storyPanel.offsetWidth;
    }

    clearCombatLog();
    choicesContainer.innerHTML = "";

    // Registrar ubicación en el diario
    if (scene.locationName) {
        registerLocation(scene.locationName);
    }

    if (scene.end) {
        let finalText = scene.text || "";
        if (currentScene === "winGame") {
            if (player.reputation >= 50) {
                finalText = "¡Has recuperado el Amuleto de Eldoria como un verdadero héroe! Tus actos bondadosos son cantados en todas las tabernas de Eldoria.";
            } else if (player.reputation <= -10) {
                finalText = "Has recuperado el Amuleto de Eldoria, pero tu nombre inspira más temor que esperanza. Los rumores hablan de un mercenario sin escrúpulos.";
            } else {
                finalText = "Has recuperado el Amuleto de Eldoria y restaurado la paz en la región. Tu historia será recordada, aunque no todos estén de acuerdo con tus métodos.";
            }
        }
        storyTextDisplay.innerHTML = finalText;
        storyTextDisplay.className = scene.win ? "story-text game-win-text" : "story-text game-over-text";
        restartButton.style.display = "block";

        if (storyPanel) {
            storyPanel.classList.add("visible");
        }
        return;
    }

    storyTextDisplay.className = "story-text";
    storyTextDisplay.innerHTML = scene.text || "";

    if (scene.combat) {
        if (scene.effects) {
            applyEffects(scene.effects);
        }
        startCombat(scene.combat, scene.combat.next, scene.requiresItemBonus);
        if (storyPanel) {
            storyPanel.classList.add("visible");
        }
        return;
    }

    if (scene.next && !scene.choices) {
        if (scene.effects) {
            applyEffects(scene.effects);
        }
        changeScene(scene.next);
        return;
    }

    if (scene.choices) {
        scene.choices.forEach(choice => {
            const button = document.createElement("button");
            button.classList.add("choice-btn");
            button.textContent = choice.text;

            let canChoose = true;
            let tooltip = "";

            if (choice.requires) {
                if (choice.requires.gold && player.gold < choice.requires.gold) {
                    button.disabled = true;
                    tooltip = `Necesitas ${choice.requires.gold} de oro.`;
                    canChoose = false;
                }
                if (choice.requires.item && !player.inventory.includes(choice.requires.item)) {
                    button.disabled = true;
                    tooltip = `Necesitas el objeto: ${choice.requires.item}.`;
                    canChoose = false;
                }
            }

            if (typeof choice.requiresReputationMin === "number" && player.reputation < choice.requiresReputationMin) {
                button.disabled = true;
                tooltip = `Tu reputación es demasiado baja.`;
                canChoose = false;
            }

            if (typeof choice.requiresReputationMax === "number" && player.reputation > choice.requiresReputationMax) {
                button.disabled = true;
                tooltip = `Tu reputación es demasiado alta para esta opción.`;
                canChoose = false;
            }

            if (choice.requiresKnowledge && !player.knowledge.includes(choice.requiresKnowledge)) {
                button.disabled = true;
                tooltip = `Necesitas conocer: ${choice.requiresKnowledge}.`;
                canChoose = false;
            }

            if (tooltip) button.title = tooltip;

            if (canChoose) {
                button.addEventListener("click", () => makeChoice(choice));
            }

            choicesContainer.appendChild(button);
        });
    }

    // Botón de volver atrás
    if (!scene.end && !combatActive && sceneHistory.length > 0 && currentScene !== "start" && currentScene !== "gameOver") {
        const backButton = document.createElement("button");
        backButton.classList.add("back-btn");
        backButton.textContent = "⬅ Volver atrás";
        backButton.addEventListener("click", goBack);
        choicesContainer.appendChild(backButton);
    }

    if (storyPanel) {
        storyPanel.classList.add("visible");
    }
}

// ===========================================
// 5. Lógica de elecciones y efectos
// ===========================================

function makeChoice(choice) {
    if (choice.skillCheck) {
        const {
            stat,
            baseChance = 50,
            successText,
            failText,
            successEffects = {},
            failEffects = {},
            successNext,
            failNext
        } = choice.skillCheck;

        const statValue = player[stat] || 0;
        const totalChance = Math.max(5, Math.min(95, baseChance + statValue));
        const roll = Math.random() * 100;
        const passed = roll < totalChance;

        const logIntro = `<br><span class="skill-check">Tirada de ${stat} (${Math.round(totalChance)}% de éxito) — resultado: ${roll.toFixed(1)}</span>`;

        if (passed) {
            applyEffects(successEffects);
            if (successText) {
                storyTextDisplay.innerHTML += `${logIntro}<br>${successText}`;
            }
            const target = successNext || choice.next || currentScene;
            changeScene(target);
        } else {
            applyEffects(failEffects);
            if (failText) {
                storyTextDisplay.innerHTML += `${logIntro}<br>${failText}`;
            }
            const target = failNext || choice.next || currentScene;
            changeScene(target);
        }
        return;
    }

    if (choice.effects) {
        applyEffects(choice.effects);
    }

    const targetScene = choice.next || "gameOver";
    changeScene(targetScene);
}

function applyEffects(effects) {
    if (!effects) return;

    if (typeof effects.health === "number") {
        player.health += effects.health;
        if (player.health > player.maxHealth) player.health = player.maxHealth;
        if (player.health < 0) player.health = 0;
    }
    if (typeof effects.gold === "number") {
        player.gold += effects.gold;
        if (player.gold < 0) player.gold = 0;
    }
    if (typeof effects.strength === "number") {
        player.strength += effects.strength;
    }
    if (typeof effects.agility === "number") {
        player.agility += effects.agility;
    }
    if (typeof effects.charisma === "number") {
        player.charisma += effects.charisma;
    }
    if (typeof effects.reputation === "number") {
        player.reputation += effects.reputation;
    }
    if (typeof effects.xp === "number") {
        player.xp += effects.xp;
        checkLevelUp();
    }
    if (effects.item && !player.inventory.includes(effects.item)) {
        player.inventory.push(effects.item);
    }
    if (effects.removeItem) {
        player.inventory = player.inventory.filter(item => item !== effects.removeItem);
    }
    if (effects.knowledge) {
        if (!player.knowledge.includes(effects.knowledge)) {
            player.knowledge.push(effects.knowledge);
        }
    }
    updatePlayerStats();
}

// ===========================================
// 6. Lógica de Combate
// ===========================================

function startCombat(combatConfig, nextScene, itemBonusConfig = {}) {
    combatActive = true;
    currentEnemy = {
        health: combatConfig.enemyHealth,
        attack: combatConfig.enemyAttack,
        defense: combatConfig.enemyDefense || 0
    };

    // Marcar misión activa si corresponde
    if (combatConfig.questName) {
        updateQuestStatus(combatConfig.questName, "Activa");
    }

    let playerCombatAttack = calculateAttackPower();

    // Bonos por objetos especiales
    for (const item in itemBonusConfig || {}) {
        if (player.inventory.includes(item)) {
            const bonus = itemBonusConfig[item];
            storyTextDisplay.innerHTML += `<br><em>${bonus.text}</em>`;
            if (bonus.bonus && typeof bonus.bonus.playerAttack === "number") {
                playerCombatAttack += bonus.bonus.playerAttack;
            }
            if (bonus.bonus && typeof bonus.bonus.enemyHealth === "number") {
                currentEnemy.health += bonus.bonus.enemyHealth;
            }
            if (bonus.removeItem) {
                player.inventory = player.inventory.filter(i => i !== item);
            }
        }
    }

    clearCombatLog();
    appendCombatLog(`Comienza el combate. Enemigo: <span class="combat-number">${currentEnemy.health}</span> HP. Tú: <span class="combat-number">${player.health}</span> HP.<br>`);

    choicesContainer.innerHTML = "";
    const attackButton = document.createElement("button");
    attackButton.classList.add("choice-btn");
    attackButton.textContent = `Atacar al enemigo`;
    attackButton.addEventListener("click", () => playerAttack(combatConfig, nextScene, playerCombatAttack));
    choicesContainer.appendChild(attackButton);

    restartButton.style.display = "none";
    updatePlayerStats();
}

function playerAttack(combatConfig, nextScene, playerCombatAttack) {
    if (!combatActive) return;

    let combatLog = "";

    const baseDamage = Math.floor(playerCombatAttack + Math.random() * 5);
    const damageDealt = Math.max(0, baseDamage - currentEnemy.defense);
    currentEnemy.health -= damageDealt;

    combatLog += `➡️ Atacas y causas <span class="combat-number">${damageDealt}</span> de daño. Enemigo: <span class="combat-number">${Math.max(0, currentEnemy.health)}</span> HP.<br>`;

    if (currentEnemy.health <= 0) {
        appendCombatLog(combatLog);
        storyTextDisplay.innerHTML += `<br><br>${combatConfig.successText}`;
        applyEffects(combatConfig.successEffects);

        if (combatConfig.questName) {
            storyTextDisplay.innerHTML += `<br><span class="quest-complete">✔ Misión completada: ${combatConfig.questName}</span>`;
            updateQuestStatus(combatConfig.questName, "Completada");
        }

        combatActive = false;
        const target = nextScene || "winGame";
        changeScene(target);
        return;
    }

    const enemyBaseDamage = Math.floor(Math.random() * currentEnemy.attack) + 5;
    const playerDefense = calculateDefense();
    const enemyDamage = Math.max(0, enemyBaseDamage - playerDefense);
    player.health -= enemyDamage;

    combatLog += `⬅️ El enemigo te ataca y te hace <span class="combat-number">${enemyDamage}</span> de daño. Tú: <span class="combat-number">${Math.max(0, player.health)}</span> HP.<br>`;

    updatePlayerStats();

    if (player.health <= 0) {
        appendCombatLog(combatLog);
        storyTextDisplay.innerHTML += `<br><br>${combatConfig.failText || ""}`;
        applyEffects(combatConfig.failEffects || {});
        combatActive = false;

        if (combatConfig.questName) {
            updateQuestStatus(combatConfig.questName, "Fallida");
        }

        changeScene("gameOver", false);
        return;
    }

    appendCombatLog(combatLog);

    choicesContainer.innerHTML = "";
    const attackButton = document.createElement("button");
    attackButton.classList.add("choice-btn");
    attackButton.textContent = `Atacar de nuevo`;
    attackButton.addEventListener("click", () => playerAttack(combatConfig, nextScene, playerCombatAttack));
    choicesContainer.appendChild(attackButton);
}

// ===========================================
// 7. Inventario y uso de objetos
// ===========================================

function getUsableItems() {
    return player.inventory.filter(itemName => {
        const def = ITEM_DEFINITIONS[itemName];
        return def && (def.type === "consumable" || def.type === "weapon" || def.type === "armor");
    });
}

function openItemUseMenu() {
    itemActionContainer.innerHTML = "";

    const usableItems = getUsableItems();
    if (usableItems.length === 0) {
        itemActionContainer.textContent = "No tienes objetos utilizables en este momento.";
        return;
    }

    const info = document.createElement("p");
    info.textContent = "Selecciona un objeto para usar o equipar:";
    itemActionContainer.appendChild(info);

    usableItems.forEach(itemName => {
        const def = ITEM_DEFINITIONS[itemName];
        const btn = document.createElement("button");
        btn.classList.add("item-btn");
        btn.title = def && def.description ? def.description : itemName;

        if (def.type === "consumable") {
            btn.textContent = `Usar ${itemName}`;
            btn.addEventListener("click", () => {
                applyEffects(def.effects || {});
                player.inventory = player.inventory.filter(i => i !== itemName);
                storyTextDisplay.innerHTML += `<br>🧪 Usas ${itemName}.`;
                itemActionContainer.innerHTML = "";
                renderScene();
            });
        } else if (def.type === "weapon") {
            btn.textContent = player.equipment.weapon === itemName ? `Quitar ${itemName}` : `Equipar ${itemName}`;
            btn.addEventListener("click", () => {
                if (player.equipment.weapon === itemName) {
                    player.equipment.weapon = null;
                } else {
                    player.equipment.weapon = itemName;
                }
                storyTextDisplay.innerHTML += `<br>⚔️ Ahora tu arma equipada es: ${player.equipment.weapon || "ninguna"}.`;
                itemActionContainer.innerHTML = "";
                updatePlayerStats();
            });
        } else if (def.type === "armor") {
            btn.textContent = player.equipment.armor === itemName ? `Quitar ${itemName}` : `Equipar ${itemName}`;
            btn.addEventListener("click", () => {
                if (player.equipment.armor === itemName) {
                    player.equipment.armor = null;
                } else {
                    player.equipment.armor = itemName;
                }
                storyTextDisplay.innerHTML += `<br>🛡️ Ahora tu armadura equipada es: ${player.equipment.armor || "ninguna"}.`;
                itemActionContainer.innerHTML = "";
                updatePlayerStats();
            });
        }
        itemActionContainer.appendChild(btn);
    });
}

// ===========================================
// 8. Inicio del juego y eventos
// ===========================================

function initializeGame() {
    initializePlayer();
    currentScene = "start";
    combatActive = false;
    currentEnemy = null;
    sceneHistory = [];
    visitedLocations = new Set();
    questLog = {};
    restartButton.style.display = "none";
    if (itemActionContainer) {
        itemActionContainer.innerHTML = "";
    }
    clearCombatLog();
    updateJournalUI();
    updatePlayerStats();
    renderScene();
}

restartButton.addEventListener("click", initializeGame);
if (useItemButton) {
    useItemButton.addEventListener("click", openItemUseMenu);
}

initializeGame();
