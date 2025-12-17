// =====================================================
// 0. Utilidades y estado global
// =====================================================

let player;
let world;
let currentScene = "start";
let combatActive = false;
let currentEnemy = null;
let sceneHistory = [];
let questLog = {};
let eventReturnScene = null;
let randomEventCooldown = 0;

// Log persistente en el story-panel (últimos N eventos)
let storyLog = []; // array de strings HTML
const STORY_LOG_MAX = 12;

// Para evitar re-rollear eventos aleatorios cuando “refrescás” UI (usar item / fabricar)
let suppressRandomOnce = false;

function pushStoryLog(html) {
  if (!html) return;
  storyLog.push(`<div class="story-log-entry">${html}</div>`);
  while (storyLog.length > STORY_LOG_MAX) storyLog.shift();
}

function renderStoryLogHTML() {
  if (!storyLog.length) return "";
  return `<div class="story-log"><strong>Bitácora</strong>${storyLog.join("")}</div>`;
}

// =====================================================
// 1. Ítems, materiales y recetas
// =====================================================

const ITEM_DEFINITIONS = {
  // Consumibles
  "Poción de Salud": { type: "consumable", effects: { health: 30 }, description: "Restaura 30 puntos de salud." },
  "Poción de Fuerza": { type: "consumable", effects: { strength: 5 }, description: "Aumenta tu Fuerza de forma permanente." },
  "Raciones": { type: "consumable", effects: { health: 15 }, description: "Recupera 15 puntos de salud." },

  // Equipo
  "Espada de Guardia": { type: "weapon", attackBonus: 5, description: "Espada reglamentaria, mejora tu ataque." },
  "Cota Ligera": { type: "armor", defenseBonus: 3, description: "Armadura ligera que reduce el daño recibido." },
  "Daga de Sombra": { type: "weapon", attackBonus: 4, description: "Arma discreta: rápida y letal." },

  // Llaves
  "Llave del Sol": { type: "key", description: "Llave dorada de luz cálida." },
  "Llave de la Luna": { type: "key", description: "Llave plateada que brilla en la oscuridad." },
  "Llave de Sangre": { type: "key", description: "Llave oscura, runas antiguas." },

  // Materiales
  "Hierbas": { type: "material", description: "Ingrediente para pociones." },
  "Mineral": { type: "material", description: "Material para forja." },
  "Cuero": { type: "material", description: "Material para armaduras ligeras." },
  "Polvo Arcano": { type: "material", description: "Catalizador mágico raro." }
};

const CRAFT_RECIPES = [
  {
    name: "Poción de Salud",
    station: "alchemist",
    costGold: 5,
    requires: { "Hierbas": 2 },
    gives: { item: "Poción de Salud", xp: 10 },
    note: "Receta básica."
  },
  {
    name: "Poción de Fuerza",
    station: "alchemist",
    costGold: 15,
    requires: { "Hierbas": 1, "Polvo Arcano": 1 },
    gives: { item: "Poción de Fuerza", xp: 20 },
    note: "Mejora permanente (Fuerza +5)."
  },
  {
    name: "Cota Ligera",
    station: "blacksmith",
    costGold: 25,
    requires: { "Cuero": 2, "Mineral": 1 },
    gives: { item: "Cota Ligera", xp: 15 },
    note: "Defensa +3 (equipable)."
  },
  {
    name: "Daga de Sombra",
    station: "blacksmith",
    costGold: 30,
    requires: { "Mineral": 1, "Cuero": 1, "Polvo Arcano": 1 },
    gives: { item: "Daga de Sombra", xp: 25, factions: { shadows: 5 }, threat: 3 },
    note: "Arma para estilo sigiloso."
  }
];

// =====================================================
// 2. DOM
// =====================================================

const storyTextDisplay = document.getElementById("storyText");
const choicesContainer = document.getElementById("choicesContainer");
const restartButton = document.getElementById("restartButton");
const backButton = document.getElementById("backButton");
const gameContainer = document.querySelector(".game-container");
const storyPanel = document.querySelector(".story-panel");

const playerHealthDisplay = document.getElementById("playerHealth");
const playerGoldDisplay = document.getElementById("playerGold");
const playerThreatDisplay = document.getElementById("playerThreat");
const playerActDisplay = document.getElementById("playerAct");

const playerInventoryDisplay = document.getElementById("playerInventory");
const playerLevelDisplay = document.getElementById("playerLevel");
const playerXPDisplay = document.getElementById("playerXP");
const playerStrengthDisplay = document.getElementById("playerStrength");
const playerAgilityDisplay = document.getElementById("playerAgility");
const playerCharismaDisplay = document.getElementById("playerCharisma");
const playerReputationDisplay = document.getElementById("playerReputation");
const playerAttackDisplay = document.getElementById("playerAttack");
const playerDefenseDisplay = document.getElementById("playerDefense");
const playerWeaponDisplay = document.getElementById("playerWeapon");
const playerArmorDisplay = document.getElementById("playerArmor");

const factionEldoriaDisplay = document.getElementById("factionEldoria");
const factionMerchantsDisplay = document.getElementById("factionMerchants");
const factionChurchDisplay = document.getElementById("factionChurch");
const factionShadowsDisplay = document.getElementById("factionShadows");
const playerCompanionsDisplay = document.getElementById("playerCompanions");
const playerKnowledgeDisplay = document.getElementById("playerKnowledge");

const useItemButton = document.getElementById("useItemButton");
const craftButton = document.getElementById("craftButton");
const itemActionContainer = document.getElementById("itemActionContainer");
const combatLogDisplay = document.getElementById("combatLog");

// =====================================================
// 3. Jugador, mundo, inventario por cantidades
// =====================================================

function initializePlayer() {
  player = {
    health: 100,
    maxHealth: 100,
    gold: 0,
    // inventario permite duplicados para cantidades
    inventory: [],
    baseAttack: 10,
    baseDefense: 0,
    strength: 10,
    agility: 10,
    charisma: 10,
    level: 1,
    xp: 0,
    reputation: 0,
    threat: 0,
    act: 1,
    equipment: { weapon: null, armor: null },
    factions: { eldoria: 0, merchants: 0, church: 0, shadows: 0, caravans: 0 },
    companions: [],
    knowledge: [] // strings
  };
}

function initializeWorld() {
  world = {
    eldoriaUnderSiege: false,
    churchPurified: false,
    shadowsAscendant: false,
    caravanRoutesSecure: false
  };
}

function inventoryCount(itemName) {
  return player.inventory.filter((x) => x === itemName).length;
}

function addItem(itemName, qty = 1) {
  for (let i = 0; i < qty; i++) player.inventory.push(itemName);
}

function removeItem(itemName, qty = 1) {
  let remaining = qty;
  const next = [];
  for (const it of player.inventory) {
    if (it === itemName && remaining > 0) {
      remaining--;
    } else {
      next.push(it);
    }
  }
  player.inventory = next;
  return remaining === 0;
}

function inventorySummary() {
  if (!player.inventory.length) return "Vacío";
  const map = new Map();
  for (const it of player.inventory) map.set(it, (map.get(it) || 0) + 1);
  // ordena con materiales primero, luego equipo, etc.
  const entries = Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  return entries.map(([k, v]) => (v > 1 ? `${k} x${v}` : k)).join(", ");
}

function hasKey(name) {
  return inventoryCount(name) > 0;
}

function hasAllKeys() {
  return hasKey("Llave del Sol") && hasKey("Llave de la Luna") && hasKey("Llave de Sangre");
}

function hasKnowledge(k) {
  return player.knowledge.includes(k);
}

function addKnowledge(k) {
  if (!k) return;
  if (!player.knowledge.includes(k)) player.knowledge.push(k);
}

function getWeaponBonus() {
  if (!player.equipment.weapon) return 0;
  const def = ITEM_DEFINITIONS[player.equipment.weapon];
  return def?.attackBonus || 0;
}

function getArmorBonus() {
  if (!player.equipment.armor) return 0;
  const def = ITEM_DEFINITIONS[player.equipment.armor];
  return def?.defenseBonus || 0;
}

function getCompanionAttackBonus() {
  let bonus = 0;
  if (player.companions.includes("Arthon el Mercenario")) bonus += 3;
  if (player.companions.includes("Lyris la Hechicera")) bonus += 2;
  if (player.companions.includes("Lobo del Claro")) bonus += 2;
  return bonus;
}

function getCompanionDefenseBonus() {
  let bonus = 0;
  if (player.companions.includes("Lobo del Claro")) bonus += 2;
  if (player.companions.includes("Lyris la Hechicera")) bonus += 1;
  return bonus;
}

function calculateAttackPower() {
  return player.baseAttack + player.strength + getWeaponBonus() + getCompanionAttackBonus();
}

function calculateDefense() {
  return player.baseDefense + getArmorBonus() + getCompanionDefenseBonus();
}

function checkLevelUp() {
  let leveled = false;
  while (player.xp >= player.level * 100) {
    player.xp -= player.level * 100;
    player.level += 1;
    player.maxHealth += 10;
    player.health = player.maxHealth;
    player.strength += 2;
    player.agility += 2;
    player.charisma += 1;
    leveled = true;
  }
  if (leveled) {
    pushStoryLog(`<strong>Subes a nivel ${player.level}</strong>. Atributos mejorados y salud restaurada.`);
  }
}

// =====================================================
// 4. UI
// =====================================================

function clearCombatLog() {
  combatLogDisplay.innerHTML = "";
}

function appendCombatLog(html) {
  combatLogDisplay.innerHTML += html;
  combatLogDisplay.scrollTop = combatLogDisplay.scrollHeight;
}

function setSceneBackground(scene) {
  const base = "game-container";
  const type = scene.sceneType ? `scene-${scene.sceneType}` : "scene-default";
  gameContainer.className = `${base} ${type}`;
}

function updateAct() {
  // Acto I: sin llaves
  // Acto II: al menos 1 llave o visitas capital
  // Acto III: en zona de montaña o con 3 llaves
  const scene = currentScene || "";
  const keys = (hasKey("Llave del Sol") ? 1 : 0) + (hasKey("Llave de la Luna") ? 1 : 0) + (hasKey("Llave de Sangre") ? 1 : 0);
  if (scene.startsWith("a3_") || keys >= 3) player.act = 3;
  else if (scene.startsWith("a2_") || keys >= 1) player.act = 2;
  else player.act = 1;
}

function updatePlayerStats() {
  updateAct();

  playerHealthDisplay.textContent = `${player.health}/${player.maxHealth}`;
  playerGoldDisplay.textContent = player.gold;
  playerThreatDisplay.textContent = player.threat;
  playerActDisplay.textContent = player.act === 1 ? "I" : player.act === 2 ? "II" : "III";

  playerInventoryDisplay.textContent = inventorySummary();
  playerLevelDisplay.textContent = player.level;
  playerXPDisplay.textContent = player.xp;

  playerStrengthDisplay.textContent = player.strength;
  playerAgilityDisplay.textContent = player.agility;
  playerCharismaDisplay.textContent = player.charisma;
  playerReputationDisplay.textContent = player.reputation;

  playerAttackDisplay.textContent = calculateAttackPower();
  playerDefenseDisplay.textContent = calculateDefense();

  playerWeaponDisplay.textContent = player.equipment.weapon || "Ninguna";
  playerArmorDisplay.textContent = player.equipment.armor || "Ninguna";

  factionEldoriaDisplay.textContent = player.factions.eldoria;
  factionMerchantsDisplay.textContent = player.factions.merchants;
  factionChurchDisplay.textContent = player.factions.church;
  factionShadowsDisplay.textContent = player.factions.shadows;

  playerCompanionsDisplay.textContent = player.companions.length ? player.companions.join(", ") : "Ninguno";
  playerKnowledgeDisplay.textContent = player.knowledge.length ? player.knowledge.join(", ") : "—";
}

// =====================================================
// 5. Quests
// =====================================================

function updateQuestStatus(name, status) {
  if (!name) return;
  questLog[name] = status;
}

function getQuestSummaryHTML() {
  const entries = Object.entries(questLog);
  if (!entries.length) return "";
  let html = "<br><br><em>Misiones:</em><br>";
  for (const [name, status] of entries) html += `• <strong>${name}</strong>: ${status}<br>`;
  return html;
}

// =====================================================
// 6. Eventos aleatorios y amenaza global
// =====================================================

const randomEventPools = {
  wilderness_low: ["re_lonePilgrim", "re_lostCaravan"],
  wilderness_high: ["re_shadowsAmbush", "re_corruptTaxmen"],
  road: ["re_mysteriousTraveler", "re_lonePilgrim"],
  city: ["re_cityPickpocket", "re_cityInformer"],
  mountain: ["re_shadowWhisperPre"]
};

function pickRandomEventTag(scene) {
  // amenaza alta -> eventos peligrosos; baja -> neutrales
  if (scene.randomEventTag === "city") return "city";
  if (scene.randomEventTag === "mountain") return "mountain";
  if (player.threat >= 50) return "wilderness_high";
  return "wilderness_low";
}

function triggerRandomEvent(scene) {
  const tag = pickRandomEventTag(scene);
  const pool = randomEventPools[tag] || [];
  if (!pool.length) return;
  eventReturnScene = currentScene;
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  currentScene = chosen;
  renderScene();
}

function clampThreat() {
  if (player.threat < 0) player.threat = 0;
  if (player.threat > 100) player.threat = 100;
}

function checkWorldState() {
  // Si amenaza alta, puede disparar asedio (la primera vez que vuelvas a Eldoria)
  if (player.threat >= 60) world.eldoriaUnderSiege = true;

  // Si sombras muy altas, “ascendencia”
  if (player.factions.shadows >= 30) world.shadowsAscendant = true;
}

// =====================================================
// 7. Motor de escenas
// =====================================================

function changeScene(newScene, pushHistory = true) {
  if (!newScene) return;

  if (
    pushHistory &&
    currentScene &&
    currentScene !== newScene &&
    !combatActive &&
    !gameData[currentScene]?.end
  ) {
    sceneHistory.push(currentScene);
  }

  currentScene = newScene;

  // Pequeño “costo de viaje”: si es escena de viaje, sube amenaza mínima
  const sc = gameData[newScene];
  if (sc?.isTravel) {
    player.threat += 1;
    if (player.reputation >= 30) player.threat -= 1; // si sos querido, el mundo “te protege”
    clampThreat();
  }

  checkWorldState();
  renderScene();
}

function goBack() {
  if (!sceneHistory.length || combatActive) return;
  const prev = sceneHistory.pop();
  currentScene = prev;
  combatActive = false;
  currentEnemy = null;
  clearCombatLog();
  suppressRandomOnce = true;
  renderScene();
}

function updateBackButton() {
  if (!combatActive && sceneHistory.length > 0 && !gameData[currentScene].end) {
    backButton.style.display = "block";
  } else {
    backButton.style.display = "none";
  }
}

function renderScene() {
  const scene = gameData[currentScene];
  if (!scene) {
    storyTextDisplay.innerHTML = "ERROR: escena no encontrada. Reinicia el juego.";
    storyTextDisplay.className = "story-text game-over-text";
    restartButton.style.display = "block";
    backButton.style.display = "none";
    return;
  }

  // Redirección por asedio: si Eldoria está bajo asedio, al entrar al hub ciudad te lleva a la escena de asedio
  if (!combatActive && !scene.end && world.eldoriaUnderSiege) {
    const enteringCityHub = currentScene === "a2_eldoriaCity" || currentScene === "a2_eldoriaGate";
    if (enteringCityHub && currentScene !== "a2_siegeIntro" && !world._siegeIntroSeen) {
      world._siegeIntroSeen = true;
      currentScene = "a2_siegeIntro";
      renderScene();
      return;
    }
  }

  // Eventos aleatorios
  if (
    !combatActive &&
    !scene.end &&
    scene.canTriggerRandomEvent &&
    randomEventCooldown <= 0 &&
    !suppressRandomOnce
  ) {
    if (Math.random() < 0.30) {
      randomEventCooldown = 3;
      triggerRandomEvent(scene);
      return;
    }
  }

  suppressRandomOnce = false;
  if (!scene.end && randomEventCooldown > 0) randomEventCooldown -= 1;

  setSceneBackground(scene);

  storyPanel.classList.remove("visible");
  void storyPanel.offsetWidth;

  clearCombatLog();
  choicesContainer.innerHTML = "";

  if (scene.end) {
    let finalText = scene.text || "";

    if (currentScene === "winGame") {
      if (player.reputation >= 50 && player.threat < 40) {
        finalText = "Eres recordado como el Héroe de Eldoria. Tu nombre se convierte en leyenda.";
      } else if (player.reputation <= -10 || world.shadowsAscendant) {
        finalText = "Controlaste el poder, pero el reino te teme. Las sombras celebran tu paso por la historia.";
      } else {
        finalText = "Sellaste un destino posible para Eldoria. Nadie sabe si fue el mejor, pero fue el tuyo.";
      }
    }

    if (currentScene === "guardianEnding") {
      finalText =
        "Aceptaste el pacto y te convertiste en el nuevo <strong>Guardián de la Cima</strong>. " +
        "No cumpliste el objetivo clásico, pero abriste otra línea: ahora el mundo negocia contigo… o te teme.";
    }

    storyTextDisplay.innerHTML = finalText + getQuestSummaryHTML() + renderStoryLogHTML();
    storyTextDisplay.className = scene.win === false ? "story-text game-over-text" : "story-text game-win-text";
    restartButton.style.display = "block";
    backButton.style.display = "none";
    storyPanel.classList.add("visible");
    return;
  }

  storyTextDisplay.className = "story-text";

  // Primero texto base de la escena
  let base = scene.text || "";

  // Efectos al entrar (se muestran en bitácora cuando corresponda)
  if (scene.effects) applyEffects(scene.effects, { silentLog: true });

  // Ensamble final del story-panel: texto + bitácora persistente
  storyTextDisplay.innerHTML = base + renderStoryLogHTML();

  // Combate
  if (scene.combat) {
    startCombat(scene.combat, scene.next || "gameOver");
    storyPanel.classList.add("visible");
    updatePlayerStats();
    updateBackButton();
    return;
  }

  // Escena de paso
  if (scene.next && !scene.choices) {
    changeScene(scene.next);
    return;
  }

  // Choices
  if (scene.choices) {
    scene.choices.forEach((choice) => {
      const btn = document.createElement("button");
      btn.classList.add("choice-btn");
      btn.textContent = choice.text;

      let canChoose = true;
      let tooltip = "";

      // Volver desde evento
      if (choice.next === "__BACK_AFTER_EVENT__" && !eventReturnScene) canChoose = false;

      // Requisitos
      if (choice.requires) {
        if (choice.requires.gold && player.gold < choice.requires.gold) {
          canChoose = false; tooltip = `Necesitas ${choice.requires.gold} de oro.`;
        }
        if (choice.requires.item && inventoryCount(choice.requires.item) <= 0) {
          canChoose = false; tooltip = `Necesitas: ${choice.requires.item}.`;
        }
      }

      if (typeof choice.requiresReputationMin === "number" && player.reputation < choice.requiresReputationMin) {
        canChoose = false; tooltip = `Reputación insuficiente.`;
      }
      if (typeof choice.requiresReputationMax === "number" && player.reputation > choice.requiresReputationMax) {
        canChoose = false; tooltip = `Tu reputación te bloquea esta opción.`;
      }

      if (typeof choice.requiresThreatMin === "number" && player.threat < choice.requiresThreatMin) {
        canChoose = false; tooltip = `Amenaza insuficiente para que esto ocurra.`;
      }
      if (typeof choice.requiresThreatMax === "number" && player.threat > choice.requiresThreatMax) {
        canChoose = false; tooltip = `Con tanta amenaza, esto no es viable.`;
      }

      if (choice.requiresKeysAll && !hasAllKeys()) {
        canChoose = false; tooltip = "Necesitas las Tres Llaves Antiguas.";
      }

      if (choice.requiresKnowledge && !hasKnowledge(choice.requiresKnowledge)) {
        canChoose = false; tooltip = `Necesitas conocimiento: ${choice.requiresKnowledge}.`;
      }

      if (tooltip) btn.title = tooltip;
      if (!canChoose) btn.disabled = true;
      if (canChoose) btn.addEventListener("click", () => makeChoice(choice));

      choicesContainer.appendChild(btn);
    });
  }

  updatePlayerStats();
  updateBackButton();
  storyPanel.classList.add("visible");
}

// =====================================================
// 8. Choices, skill checks, efectos
// =====================================================

function makeChoice(choice) {
  // Volver desde evento aleatorio
  if (choice.next === "__BACK_AFTER_EVENT__") {
    const target = eventReturnScene || "start";
    eventReturnScene = null;
    changeScene(target);
    return;
  }

  // Tirada de habilidad
  if (choice.skillCheck) {
    const sc = choice.skillCheck;
    const statValue = player[sc.stat] || 0;
    const totalChance = Math.max(5, Math.min(95, (sc.baseChance ?? 50) + statValue));
    const roll = Math.random() * 100;
    const passed = roll < totalChance;

    const intro = `<span class="skill-check">Tirada de ${sc.stat} (${Math.round(totalChance)}%): ${roll.toFixed(1)}</span>`;
    if (passed) {
      pushStoryLog(`${intro}<br>${sc.successText || "Éxito."}`);
      applyEffects(sc.successEffects || {});
      changeScene(sc.successNext || choice.next || currentScene);
    } else {
      pushStoryLog(`${intro}<br>${sc.failText || "Fallo."}`);
      applyEffects(sc.failEffects || {});
      changeScene(sc.failNext || choice.next || currentScene);
    }
    return;
  }

  if (choice.effects) applyEffects(choice.effects);

  if (choice.log) pushStoryLog(choice.log);

  changeScene(choice.next || "gameOver");
}

function clampStatRanges() {
  if (player.health < 0) player.health = 0;
  if (player.health > player.maxHealth) player.health = player.maxHealth;
  if (player.gold < 0) player.gold = 0;
  clampThreat();
}

function applyEffects(effects, opts = {}) {
  if (!effects) return;

  if (typeof effects.health === "number") player.health += effects.health;
  if (typeof effects.gold === "number") player.gold += effects.gold;
  if (typeof effects.strength === "number") player.strength += effects.strength;
  if (typeof effects.agility === "number") player.agility += effects.agility;
  if (typeof effects.charisma === "number") player.charisma += effects.charisma;
  if (typeof effects.reputation === "number") player.reputation += effects.reputation;
  if (typeof effects.threat === "number") player.threat += effects.threat;

  if (typeof effects.xp === "number") {
    player.xp += effects.xp;
    checkLevelUp();
  }

  if (effects.item) addItem(effects.item, 1);
  if (effects.items) {
    for (const [name, qty] of Object.entries(effects.items)) addItem(name, qty);
  }

  if (effects.removeItem) removeItem(effects.removeItem, 1);
  if (effects.removeItems) {
    for (const [name, qty] of Object.entries(effects.removeItems)) removeItem(name, qty);
  }

  if (effects.factions) {
    for (const [name, delta] of Object.entries(effects.factions)) {
      if (!(name in player.factions)) player.factions[name] = 0;
      player.factions[name] += delta;
    }
  }

  if (effects.companionAdd) {
    if (!player.companions.includes(effects.companionAdd)) player.companions.push(effects.companionAdd);
  }
  if (effects.companionRemove) {
    player.companions = player.companions.filter((c) => c !== effects.companionRemove);
  }

  if (effects.knowledgeAdd) addKnowledge(effects.knowledgeAdd);

  clampStatRanges();
  checkWorldState();

  // Log automático (si no se pidió silent)
  if (!opts.silentLog) {
    const parts = [];
    if (effects.gold) parts.push(`Oro ${effects.gold > 0 ? "+" : ""}${effects.gold}`);
    if (effects.health) parts.push(`Salud ${effects.health > 0 ? "+" : ""}${effects.health}`);
    if (effects.xp) parts.push(`XP +${effects.xp}`);
    if (effects.reputation) parts.push(`Reputación ${effects.reputation > 0 ? "+" : ""}${effects.reputation}`);
    if (effects.threat) parts.push(`Amenaza ${effects.threat > 0 ? "+" : ""}${effects.threat}`);
    if (effects.item) parts.push(`Obtienes: <strong>${effects.item}</strong>`);
    if (effects.knowledgeAdd) parts.push(`Conocimiento: <strong>${effects.knowledgeAdd}</strong>`);
    if (parts.length) pushStoryLog(parts.join(" · "));
  }

  updatePlayerStats();
}

// =====================================================
// 9. Combate (Mejora 3 consolidada)
// =====================================================

function startCombat(combatConfig, nextScene) {
  combatActive = true;
  currentEnemy = {
    name: combatConfig.enemyName || "Enemigo",
    health: combatConfig.enemyHealth,
    attack: combatConfig.enemyAttack,
    defense: combatConfig.enemyDefense || 0
  };

  if (combatConfig.questName && !questLog[combatConfig.questName]) {
    updateQuestStatus(combatConfig.questName, "Activa");
  }

  clearCombatLog();
  appendCombatLog(
    `<strong>${currentEnemy.name}</strong> aparece. Enemigo: <span class="combat-number">${currentEnemy.health}</span> HP. Tú: <span class="combat-number">${player.health}</span> HP.<br>`
  );

  choicesContainer.innerHTML = "";
  const attackButton = document.createElement("button");
  attackButton.classList.add("choice-btn");
  attackButton.textContent = "Atacar";
  attackButton.addEventListener("click", () => playerAttack(combatConfig, nextScene));
  choicesContainer.appendChild(attackButton);

  restartButton.style.display = "none";
  updatePlayerStats();
  updateBackButton();
}

function playerAttack(combatConfig, nextScene) {
  if (!combatActive) return;

  let log = "";

  // Daño con rango (Mejora 3)
  const playerDamageBase = Math.floor(calculateAttackPower() + Math.random() * 5);
  const playerDamage = Math.max(0, playerDamageBase - (currentEnemy.defense || 0));
  currentEnemy.health -= playerDamage;

  log += `➡️ Haces <span class="combat-number">${playerDamage}</span> daño. Enemigo: <span class="combat-number">${Math.max(0, currentEnemy.health)}</span> HP.<br>`;

  if (currentEnemy.health <= 0) {
    appendCombatLog(log);

    if (combatConfig.successText) pushStoryLog(combatConfig.successText);
    if (combatConfig.successEffects) applyEffects(combatConfig.successEffects);

    if (combatConfig.questName) {
      updateQuestStatus(combatConfig.questName, "Completada");
      pushStoryLog(`<span class="quest-complete">✔ Misión completada: ${combatConfig.questName}</span>`);
    }

    combatActive = false;
    currentEnemy = null;
    changeScene(nextScene || "winGame", true);
    return;
  }

  // Turno enemigo
  const enemyBase = Math.floor(Math.random() * currentEnemy.attack) + 5;
  const enemyDamage = Math.max(0, enemyBase - calculateDefense());
  player.health -= enemyDamage;
  clampStatRanges();

  log += `⬅️ Recibes <span class="combat-number">${enemyDamage}</span> daño. Tú: <span class="combat-number">${player.health}</span> HP.<br>`;
  updatePlayerStats();

  if (player.health <= 0) {
    appendCombatLog(log);

    if (combatConfig.failText) pushStoryLog(combatConfig.failText);
    if (combatConfig.failEffects) applyEffects(combatConfig.failEffects);

    if (combatConfig.questName) updateQuestStatus(combatConfig.questName, "Fallida");

    combatActive = false;
    currentEnemy = null;
    changeScene("gameOver", false);
    return;
  }

  appendCombatLog(log);

  choicesContainer.innerHTML = "";
  const attackButton = document.createElement("button");
  attackButton.classList.add("choice-btn");
  attackButton.textContent = "Atacar de nuevo";
  attackButton.addEventListener("click", () => playerAttack(combatConfig, nextScene));
  choicesContainer.appendChild(attackButton);
}

// =====================================================
// 10. Inventario: usar/equipar + crafting
// =====================================================

function getUsableItems() {
  return player.inventory.filter((name) => {
    const def = ITEM_DEFINITIONS[name];
    return def && (def.type === "consumable" || def.type === "weapon" || def.type === "armor");
  });
}

function openItemUseMenu() {
  itemActionContainer.innerHTML = "";
  const usable = Array.from(new Set(getUsableItems())); // únicos para botones
  if (!usable.length) {
    itemActionContainer.textContent = "No tienes objetos utilizables.";
    return;
  }

  const info = document.createElement("p");
  info.textContent = "Selecciona un objeto para usar o equipar:";
  itemActionContainer.appendChild(info);

  usable.forEach((name) => {
    const def = ITEM_DEFINITIONS[name];
    const btn = document.createElement("button");
    btn.classList.add("item-btn");
    btn.title = def?.description || name;

    if (def.type === "consumable") {
      btn.textContent = `Usar ${name} (${inventoryCount(name)})`;
      btn.addEventListener("click", () => {
        applyEffects(def.effects || {});
        removeItem(name, 1);
        pushStoryLog(`🧪 Usas <strong>${name}</strong>.`);
        itemActionContainer.innerHTML = "";
        suppressRandomOnce = true;
        renderScene();
      });
    } else if (def.type === "weapon") {
      btn.textContent = player.equipment.weapon === name ? `Quitar ${name}` : `Equipar ${name}`;
      btn.addEventListener("click", () => {
        player.equipment.weapon = player.equipment.weapon === name ? null : name;
        pushStoryLog(`⚔️ Arma: <strong>${player.equipment.weapon || "ninguna"}</strong>.`);
        itemActionContainer.innerHTML = "";
        updatePlayerStats();
        suppressRandomOnce = true;
        renderScene();
      });
    } else if (def.type === "armor") {
      btn.textContent = player.equipment.armor === name ? `Quitar ${name}` : `Equipar ${name}`;
      btn.addEventListener("click", () => {
        player.equipment.armor = player.equipment.armor === name ? null : name;
        pushStoryLog(`🛡️ Armadura: <strong>${player.equipment.armor || "ninguna"}</strong>.`);
        itemActionContainer.innerHTML = "";
        updatePlayerStats();
        suppressRandomOnce = true;
        renderScene();
      });
    }

    itemActionContainer.appendChild(btn);
  });
}

function currentCraftStation() {
  // “profesional”: solo podés fabricar en talleres/ciudad (blacksmith / alchemist)
  const s = currentScene;
  if (s === "a2_blacksmith") return "blacksmith";
  if (s === "a2_alchemist") return "alchemist";
  return null;
}

function canCraft(recipe) {
  if (player.gold < recipe.costGold) return { ok: false, why: "Oro insuficiente." };
  for (const [item, qty] of Object.entries(recipe.requires)) {
    if (inventoryCount(item) < qty) return { ok: false, why: `Falta: ${item} x${qty}.` };
  }
  return { ok: true };
}

function craft(recipe) {
  const station = currentCraftStation();
  if (station !== recipe.station) {
    pushStoryLog(`Necesitás un taller adecuado (${recipe.station}).`);
    return;
  }

  const check = canCraft(recipe);
  if (!check.ok) {
    pushStoryLog(`No puedes fabricar <strong>${recipe.name}</strong>: ${check.why}`);
    return;
  }

  player.gold -= recipe.costGold;
  for (const [item, qty] of Object.entries(recipe.requires)) removeItem(item, qty);

  // Entrega
  if (recipe.gives?.item) addItem(recipe.gives.item, 1);
  applyEffects({ ...(recipe.gives || {}) }, { silentLog: true });
  pushStoryLog(`🔧 Fabricas <strong>${recipe.name}</strong> (costo: ${recipe.costGold} oro).`);

  updatePlayerStats();
  suppressRandomOnce = true;
  renderScene();
}

function openCraftMenu() {
  itemActionContainer.innerHTML = "";

  const station = currentCraftStation();
  if (!station) {
    itemActionContainer.innerHTML = "Para fabricar necesitas estar en una <strong>Herrería</strong> o <strong>Alquimia</strong> (en Eldoria).";
    return;
  }

  const header = document.createElement("p");
  header.innerHTML = `Estación actual: <strong>${station}</strong>. Recetas disponibles:`;
  itemActionContainer.appendChild(header);

  CRAFT_RECIPES.filter(r => r.station === station).forEach((r) => {
    const reqText = Object.entries(r.requires).map(([k, v]) => `${k} x${v}`).join(", ");
    const btn = document.createElement("button");
    btn.classList.add("item-btn");
    btn.innerHTML = `Fabricar ${r.name} — ${r.costGold} oro (<em>${reqText}</em>)`;
    btn.title = r.note || "";
    btn.addEventListener("click", () => craft(r));
    itemActionContainer.appendChild(btn);
  });
}

// =====================================================
// 11. GAME DATA (nuevas zonas + facciones + dungeons + amenaza)
// =====================================================

const gameData = {
  // ---------------- HUBS ----------------

  start: {
    sceneType: "village",
    text:
      "Te despiertas en <strong>Arroyo Gris</strong>, un puesto fronterizo. La Cima Sombría se menciona en susurros. " +
      "En el pueblo hay guardias, un santuario y viajeros.",
    choices: [
      { text: "Hablar con el capitán de la guardia", next: "a1_guardCaptain" },
      { text: "Visitar el santuario", next: "a1_shrine" },
      { text: "Salir al bosque", next: "a1_forestEdge" },
      { text: "Consultar el mapa del mundo", next: "worldMap" }
    ]
  },

  worldMap: {
    sceneType: "road",
    isTravel: true,
    text: "Extiendes un mapa. Las rutas dependen de tus conocimientos y del estado del mundo.",
    choices: [
      { text: "Arroyo Gris", next: "start" },
      { text: "Llanuras del Silencio", next: "a2_plainsGate" },
      { text: "Ciudad de Eldoria", next: "a2_eldoriaCity" },
      { text: "Río Claro (nuevo pueblo)", next: "a2_rioClaro", requiresReputationMin: 0 },
      { text: "Fortín Rojo (puesto militar)", next: "a2_fortinRojo", requires: { item: "Espada de Guardia" } },
      { text: "Bosque Sombrío", next: "a2_darkForestEntrance" },
      { text: "Criptas de los Reyes", next: "a2_cryptEntrance" },
      { text: "Torre de Bruma (secreta)", next: "a2_mistTowerEntrance", requiresKnowledge: "Torre de Bruma" },
      { text: "Base de la Cima Sombría", next: "a3_mountainBase" }
    ]
  },

  // ---------------- ACTO I ----------------

  a1_guardCaptain: {
    sceneType: "village",
    text:
      "<span class='npc-dialogue'>\"La frontera está frágil. Si de verdad vas a subir algún día, primero demuestra que puedes proteger a otros.\"</span><br>" +
      "Te entrega una pequeña bolsa con monedas.",
    effects: { gold: 10, xp: 10, factions: { eldoria: 5 } },
    next: "start"
  },

  a1_shrine: {
    sceneType: "village",
    text:
      "El sacerdote te observa con calma.<br>" +
      "<span class='npc-dialogue'>\"La montaña responde a la intención. La luz se gana. Las sombras se aceptan.\"</span><br>" +
      "Habla de reliquias y señales.",
    effects: { xp: 10, reputation: 3, factions: { church: 5 } },
    choices: [
      { text: "Pedir una misión de la Iglesia", next: "a1_churchQuestOffer" },
      { text: "Volver al pueblo", next: "start" }
    ]
  },

  a1_churchQuestOffer: {
    sceneType: "village",
    text:
      "<span class='npc-dialogue'>\"Un acólito no regresó del Bosque. No busco violencia: busco un rescate.\"</span>",
    choices: [
      {
        text: "Aceptar misión: Rescate del acólito",
        next: "a1_acolyteTrail",
        effects: { xp: 10 },
        log: "Misión aceptada: <strong>Rescate del acólito</strong>."
      },
      { text: "Rechazar", next: "a1_shrine" }
    ]
  },

  a1_forestEdge: {
    sceneType: "forest",
    canTriggerRandomEvent: true,
    isTravel: true,
    text:
      "El bosque te recibe con aire húmedo. Hay senderos hacia un claro y una zona más oscura entre árboles.",
    choices: [
      { text: "Explorar el claro", next: "a1_wolfClearing" },
      { text: "Seguir huellas humanas (posible acólito)", next: "a1_acolyteTrail" },
      { text: "Regresar", next: "start" }
    ]
  },

  a1_wolfClearing: {
    sceneType: "forest",
    text:
      "Un lobo grande te observa desde la distancia. No parece atacar, pero tampoco confía.",
    choices: [
      {
        text: "Intentar calmarlo (Carisma)",
        skillCheck: {
          stat: "charisma",
          baseChance: 25,
          successText: "El lobo se acerca, olfatea tu mano y decide seguirte a distancia.",
          successEffects: { xp: 20, reputation: 8, companionAdd: "Lobo del Claro" },
          failText: "El lobo interpreta tu gesto como una provocación.",
          failNext: "a1_wolfCombat"
        },
        next: "a1_wolfClearing"
      },
      { text: "Atacar", next: "a1_wolfCombat" },
      { text: "Retirarte", next: "a1_forestEdge" }
    ]
  },

  a1_wolfCombat: {
    sceneType: "forest",
    text: "El lobo se lanza con colmillos afilados.",
    combat: {
      enemyName: "Lobo del claro",
      enemyHealth: 28,
      enemyAttack: 14,
      enemyDefense: 1,
      successText: "El lobo huye. El área queda más segura.",
      successEffects: { xp: 30, reputation: 3, items: { "Cuero": 1 } },
      failText: "El lobo te hiere y escapa.",
      failEffects: { health: -25, threat: 2 },
      questName: "Seguridad del bosque"
    },
    next: "a1_forestEdge"
  },

  a1_acolyteTrail: {
    sceneType: "forest",
    text:
      "Sigues huellas nerviosas. Encuentras un símbolo de la Iglesia tallado en un árbol… y un ruido detrás.",
    combat: {
      enemyName: "Merodeador del bosque",
      enemyHealth: 26,
      enemyAttack: 13,
      enemyDefense: 1,
      successText:
        "Derrotas al merodeador y encuentras un saquito con hierbas y una nota: “Estoy vivo. Me escondo cerca del arroyo”.",
      successEffects: { xp: 30, items: { "Hierbas": 2 }, knowledgeAdd: "Arroyo oculto" },
      failText: "Te golpean y consigues escapar, pero pierdes el rastro.",
      failEffects: { health: -20, threat: 2 },
      questName: "Rescate del acólito"
    },
    next: "a1_hiddenCreek"
  },

  a1_hiddenCreek: {
    sceneType: "forest",
    text:
      "Llegas a un arroyo oculto. Ves a un joven acólito temblando. Al verte, respira aliviado.<br>" +
      "<span class='npc-dialogue'>\"Gracias… no buscaba la montaña. Buscaba pruebas de una torre que aparece con niebla…\"</span>",
    choices: [
      {
        text: "Escoltarlo al santuario (buena acción)",
        next: "a1_returnAcolyte",
        effects: { reputation: 12, factions: { church: 10 }, xp: 25, threat: -2 },
        log: "Escoltas al acólito a salvo."
      },
      {
        text: "Interrogarlo por la torre (Carisma)",
        next: "a1_hiddenCreek",
        skillCheck: {
          stat: "charisma",
          baseChance: 30,
          successText: "Te revela el nombre: <strong>Torre de Bruma</strong>. Dice que se abre con signos de la biblioteca arcana.",
          successEffects: { knowledgeAdd: "Torre de Bruma", xp: 15 },
          failText: "No confía lo suficiente y se cierra en silencio.",
          failEffects: { reputation: -2 }
        }
      },
      { text: "Dejarlo ir solo (acción cruel)", next: "a1_forestEdge", effects: { reputation: -8, threat: 5 } }
    ]
  },

  a1_returnAcolyte: {
    sceneType: "village",
    text:
      "El sacerdote te recibe con gratitud.<br><span class='npc-dialogue'>\"Has elegido la luz cuando era más difícil.\"</span>",
    effects: { gold: 15, xp: 30 },
    next: "start"
  },

  // ---------------- ACTO II ----------------

  a2_plainsGate: {
    sceneType: "plains",
    canTriggerRandomEvent: true,
    isTravel: true,
    text:
      "Las Llanuras del Silencio se extienden. Caravanas van y vienen, pero el miedo se nota en sus ojos.",
    choices: [
      { text: "Ir a Eldoria", next: "a2_eldoriaGate" },
      { text: "Buscar recursos (hierbas/mineral)", next: "a2_gatherPlains" },
      { text: "Consultar mapa", next: "worldMap" }
    ]
  },

  a2_gatherPlains: {
    sceneType: "plains",
    text:
      "Exploras la zona con paciencia. Encuentras materiales útiles para fabricar.",
    effects: { items: { "Hierbas": 1, "Mineral": 1 }, xp: 10 },
    next: "a2_plainsGate"
  },

  a2_eldoriaGate: {
    sceneType: "city",
    isTravel: true,
    text:
      "Las puertas de Eldoria se abren. Guardias tensos. Rumores de infiltrados.",
    effects: { xp: 10, factions: { eldoria: 5 } },
    next: "a2_eldoriaCity"
  },

  a2_siegeIntro: {
    sceneType: "city",
    text:
      "Al entrar, suena una alarma. <strong>Eldoria está bajo asedio</strong>: disturbios, humo y gritos.<br>" +
      "<span class='npc-dialogue'>\"¡La ciudad se rompe desde adentro!\"</span> grita un capitán.",
    choices: [
      { text: "Ayudar a la guardia a contener el caos", next: "a2_siegeCombat" },
      { text: "Aprovechar el caos para un negocio sucio (Sombras)", next: "a2_siegeShadowsDeal", requiresReputationMax: 10 }
    ]
  },

  a2_siegeCombat: {
    sceneType: "city",
    text: "Te abalanzas contra agitadores y saqueadores.",
    combat: {
      enemyName: "Cabecilla del motín",
      enemyHealth: 40,
      enemyAttack: 18,
      enemyDefense: 2,
      successText: "La guardia recupera control parcial. La ciudad respira… por ahora.",
      successEffects: { xp: 50, reputation: 15, factions: { eldoria: 20 }, threat: -10, items: { "Cuero": 1 } },
      failText: "Te superan. La ciudad cae más en el caos.",
      failEffects: { health: -35, reputation: -8, threat: 8 },
      questName: "Asedio en Eldoria"
    },
    next: "a2_eldoriaCity"
  },

  a2_siegeShadowsDeal: {
    sceneType: "city",
    text:
      "<span class='npc-dialogue'>\"En el caos, nacen oportunidades.\"</span> Un desconocido te ofrece oro por “cerrar una puerta”.",
    choices: [
      {
        text: "Aceptar (sube amenaza, sube Sombras)",
        next: "a2_eldoriaCity",
        effects: { gold: 40, factions: { shadows: 15 }, reputation: -10, threat: 10, xp: 25 },
        log: "Hiciste un trato oscuro durante el asedio."
      },
      { text: "Rechazar", next: "a2_eldoriaCity", effects: { reputation: 5, factions: { church: 5 }, threat: -2 } }
    ]
  },

  a2_eldoriaCity: {
    sceneType: "city",
    canTriggerRandomEvent: true,
    randomEventTag: "city",
    text:
      "Eldoria es enorme: posadas, biblioteca, herrería y callejones. Aquí las facciones compiten por influencia.",
    choices: [
      { text: "Posada \"Loto Azul\"", next: "a2_inn" },
      { text: "Biblioteca Arcana", next: "a2_arcaneLibrary" },
      { text: "Herrería (craft)", next: "a2_blacksmith" },
      { text: "Alquimia (craft)", next: "a2_alchemist" },
      { text: "Cuartel de la guardia (misiones Eldoria)", next: "a2_barracksHub" },
      { text: "Santuario urbano (misiones Iglesia)", next: "a2_cityShrineHub" },
      { text: "Callejón de Sombras (misiones Sombras)", next: "a2_shadowsHub", requiresReputationMax: 15 },
      { text: "Salir a las rutas", next: "a2_plainsGate" },
      { text: "Consultar mapa", next: "worldMap" }
    ]
  },

  // -- Posada: reclutar Arthon y rumor de llave del sol/luna etc. --
  a2_inn: {
    sceneType: "city",
    text:
      "En el Loto Azul se negocia información. Un mercenario te mira de reojo y una mesa de comerciantes habla de rutas.",
    choices: [
      {
        text: "Reclutar a Arthon el Mercenario (30 oro)",
        next: "a2_eldoriaCity",
        requires: { gold: 30 },
        effects: { gold: -30, companionAdd: "Arthon el Mercenario", xp: 25, factions: { shadows: 5 } },
        log: "Arthon se une como compañero."
      },
      {
        text: "Conseguir trabajo de escolta para Comerciantes",
        next: "a2_merchantsQuestOffer"
      },
      { text: "Volver", next: "a2_eldoriaCity" }
    ]
  },

  a2_merchantsQuestOffer: {
    sceneType: "city",
    text:
      "<span class='npc-dialogue'>\"Río Claro está aislado. Si reabrimos esa ruta, todos ganamos.\"</span>",
    choices: [
      {
        text: "Aceptar misión: Reabrir ruta a Río Claro",
        next: "a2_routeToRioClaro",
        effects: { xp: 15, factions: { merchants: 10 } },
        log: "Misión aceptada: <strong>Ruta a Río Claro</strong>."
      },
      { text: "Rechazar", next: "a2_inn" }
    ]
  },

  a2_routeToRioClaro: {
    sceneType: "road",
    isTravel: true,
    canTriggerRandomEvent: true,
    text:
      "Avanzas por caminos secundarios hacia Río Claro. Si la amenaza es alta, habrá emboscadas.",
    combat: {
      enemyName: "Asaltante de ruta",
      enemyHealth: 34,
      enemyAttack: 17,
      enemyDefense: 2,
      successText: "Derrotas a los asaltantes. La ruta queda más segura.",
      successEffects: { xp: 40, reputation: 10, factions: { merchants: 15 }, threat: -5, items: { "Mineral": 1 } },
      failText: "Te hieren y se llevan parte del cargamento.",
      failEffects: { health: -30, reputation: -5, threat: 5 },
      questName: "Ruta a Río Claro"
    },
    next: "a2_rioClaro"
  },

  a2_rioClaro: {
    sceneType: "village",
    text:
      "<strong>Río Claro</strong> es un pueblo ribereño. Hay un muelle, un curandero y una pequeña milicia local.",
    choices: [
      {
        text: "Cobrar recompensa de Comerciantes",
        next: "a2_rioClaroReward",
        requiresReputationMin: 0
      },
      {
        text: "Ayudar al curandero (obtienes materiales)",
        next: "a2_rioClaroHealer"
      },
      { text: "Volver a Eldoria", next: "a2_eldoriaCity" },
      { text: "Consultar mapa", next: "worldMap" }
    ]
  },

  a2_rioClaroReward: {
    sceneType: "village",
    text:
      "Los comerciantes locales te pagan por reabrir la ruta.",
    effects: { gold: 35, xp: 25, factions: { merchants: 10 } },
    next: "a2_rioClaro"
  },

  a2_rioClaroHealer: {
    sceneType: "village",
    text:
      "<span class='npc-dialogue'>\"Si me traes hierbas y calma, yo te daré lo que necesites.\"</span>",
    effects: { items: { "Hierbas": 2, "Polvo Arcano": 1 }, xp: 15, reputation: 5, threat: -2 },
    next: "a2_rioClaro"
  },

  // -- Biblioteca: desbloquear Torre de Bruma (knowledge) y Lyris --
  a2_arcaneLibrary: {
    sceneType: "city",
    text:
      "La biblioteca arcana guarda secretos. Un bibliotecario te observa. Una hechicera estudia sola.",
    choices: [
      {
        text: "Investigar sobre la Torre de Bruma (Carisma)",
        next: "a2_arcaneLibrary",
        skillCheck: {
          stat: "charisma",
          baseChance: 30,
          successText: "El bibliotecario, a regañadientes, te entrega un mapa sellado. Aprendes: <strong>Torre de Bruma</strong>.",
          successEffects: { knowledgeAdd: "Torre de Bruma", xp: 20 },
          failText: "Te echa con una excusa. Tendrás que ganarte su confianza primero.",
          failEffects: { reputation: -2 }
        }
      },
      {
        text: "Invitar a Lyris a unirse (requiere reputación ≥ 5)",
        next: "a2_eldoriaCity",
        requiresReputationMin: 5,
        effects: { companionAdd: "Lyris la Hechicera", xp: 25, factions: { church: 5 } },
        log: "Lyris se une como compañera."
      },
      { text: "Volver", next: "a2_eldoriaCity" }
    ]
  },

  // -- Herrería y Alquimia: crafting stations --
  a2_blacksmith: {
    sceneType: "city",
    text:
      "La herrería está caliente y ruidosa.<br><span class='npc-dialogue'>\"Si tenés materiales y oro, yo te lo convierto en acero\"</span>.",
    choices: [
      { text: "Fabricar (usa el botón Fabricar)", next: "a2_blacksmith", log: "Estás en Herrería (puedes fabricar)."},
      { text: "Volver", next: "a2_eldoriaCity" }
    ]
  },

  a2_alchemist: {
    sceneType: "city",
    text:
      "La alquimia huele a hierbas y humo.<br><span class='npc-dialogue'>\"La fuerza se destila. Pero el precio siempre se cobra\"</span>.",
    choices: [
      { text: "Fabricar (usa el botón Fabricar)", next: "a2_alchemist", log: "Estás en Alquimia (puedes fabricar)."},
      { text: "Volver", next: "a2_eldoriaCity" }
    ]
  },

  // -- Facción: Eldoria (guardia) --
  a2_barracksHub: {
    sceneType: "city",
    text:
      "En el cuartel, la guardia busca estabilidad. Con amenaza alta, la prioridad es contener el caos.",
    choices: [
      {
        text: "Tomar misión: Patrulla nocturna",
        next: "a2_patrolNight",
        effects: { xp: 10, factions: { eldoria: 10 } },
        log: "Misión aceptada: <strong>Patrulla nocturna</strong>."
      },
      {
        text: "Solicitar equipo de guardia (Espada de Guardia gratis si Eldoria ≥ 15)",
        next: "a2_getGuardSword",
        requiresReputationMin: -999
      },
      { text: "Volver", next: "a2_eldoriaCity" }
    ]
  },

  a2_getGuardSword: {
    sceneType: "city",
    text:
      "El capitán te mide de pies a cabeza.",
    choices: [
      {
        text: "Pedir espada (requiere Eldoria ≥ 15)",
        next: "a2_eldoriaCity",
        requiresReputationMin: -999,
        skillCheck: {
          stat: "charisma",
          baseChance: 10,
          successText: "Te la entrega: “No me hagas arrepentirme”.",
          successEffects: { item: "Espada de Guardia", xp: 10, factions: { eldoria: 5 } },
          failText: "No confía todavía. “Gánatelo”.",
          failEffects: {}
        }
      },
      { text: "Volver", next: "a2_barracksHub" }
    ]
  },

  a2_patrolNight: {
    sceneType: "city",
    canTriggerRandomEvent: false,
    text:
      "Patrullas callejones. Al final de la noche, un grupo armado sale de una puerta trasera.",
    combat: {
      enemyName: "Contrabandistas",
      enemyHealth: 38,
      enemyAttack: 18,
      enemyDefense: 2,
      successText: "La guardia gana terreno. Capturas una bolsa con materiales.",
      successEffects: { xp: 45, reputation: 10, factions: { eldoria: 15 }, threat: -5, items: { "Mineral": 1, "Cuero": 1 } },
      failText: "Te golpean y escapan entre sombras.",
      failEffects: { health: -35, threat: 5, reputation: -4 },
      questName: "Patrulla nocturna"
    },
    next: "a2_eldoriaCity"
  },

  // -- Facción: Iglesia (purificación / dungeon) --
  a2_cityShrineHub: {
    sceneType: "city",
    text:
      "El santuario urbano está tenso. Se rumorea corrupción espiritual bajo la ciudad.",
    choices: [
      {
        text: "Tomar misión: Purificar las Catacumbas",
        next: "a2_catacombsEntrance",
        effects: { xp: 10, factions: { church: 10 } },
        log: "Misión aceptada: <strong>Purificar las Catacumbas</strong>."
      },
      {
        text: "Pedir bendición (reduce amenaza)",
        next: "a2_eldoriaCity",
        effects: { threat: -3, reputation: 3, xp: 10, factions: { church: 5 } },
        log: "Recibes una bendición."
      },
      { text: "Volver", next: "a2_eldoriaCity" }
    ]
  },

  a2_catacombsEntrance: {
    sceneType: "crypt",
    isTravel: true,
    text:
      "Desciendes a las catacumbas bajo Eldoria. El aire está pesado, como si algo respirara en la oscuridad.",
    combat: {
      enemyName: "Corrupto menor",
      enemyHealth: 34,
      enemyAttack: 17,
      enemyDefense: 2,
      successText: "Rompes el foco inicial de corrupción. El camino se abre.",
      successEffects: { xp: 35, threat: -3, items: { "Polvo Arcano": 1 } },
      failText: "El corrupto te hiere antes de desvanecerse.",
      failEffects: { health: -30, threat: 3 },
      questName: "Purificar las Catacumbas"
    },
    next: "a2_catacombsCore"
  },

  a2_catacombsCore: {
    sceneType: "crypt",
    text:
      "En el núcleo, un altar invertido drena luz. Podés sellarlo o profanarlo.",
    choices: [
      {
        text: "Sellar el altar (Iglesia +, amenaza -)",
        next: "a2_eldoriaCity",
        effects: { xp: 60, reputation: 15, factions: { church: 20 }, threat: -10, knowledgeAdd: "Sello de Luz" },
        log: "Sellaste el altar de las catacumbas."
      },
      {
        text: "Profanar el altar (Sombras +, amenaza +) — ruta alternativa",
        next: "a2_eldoriaCity",
        effects: { xp: 60, reputation: -10, factions: { shadows: 20 }, threat: 12, knowledgeAdd: "Rito de Sombra" },
        log: "Profanaste el altar: tu nombre empieza a circular en la oscuridad."
      }
    ]
  },

  // -- Facción: Sombras (misiones grises) --
  a2_shadowsHub: {
    sceneType: "city",
    text:
      "Un callejón sin luz. Una voz baja te mide.<br><span class='npc-dialogue'>\"Si estás aquí, no sos inocente. ¿Trabajás?\"</span>",
    choices: [
      {
        text: "Aceptar trabajo: Robar un sello del consejo (Agilidad)",
        next: "a2_shadowsHub",
        skillCheck: {
          stat: "agility",
          baseChance: 25,
          successText: "Te movés como humo. Robás el sello y desaparecés.",
          successEffects: { gold: 35, xp: 40, factions: { shadows: 15 }, threat: 8, reputation: -8, item: "Polvo Arcano" },
          failText: "Te descubren. Escapás, pero quedás marcado.",
          failEffects: { health: -20, threat: 10, reputation: -5 }
        }
      },
      {
        text: "Pedir acceso a información de la Cima (requiere Sombras ≥ 20)",
        next: "a2_shadowsInfo",
        requiresThreatMin: 0
      },
      { text: "Salir", next: "a2_eldoriaCity" }
    ]
  },

  a2_shadowsInfo: {
    sceneType: "city",
    text:
      "<span class='npc-dialogue'>\"Si querés la Cima, existe un camino que no necesita salvar a nadie: el pacto.\"</span>",
    effects: { knowledgeAdd: "Pacto del Guardián", xp: 15, factions: { shadows: 5 } },
    next: "a2_eldoriaCity"
  },

  // ---------------- DUNGEONS CLÁSICOS (llaves) ----------------

  a2_darkForestEntrance: {
    sceneType: "forest",
    canTriggerRandomEvent: true,
    isTravel: true,
    text:
      "Bosque Sombrío: casi sin luz. Un santuario escondido te espera si avanzas lo suficiente.",
    choices: [
      { text: "Avanzar", next: "a2_moonKeyTrial" },
      { text: "Recolectar materiales", next: "a2_gatherForest" },
      { text: "Volver", next: "a2_eldoriaCity" },
      { text: "Mapa", next: "worldMap" }
    ]
  },

  a2_gatherForest: {
    sceneType: "forest",
    text: "Recolectas entre raíces y piedras.",
    effects: { items: { "Hierbas": 2, "Cuero": 1 }, xp: 10 },
    next: "a2_darkForestEntrance"
  },

  a2_moonKeyTrial: {
    sceneType: "forest",
    text:
      "Una figura espectral envuelta en luz plateada te bloquea.",
    combat: {
      enemyName: "Guardián lunar",
      enemyHealth: 38,
      enemyAttack: 18,
      enemyDefense: 3,
      successText: "La figura se disuelve. Obtienes la <strong>Llave de la Luna</strong>.",
      successEffects: { xp: 60, item: "Llave de la Luna", reputation: 10, threat: -2 },
      failText: "El frío te atraviesa. Sobrevives, pero retrocedes.",
      failEffects: { health: -35, threat: 3 },
      questName: "Llave de la Luna"
    },
    next: "a2_darkForestEntrance"
  },

  a2_cryptEntrance: {
    sceneType: "crypt",
    canTriggerRandomEvent: true,
    isTravel: true,
    text:
      "Criptas de los Reyes: un silencio que muerde. Una llave yace más adentro.",
    combat: {
      enemyName: "Guardián óseo",
      enemyHealth: 34,
      enemyAttack: 17,
      enemyDefense: 2,
      successText: "El guardián cae. Sigues a la cámara real.",
      successEffects: { xp: 35 },
      failText: "Te golpea con fuerza y retrocedes.",
      failEffects: { health: -30, threat: 2 },
      questName: "Guardianes de las criptas"
    },
    next: "a2_cryptBossRoom"
  },

  a2_cryptBossRoom: {
    sceneType: "crypt",
    text:
      "Un rey antiguo se alza. Su armadura está corroída, pero su voluntad no.",
    combat: {
      enemyName: "Rey Caído",
      enemyHealth: 45,
      enemyAttack: 22,
      enemyDefense: 4,
      successText: "Con un golpe final, obtienes la <strong>Llave de Sangre</strong>.",
      successEffects: { xp: 80, item: "Llave de Sangre", reputation: 10 },
      failText: "Te arroja fuera. Sigues vivo, pero humillado.",
      failEffects: { health: -40, threat: 5, reputation: -5 },
      questName: "Llave de Sangre"
    },
    next: "a2_eldoriaCity"
  },

  // -- Torre de Bruma (secreta, desbloqueada por knowledge) --
  a2_mistTowerEntrance: {
    sceneType: "road",
    isTravel: true,
    text:
      "La niebla se espesa. Una torre aparece donde no debería. La puerta tiene un símbolo arcano.",
    choices: [
      {
        text: "Entrar a la Torre de Bruma",
        next: "a2_mistTowerFloor1"
      },
      { text: "Volver", next: "worldMap" }
    ]
  },

  a2_mistTowerFloor1: {
    sceneType: "crypt",
    text:
      "Dentro, el tiempo se siente raro. Un guardián etéreo protege un pedestal brillante.",
    combat: {
      enemyName: "Custodio de Bruma",
      enemyHealth: 42,
      enemyAttack: 20,
      enemyDefense: 3,
      successText: "El custodio cae. En el pedestal hay polvo arcano y un mapa hacia un obelisco olvidado.",
      successEffects: { xp: 60, items: { "Polvo Arcano": 2 }, knowledgeAdd: "Obelisco del Sol", reputation: 5 },
      failText: "Te empuja hacia atrás. La torre se ríe en silencio.",
      failEffects: { health: -35, threat: 4 }
    },
    next: "a2_mistTowerExit"
  },

  a2_mistTowerExit: {
    sceneType: "road",
    text:
      "Sales de la torre. Al mirar atrás, solo queda niebla.",
    next: "worldMap"
  },

  // -- Llave del Sol (ahora también se puede llegar por Obelisco del Sol / knowledge) --
  a2_sunObeliskIntro: {
    sceneType: "plains",
    isTravel: true,
    text:
      "Encuentras el Obelisco del Sol. Una figura luminosa te pone a prueba.",
    combat: {
      enemyName: "Avatar Solar",
      enemyHealth: 35,
      enemyAttack: 18,
      enemyDefense: 3,
      successText: "El avatar se disipa. Obtienes la <strong>Llave del Sol</strong>.",
      successEffects: { xp: 60, item: "Llave del Sol", reputation: 10, threat: -2 },
      failText: "El brillo te ciega. Retrocedes con quemaduras.",
      failEffects: { health: -35, threat: 3 },
      questName: "Llave del Sol"
    },
    next: "a2_plainsGate"
  },

  // ---------------- ACTO III ----------------

  a3_mountainBase: {
    sceneType: "mountain",
    canTriggerRandomEvent: true,
    randomEventTag: "mountain",
    isTravel: true,
    text:
      "La base de la Cima Sombría. El viento parece hablar. Para abrir el sendero real, necesitas las Tres Llaves.",
    choices: [
      { text: "Intentar ascender sin llaves", next: "a3_badAscend" },
      { text: "Abrir el sendero (requiere 3 llaves)", next: "a3_ritualGate", requiresKeysAll: true },
      { text: "Escuchar el pacto (requiere conocimiento: Pacto del Guardián)", next: "a3_shadowCaller", requiresKnowledge: "Pacto del Guardián" },
      { text: "Mapa", next: "worldMap" }
    ]
  },

  a3_badAscend: {
    sceneType: "mountain",
    text:
      "La montaña te rechaza. Sufres el retroceso del frío y la piedra.",
    effects: { health: -20, threat: 2 },
    next: "a3_mountainBase"
  },

  a3_ritualGate: {
    sceneType: "mountain",
    text:
      "Colocas las llaves. Se abre un sendero interno, como si la montaña respirara.",
    effects: { xp: 40, threat: -3 },
    next: "a3_summitGuardian"
  },

  a3_summitGuardian: {
    sceneType: "mountain",
    text:
      "<span class='npc-dialogue'>\"El destino pesa. ¿Estás listo para cargarlo?\"</span>",
    combat: {
      enemyName: "Guardián de la Cima",
      enemyHealth: 85,
      enemyAttack: 26,
      enemyDefense: 5,
      successText: "El guardián se disipa. Llegas al círculo ritual.",
      successEffects: { xp: 140, reputation: 20, threat: -5 },
      failText: "Te arroja montaña abajo. Vives, pero no pasas.",
      failEffects: { health: -60, threat: 6 }
    },
    next: "a3_finalChoice"
  },

  a3_finalChoice: {
    sceneType: "mountain",
    text:
      "El círculo ritual arde con posibilidades. Tu decisión cierra una historia… o abre otra.",
    choices: [
      { text: "Bendecir Eldoria (final héroe)", next: "winGame", effects: { reputation: 30, factions: { eldoria: 20, church: 10 }, threat: -10, xp: 80 } },
      { text: "Tomar el poder (final mercenario)", next: "winGame", effects: { reputation: -20, factions: { shadows: 20 }, threat: 10, xp: 80 } },
      { text: "Sellar la Cima y marcharte", next: "winGame", effects: { reputation: 10, threat: -5, xp: 60 } }
    ]
  },

  // Rama alternativa: Guardián de la Cima
  a3_shadowCaller: {
    sceneType: "mountain",
    text:
      "<span class='npc-dialogue'>\"No tenés que salvarlos. Podés quedarte. Podés decidir quién merece subir.\"</span>",
    choices: [
      { text: "Aceptar: Convertirte en Guardián", next: "guardianEnding", effects: { reputation: -30, factions: { shadows: 30 }, threat: 15, xp: 80 } },
      { text: "Rechazar y volver", next: "a3_mountainBase", effects: { reputation: 10, factions: { church: 10 }, threat: -2 } }
    ]
  },

  // Fortín Rojo: contenido extra
  a2_fortinRojo: {
    sceneType: "road",
    isTravel: true,
    text:
      "<strong>Fortín Rojo</strong>: el borde militar. Aquí entrenan reclutas y vigilan infiltraciones.",
    choices: [
      {
        text: "Entrenar (gana XP, sube stats ligeramente)",
        next: "a2_fortinRojo",
        effects: { xp: 25, strength: 1, agility: 1, factions: { eldoria: 10 }, threat: -1 },
        log: "Entrenaste en el Fortín."
      },
      {
        text: "Patrullar frontera (combate)",
        next: "a2_fortinPatrol"
      },
      { text: "Volver al mapa", next: "worldMap" }
    ]
  },

  a2_fortinPatrol: {
    sceneType: "road",
    text: "Una patrulla detecta una célula hostil cerca de un puente.",
    combat: {
      enemyName: "Infiltrado",
      enemyHealth: 36,
      enemyAttack: 18,
      enemyDefense: 2,
      successText: "La patrulla asegura el puente. Encuentras materiales y oro.",
      successEffects: { xp: 45, gold: 20, items: { "Mineral": 1 }, factions: { eldoria: 15 }, threat: -4 },
      failText: "Te hieren y el infiltrado escapa.",
      failEffects: { health: -35, threat: 6 }
    },
    next: "a2_fortinRojo"
  },

  // ---------------- EVENTOS ALEATORIOS ----------------

  re_mysteriousTraveler: {
    sceneType: "road",
    text:
      "Un viajero encapuchado aparece.<br><span class='npc-dialogue'>\"Lo que elegís, te elige.\"</span>",
    choices: [
      {
        text: "Escuchar (Carisma)",
        next: "__BACK_AFTER_EVENT__",
        skillCheck: {
          stat: "charisma",
          baseChance: 40,
          successText: "Te deja un consejo críptico: “Si la niebla llama, no es casualidad”.",
          successEffects: { xp: 15, reputation: 5, threat: -1 },
          failText: "Te aburre y lo dejas hablando solo.",
          failEffects: { reputation: -2 }
        }
      },
      { text: "Ignorarlo", next: "__BACK_AFTER_EVENT__", effects: { reputation: -1 } }
    ]
  },

  re_lonePilgrim: {
    sceneType: "road",
    text:
      "Un peregrino te saluda.<br><span class='npc-dialogue'>\"A veces una buena acción baja tormentas.\"</span>",
    choices: [
      { text: "Compartir raciones", next: "__BACK_AFTER_EVENT__", requires: { item: "Raciones" }, effects: { removeItem: "Raciones", reputation: 6, threat: -2, xp: 10 } },
      { text: "Pasar de largo", next: "__BACK_AFTER_EVENT__", effects: { reputation: -1, threat: 1 } }
    ]
  },

  re_lostCaravan: {
    sceneType: "plains",
    text:
      "Una caravana está rota. Piden ayuda.",
    choices: [
      { text: "Ayudar", next: "__BACK_AFTER_EVENT__", effects: { xp: 15, reputation: 5, factions: { merchants: 10 }, threat: -2 } },
      { text: "Robar (Sombras)", next: "__BACK_AFTER_EVENT__", effects: { gold: 20, reputation: -10, factions: { shadows: 10 }, threat: 6 } }
    ]
  },

  re_cityPickpocket: {
    sceneType: "city",
    text:
      "Sientes un tirón: un carterista intenta robarte.",
    choices: [
      {
        text: "Atajarlo (Agilidad)",
        next: "__BACK_AFTER_EVENT__",
        skillCheck: {
          stat: "agility",
          baseChance: 25,
          successText: "Lo atrapás. Te ofrece información por perdón.",
          successEffects: { xp: 15, reputation: 3, knowledgeAdd: "Pasadizos de Eldoria" },
          failText: "Se te escapa entre la multitud.",
          failEffects: { gold: -5, threat: 1 }
        }
      },
      { text: "Dejarlo ir", next: "__BACK_AFTER_EVENT__", effects: { reputation: -1 } }
    ]
  },

  re_cityInformer: {
    sceneType: "city",
    text:
      "Un informante te susurra: <span class='npc-dialogue'>\"Las Sombras están reclutando fuerte. O las cortás, o te sumás.\"</span>",
    choices: [
      { text: "Pagar 10 oro por datos", next: "__BACK_AFTER_EVENT__", requires: { gold: 10 }, effects: { gold: -10, xp: 15, reputation: 2, threat: -1 } },
      { text: "Amenazarlo", next: "__BACK_AFTER_EVENT__", effects: { reputation: -3, threat: 2, factions: { shadows: 5 } } }
    ]
  },

  re_shadowsAmbush: {
    sceneType: "road",
    text:
      "Emboscada: figuras con capucha te rodean.",
    combat: {
      enemyName: "Asesino de Sombras",
      enemyHealth: 36,
      enemyAttack: 19,
      enemyDefense: 2,
      successText: "Sobrevives. Recuperas algo de polvo arcano.",
      successEffects: { xp: 35, items: { "Polvo Arcano": 1 }, threat: -2 },
      failText: "Te dejan herido y se van.",
      failEffects: { health: -35, threat: 4 }
    },
    next: "__BACK_AFTER_EVENT__"
  },

  re_corruptTaxmen: {
    sceneType: "road",
    text:
      "Recaudadores corruptos exigen un pago 'por seguridad'.",
    choices: [
      { text: "Pagar 10 oro", next: "__BACK_AFTER_EVENT__", requires: { gold: 10 }, effects: { gold: -10, threat: -1 } },
      { text: "Negarte (combate)", next: "re_corruptTaxmenFight" }
    ]
  },

  re_corruptTaxmenFight: {
    sceneType: "road",
    text: "Te rodean con garrotes.",
    combat: {
      enemyName: "Recaudador corrupto",
      enemyHealth: 34,
      enemyAttack: 17,
      enemyDefense: 1,
      successText: "Huyen. Encuentras monedas y un sello falso.",
      successEffects: { gold: 15, xp: 20, threat: -2, reputation: 2 },
      failText: "Te golpean y se van riéndose.",
      failEffects: { health: -30, threat: 3, reputation: -2 }
    },
    next: "__BACK_AFTER_EVENT__"
  },

  re_shadowWhisperPre: {
    sceneType: "mountain",
    text:
      "Las nubes forman una silueta sobre la Cima. Un susurro promete poder.",
    choices: [
      { text: "Ignorar", next: "__BACK_AFTER_EVENT__", effects: {} },
      { text: "Responder mentalmente (Sombras +)", next: "__BACK_AFTER_EVENT__", effects: { factions: { shadows: 10 }, threat: 3, reputation: -2 } }
    ]
  },

  // ---------------- FINALES ----------------

  winGame: {
    sceneType: "mountain",
    text:
      "La energía de la Cima se calma. Tu decisión queda grabada en la historia.",
    end: true,
    win: true
  },

  guardianEnding: {
    sceneType: "mountain",
    text: "",
    end: true,
    win: true
  },

  gameOver: {
    sceneType: "default",
    text:
      "Tu cuerpo no resiste el viaje. La Cima seguirá esperando.",
    end: true,
    win: false
  }
};

// =====================================================
// 12. Hooks especiales para eventos de retorno
// =====================================================

// Si un evento aleatorio tiene next "__BACK_AFTER_EVENT__", al salir vuelve al returnScene.
// Para combates random (re_shadowsAmbush), su "next" también usa "__BACK_AFTER_EVENT__".
const _originalChangeScene = changeScene;
changeScene = function (newScene, pushHistory = true) {
  if (newScene === "__BACK_AFTER_EVENT__") {
    const target = eventReturnScene || "start";
    eventReturnScene = null;
    _originalChangeScene(target, pushHistory);
    return;
  }
  _originalChangeScene(newScene, pushHistory);
};

// =====================================================
// 13. Inicialización
// =====================================================

function initializeGame() {
  initializePlayer();
  initializeWorld();

  currentScene = "start";
  combatActive = false;
  currentEnemy = null;
  sceneHistory = [];
  questLog = {};
  eventReturnScene = null;
  randomEventCooldown = 0;

  storyLog = [];
  pushStoryLog("Comienza tu aventura.");

  restartButton.style.display = "none";
  backButton.style.display = "none";
  itemActionContainer.innerHTML = "";
  clearCombatLog();

  // Kit inicial leve
  addItem("Raciones", 1);

  updatePlayerStats();
  renderScene();
}

restartButton.addEventListener("click", initializeGame);
backButton.addEventListener("click", goBack);
useItemButton.addEventListener("click", openItemUseMenu);
craftButton.addEventListener("click", openCraftMenu);

initializeGame();
