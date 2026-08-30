/**
 * Project SAFE - Game Constants
 * Central configuration for all game parameters.
 */

// ─── Scenario Timing ──────────────────────────────────────
export const GAME_DURATION = 60; // seconds
export const ALARM_DELAY = 3000; // ms after game start
export const FIRE_START_DELAY = 5000; // ms after alarm
export const POWER_OUT_DELAY = 30000; // ms into game

// ─── Health Constants ─────────────────────────────────────
export const SMOKE_DAMAGE_RATE = 0.5; // per second standing
export const SMOKE_DAMAGE_CRAWL = 0.15; // per second crawling
export const FIRE_DAMAGE_RATE = 2.0; // per second near fire
export const OXYGEN_DRAIN_RATE = 0.3; // per second

// ─── Fire Properties ──────────────────────────────────────
export const FIRE_SPREAD_RATE = 0.8; // intensity per second
export const SMOKE_SPREAD_RATE = 1.2; // level per second

// ─── Scoring ──────────────────────────────────────────────
export const CORRECT_DECISION_SCORE = 100;
export const WRONG_DECISION_SCORE = -50;
export const SPEED_BONUS_MULTIPLIER = 5; // per remaining second
export const PERFECT_RUN_BONUS = 500;

// ─── Player Movement ──────────────────────────────────────
export const WALK_SPEED = 3.0;
export const RUN_SPEED = 6.0;
export const CROUCH_SPEED = 1.5;
export const JUMP_FORCE = 5.0;
export const MOUSE_SENSITIVITY = 0.002;
export const PLAYER_HEIGHT = 1.7;
export const CROUCH_HEIGHT = 0.9;

// ─── Apartment Dimensions ─────────────────────────────────
export const APARTMENT = {
  width: 12,
  depth: 10,
  height: 3.0,
  wallThickness: 0.2,
  doorWidth: 1.0,
  doorHeight: 2.2,
  windowWidth: 1.5,
  windowHeight: 1.2,
};

// ─── Room Positions (center) ──────────────────────────────
export const ROOMS = {
  bedroom: { x: -3.5, z: -2.5, width: 4, depth: 4, label: 'Bedroom' },
  hallway: { x: 0, z: 0, width: 2.5, depth: 8, label: 'Hallway' },
  kitchen: { x: 3.5, z: -2.5, width: 4, depth: 4, label: 'Kitchen' },
  bathroom: { x: 3.5, z: 2.5, width: 4, depth: 4, label: 'Bathroom' },
  livingRoom: { x: -3.5, z: 2.5, width: 4, depth: 4, label: 'Living Room' },
  balcony: { x: -3.5, z: 5, width: 4, depth: 2, label: 'Balcony' },
};

// ─── Interactive Objects ──────────────────────────────────
export const INTERACTABLES = {
  frontDoor: {
    position: [0, 0, -4],
    label: 'Front Door',
    interaction: 'check-door',
    range: 2.0,
  },
  extinguisher: {
    position: [4.5, 1.0, 0],
    label: 'Fire Extinguisher',
    interaction: 'grab-extinguisher',
    range: 1.5,
  },
  smokeDetector: {
    position: [0, 2.8, 0],
    label: 'Smoke Detector',
    interaction: 'notice-alarm',
    range: 3.0,
  },
  elevator: {
    position: [0, 0, 5],
    label: 'Elevator',
    interaction: 'use-elevator',
    range: 2.0,
  },
  stairs: {
    position: [2, 0, 5],
    label: 'Stairwell',
    interaction: 'use-stairs',
    range: 2.0,
  },
  kitchenFire: {
    position: [3.5, 0.5, -2.5],
    label: 'Kitchen Fire',
    interaction: 'extinguish-fire',
    range: 2.5,
    requiresExtinguisher: true,
  },
  peephole: {
    position: [0, 1.5, -4.1],
    label: 'Peephole',
    interaction: 'look-peephole',
    range: 1.0,
  },
  valuables: {
    position: [-3, 1.0, -2],
    label: 'Valuables',
    interaction: 'grab-valuables',
    range: 1.5,
  },
};

// ─── Decisions ────────────────────────────────────────────
export const DECISIONS = [
  {
    id: 'door-check',
    trigger: 'check-door',
    prompt: 'The hallway is filled with smoke. What do you do?',
    options: [
      {
        id: 'touch-door',
        label: 'Touch the door handle',
        correct: true,
        points: 100,
        explanation: 'Checking if the door is hot is the correct first step. A hot door means fire is on the other side — do NOT open it.',
        safetyTip: 'Always feel the door with the back of your hand before opening. If it\'s hot, the fire is right behind it.',
        nextDecision: 'door-open',
      },
      {
        id: 'open-door-rush',
        label: 'Open the door and rush out',
        correct: false,
        points: -50,
        explanation: 'Opening a door into a fire can cause flashover — superheated gases ignite instantly, engulfing the room in flames.',
        safetyTip: 'NEVER open a closed door during a fire without checking it first. Flashover occurs at 600°C and can be lethal instantly.',
        healthDamage: 40,
        triggersGameOver: true,
        gameOverReason: 'Flashover! You opened the door into superheated gases.',
      },
      {
        id: 'shout-help',
        label: 'Shout for help from the window',
        correct: false,
        points: -50,
        explanation: 'While calling for help is instinctive, wasting time at the window delays evacuation. The fire is growing every second.',
        safetyTip: 'Signal for help only if you cannot evacuate. Your primary goal should always be to get out safely.',
        timePenalty: 10,
        nextDecision: 'door-open',
      },
    ],
  },
  {
    id: 'door-open',
    trigger: 'door-handle-hot',
    prompt: 'The door is extremely hot! The fire is behind it!',
    options: [
      {
        id: 'use-peephole',
        label: 'Look through the peephole',
        correct: true,
        points: 100,
        explanation: 'The peephole lets you assess hallway conditions safely. You can see the fire is concentrated near the kitchen.',
        safetyTip: 'Always assess conditions before moving. Information saves lives in emergencies.',
        nextDecision: 'crawl-or-stand',
      },
      {
        id: 'open-hot-door',
        label: 'Open the door anyway',
        correct: false,
        points: -50,
        explanation: 'Opening a hot door pulls oxygen toward the fire, creating a backdraft that can be fatal.',
        safetyTip: 'If the door is hot, NEVER open it. Seal the gap with towels or clothing and find another way out.',
        healthDamage: 50,
        triggersGameOver: true,
        gameOverReason: 'Backdraft! Opening the hot door caused an explosive ignition.',
      },
    ],
  },
  {
    id: 'crawl-or-stand',
    trigger: 'assess-hallway',
    prompt: 'The hallway has thick smoke rising to the ceiling.',
    options: [
      {
        id: 'crawl-low',
        label: 'Stay low and crawl',
        correct: true,
        points: 100,
        explanation: 'Crawling keeps you below the smoke layer. Cleaner air is found near the floor. This also reduces smoke inhalation by 70%.',
        safetyTip: 'In a fire, always stay low. Smoke and toxic gases rise — the safest air is within 12 inches of the floor.',
        nextDecision: 'valuables',
      },
      {
        id: 'walk-through',
        label: 'Walk quickly through the smoke',
        correct: false,
        points: -50,
        explanation: 'Walking upright exposes you to thick smoke and toxic gases. Carbon monoxide and hydrogen cyanide are lethal at high concentrations.',
        safetyTip: 'Smoke inhalation kills more people than flames. Always crawl below the smoke layer.',
        healthDamage: 25,
        smokeDamage: 20,
        nextDecision: 'valuables',
      },
    ],
  },
  {
    id: 'valuables',
    trigger: 'reach-hallway',
    prompt: 'You\'re crawling through the hallway. You see your bag near the door.',
    options: [
      {
        id: 'leave-valuables',
        label: 'Keep moving toward the exit',
        correct: true,
        points: 100,
        explanation: 'Material possessions are never worth your life. Every second spent gathering items is a second the fire grows.',
        safetyTip: 'Never stop to collect belongings during a fire. Get out first, then call for help.',
        nextDecision: 'extinguisher-decision',
      },
      {
        id: 'grab-bag',
        label: 'Grab your bag and valuables',
        correct: false,
        points: -50,
        explanation: 'Stopping to collect valuables costs precious seconds. The fire is spreading and smoke is thickening every moment.',
        safetyTip: 'Fire doubles in size every 30 seconds. What seems like a small delay can be the difference between life and death.',
        timePenalty: 8,
        healthDamage: 10,
        smokeDamage: 15,
        nextDecision: 'extinguisher-decision',
      },
    ],
  },
  {
    id: 'extinguisher-decision',
    trigger: 'reach-extinguisher',
    prompt: 'You see a fire extinguisher on the wall. The kitchen fire is small but growing.',
    options: [
      {
        id: 'use-extinguisher',
        label: 'Use the extinguisher on the small fire',
        correct: true,
        points: 100,
        explanation: 'A small fire can be controlled with an extinguisher. PASS technique: Pull pin, Aim low, Squeeze handle, Sweep side to side.',
        safetyTip: 'Only fight a fire if: (1) it\'s small and contained, (2) you have an escape route, (3) you have the right extinguisher.',
        requiresExtinguisher: true,
        nextDecision: 'exit-decision',
        clearsFire: true,
      },
      {
        id: 'skip-extinguisher',
        label: 'Skip it and keep moving to the exit',
        correct: true,
        points: 100,
        explanation: 'If the fire is too large or you\'re unsure, evacuating is always the priority. Never fight a fire that blocks your escape.',
        safetyTip: 'Your primary goal is always to evacuate. Fight the fire only if it\'s small, you have an extinguisher, and your exit is clear.',
        nextDecision: 'exit-decision',
      },
      {
        id: 'large-fire-attempt',
        label: 'Try to extinguisher the large fire',
        correct: false,
        points: -50,
        explanation: 'A standard extinguisher lasts only 10-20 seconds and is useless against large fires. You\'ve wasted time and the extinguisher.',
        safetyTip: 'A household extinguisher handles small fires only (wastebasket-sized). If flames reach the ceiling, evacuate immediately.',
        timePenalty: 10,
        nextDecision: 'exit-decision',
      },
    ],
  },
  {
    id: 'exit-decision',
    trigger: 'reach-exit-area',
    prompt: 'You\'re at the exit area. How do you evacuate?',
    options: [
      {
        id: 'take-stairs',
        label: 'Use the stairwell',
        correct: true,
        points: 100,
        explanation: 'Stairwells are fire-rated and designed for emergency evacuation. They remain clear and ventilated during fires.',
        safetyTip: 'Always use stairs during a fire. Elevators can trap you, fill with smoke, or the power can fail mid-ride.',
        triggersVictory: true,
      },
      {
        id: 'take-elevator',
        label: 'Take the elevator — it\'s faster',
        correct: false,
        points: -50,
        explanation: 'Elevators are death traps during fires. Power failures can strand you between floors, and elevator shafts act as chimneys for smoke and flames.',
        safetyTip: 'NEVER use elevators during a fire. Buildings are designed so stairwells are the safest evacuation route. Look for illuminated exit signs.',
        healthDamage: 30,
        triggersGameOver: true,
        gameOverReason: 'The elevator lost power between floors. Smoke filled the shaft.',
      },
      {
        id: 'jump-balcony',
        label: 'Go to the balcony and signal for help',
        correct: false,
        points: -50,
        explanation: 'The balcony can be a last resort if the fire blocks all exits, but it should not be your first choice. Smoke is filling the apartment.',
        safetyTip: 'The balcony is a safe waiting point ONLY if you can\'t reach the stairs. Close the balcony door behind you and signal rescuers.',
        nextDecision: 'exit-decision',
        timePenalty: 5,
      },
    ],
  },
];

// ═══════════════════════════════════════════════════════════
// EARTHQUAKE SCENARIO DECISIONS
// ═══════════════════════════════════════════════════════════
export const EARTHQUAKE_DECISIONS = [
  {
    id: 'eq-quake-start',
    prompt: 'The ground is shaking violently! The earthquake has hit!',
    options: [
      {
        id: 'eq-drop-cover',
        label: 'Drop, Cover, and Hold On under a sturdy table',
        correct: true,
        points: 100,
        explanation: 'Drop to the ground, take cover under sturdy furniture, and hold on until shaking stops. This is the recommended earthquake safety action.',
        safetyTip: 'The Drop, Cover, Hold On technique protects you from falling debris — the #1 cause of earthquake injuries.',
        nextDecision: 'eq-after-shaking',
      },
      {
        id: 'eq-run-outside',
        label: 'Run outside immediately',
        correct: false,
        points: -50,
        explanation: 'Running during shaking is dangerous. Falling glass, bricks, and debris can hit you. You are safer under sturdy cover.',
        safetyTip: 'Stay indoors during shaking. Most injuries occur when people try to move during the earthquake.',
        healthDamage: 30,
        triggersGameOver: true,
        gameOverReason: 'Falling debris struck you while running. You were crushed by a collapsed ceiling beam.',
      },
      {
        id: 'eq-stand-in-doorway',
        label: 'Stand in the doorway',
        correct: false,
        points: -50,
        explanation: 'The doorway myth is outdated. Modern doorways are no stronger than other parts of a building. Get under sturdy furniture instead.',
        safetyTip: 'Drop, Cover, and Hold On under sturdy furniture. Doorways are not safer than any other part of a modern building.',
        healthDamage: 15,
        nextDecision: 'eq-after-shaking',
      },
    ],
  },
  {
    id: 'eq-after-shaking',
    prompt: 'The shaking has stopped. You smell gas. What do you do?',
    options: [
      {
        id: 'eq-turn-off-gas',
        label: 'Turn off the gas valve and open windows',
        correct: true,
        points: 100,
        explanation: 'Earthquakes can rupture gas lines. Turn off the main gas valve and ventilate the area to prevent explosion.',
        safetyTip: 'Always know where your gas shutoff valve is. After an earthquake, check for gas leaks before using any flames or electrical switches.',
        nextDecision: 'eq-evacuate',
      },
      {
        id: 'eq-use-lighter',
        label: 'Use a lighter to see better in the dark',
        correct: false,
        points: -50,
        explanation: 'Using an open flame near a gas leak causes an explosion. Never use any ignition source if you smell gas.',
        safetyTip: 'NEVER use matches, lighters, or electrical switches if you smell gas. One spark can trigger a catastrophic explosion.',
        healthDamage: 50,
        triggersGameOver: true,
        gameOverReason: 'The lighter ignited the gas. The explosion collapsed the building.',
      },
      {
        id: 'eq-ignore-gas',
        label: 'Ignore it and head for the exit',
        correct: false,
        points: -50,
        explanation: 'Ignoring a gas leak is extremely dangerous. Accumulated gas can explode with devastating force.',
        safetyTip: 'Always address gas leaks immediately. A small amount of gas can cause a massive explosion if ignited.',
        healthDamage: 20,
        nextDecision: 'eq-evacuate',
      },
    ],
  },
  {
    id: 'eq-evacuate',
    prompt: 'The staircase looks damaged. How do you evacuate?',
    options: [
      {
        id: 'eq-use-stairs-carefully',
        label: 'Use the stairs carefully, avoiding damaged sections',
        correct: true,
        points: 100,
        explanation: 'Even damaged stairwells are usually safer than elevators. Move carefully, watch for cracks, and test each step.',
        safetyTip: 'After an earthquake, use stairs only if they appear structurally sound. Never use elevators — they may be off their tracks.',
        triggersVictory: true,
      },
      {
        id: 'eq-use-elevator',
        label: 'Take the elevator — it looks fine',
        correct: false,
        points: -50,
        explanation: 'Elevator shafts and tracks can be misaligned during an earthquake. You could become trapped between floors.',
        safetyTip: 'NEVER use elevators after an earthquake. They can be misaligned, lose power, or the shaft can be compromised.',
        healthDamage: 40,
        triggersGameOver: true,
        gameOverReason: 'The elevator was knocked off its tracks during the earthquake. You are trapped between floors as fire breaks out.',
      },
      {
        id: 'eq-wait-rescue',
        label: 'Stay where you are and wait for rescue',
        correct: false,
        points: -50,
        explanation: 'If you can safely evacuate, you should. Waiting for rescue delays the process and exposes you to aftershocks.',
        safetyTip: 'Evacuate immediately if the path is safe. If trapped, use your phone to call for help and conserve energy.',
        timePenalty: 15,
        triggersGameOver: true,
        gameOverReason: 'A aftershock caused further collapse. You were buried under rubble before rescuers arrived.',
      },
    ],
  },
];

// ═══════════════════════════════════════════════════════════
// FLOOD SCENARIO DECISIONS
// ═══════════════════════════════════════════════════════════
export const FLOOD_DECISIONS = [
  {
    id: 'fl-flood-start',
    prompt: 'Water is rising from under the front door! The building is flooding!',
    options: [
      {
        id: 'fl-high-ground',
        label: 'Move to the highest floor immediately',
        correct: true,
        points: 100,
        explanation: 'Moving to higher ground is the #1 flood safety rule. Water rises fast — every second counts.',
        safetyTip: 'In a flood, always move upward. Never go to the basement. Most flood deaths occur in vehicles or on ground floors.',
        nextDecision: 'fl-electrical',
      },
      {
        id: 'fl-try-door',
        label: 'Try to block the water at the door',
        correct: false,
        points: -50,
        explanation: 'You cannot stop flood water with towels or furniture. Water pressure is immense and it will find every gap.',
        safetyTip: 'Never try to hold back rising water. Move to higher ground immediately — water rises much faster than you think.',
        healthDamage: 20,
        smokeDamage: 15,
        nextDecision: 'fl-electrical',
      },
      {
        id: 'fl-grab-things',
        label: 'Grab important documents first',
        correct: false,
        points: -50,
        explanation: 'Every second you spend gathering belongings is a second the water rises. Your life is worth more than any document.',
        safetyTip: 'Keep emergency documents in a waterproof container on an upper floor. In a flood, prioritize your life over possessions.',
        timePenalty: 10,
        healthDamage: 10,
        nextDecision: 'fl-electrical',
      },
    ],
  },
  {
    id: 'fl-electrical',
    prompt: 'You see sparking electrical outlets near the water. The power is still on!',
    options: [
      {
        id: 'fl-avoid-electrical',
        label: 'Stay away from all electrical sources and wade through water carefully',
        correct: true,
        points: 100,
        explanation: 'Water conducts electricity. Never touch electrical outlets, switches, or appliances in standing water.',
        safetyTip: 'Turn off the main power if safe to do so. Never walk through water that has electrical outlets submerged.',
        nextDecision: 'fl-exit',
      },
      {
        id: 'fl-touch-outlet',
        label: 'Try to unplug the appliances',
        correct: false,
        points: -50,
        explanation: 'Touching electrical outlets in water causes electrocution. The water is conductive — you would be shocked.',
        safetyTip: 'NEVER touch electrical devices in standing water. Turn off power at the main breaker ONLY if you can do it without stepping in water.',
        healthDamage: 50,
        triggersGameOver: true,
        gameOverReason: 'Electrocution! The water was conductive and you were fatally shocked.',
      },
      {
        id: 'fl-swim-through',
        label: 'Swim through the water to reach the exit',
        correct: false,
        points: -50,
        explanation: 'Never swim in flood water. It contains debris, chemicals, sewage, and electrical hazards.',
        safetyTip: 'Never enter flood water if you can avoid it. 6 inches of moving water can knock you down. 2 feet can float a car.',
        healthDamage: 30,
        nextDecision: 'fl-exit',
      },
    ],
  },
  {
    id: 'fl-exit',
    prompt: 'You reach the exit area. The stairwell has 2 inches of water. How do you leave?',
    options: [
      {
        id: 'fl-stairs-up',
        label: 'Go UP the stairs to the roof',
        correct: true,
        points: 100,
        explanation: 'Going up is always safer in a flood. The roof provides access to rescue helicopters and keeps you above water level.',
        safetyTip: 'In urban flooding, go to the highest accessible point. Signal rescuers from the roof. Never go down into flooded basements.',
        triggersVictory: true,
      },
      {
        id: 'fl-elevator',
        label: 'Take the elevator to the ground floor',
        correct: false,
        points: -50,
        explanation: 'Elevator shafts flood first. The car can fill with water and electrocute you from submerged wiring.',
        safetyTip: 'NEVER use elevators during a flood. Water follows the shaft down and rises up, creating a death trap.',
        healthDamage: 40,
        triggersGameOver: true,
        gameOverReason: 'The elevator filled with water. Submerged electrical systems caused fatal electrocution.',
      },
      {
        id: 'fl-wade-down',
        label: 'Wade through the water on the ground floor',
        correct: false,
        points: -50,
        explanation: 'Wading through flood water is extremely dangerous. The current can knock you down, and hidden hazards lurk beneath.',
        safetyTip: 'Never wade through moving water. 6 inches of fast-moving water can knock an adult off their feet.',
        healthDamage: 25,
        triggersGameOver: true,
        gameOverReason: 'The water current knocked you down. You were swept into the basement and trapped.',
      },
    ],
  },
];

// ═══════════════════════════════════════════════════════════
// GAS LEAK SCENARIO DECISIONS
// ═══════════════════════════════════════════════════════════
export const GAS_LEAK_DECISIONS = [
  {
    id: 'gl-gas-start',
    prompt: 'You smell a strong rotten egg odor. The gas alarm is beeping!',
    options: [
      {
        id: 'gl-no-flame',
        label: 'Do NOT touch any switches. Open windows and leave.',
        correct: true,
        points: 100,
        explanation: 'The correct response to a gas leak: no flames, no sparks, no electrical switches. Open windows for ventilation and evacuate.',
        safetyTip: 'Natural gas is odorless — mercaptan is added so you can smell it. NEVER use lighters, matches, or electrical switches during a gas leak.',
        nextDecision: 'gl-evacuate',
      },
      {
        id: 'gl-light-match',
        label: 'Light a match to see where the leak is',
        correct: false,
        points: -50,
        explanation: 'Any open flame near a gas leak causes an explosion. Even a small amount of accumulated gas can be explosive.',
        safetyTip: 'NEVER use any ignition source during a gas leak. Gas can accumulate to explosive concentrations invisibly.',
        healthDamage: 60,
        triggersGameOver: true,
        gameOverReason: 'The match ignited the gas. The explosion destroyed the entire floor.',
      },
      {
        id: 'gl-use-phone',
        label: 'Call 911 on your phone right here',
        correct: false,
        points: -50,
        explanation: 'Cell phones can create tiny sparks when receiving calls. In a gas-rich environment, even a tiny spark can trigger an explosion.',
        safetyTip: 'Evacuate FIRST, then call 911 from a safe location outside. Never use electronic devices inside a gas-filled area.',
        healthDamage: 40,
        triggersGameOver: true,
        gameOverReason: 'Your phone created a spark that ignited the gas. The explosion was catastrophic.',
      },
    ],
  },
  {
    id: 'gl-evacuate',
    prompt: 'You opened the windows. The gas smell is getting stronger. How do you evacuate?',
    options: [
      {
        id: 'gl-use-stairs',
        label: 'Use the stairs — move quickly and calmly',
        correct: true,
        points: 100,
        explanation: 'Stairs are the safest evacuation route. Gas is lighter than air and rises, so upper floors are more dangerous.',
        safetyTip: 'Move quickly but do not run — running can create static electricity. Leave the building through the nearest exit.',
        triggersVictory: true,
      },
      {
        id: 'gl-turn-off-gas',
        label: 'Try to find and shut off the gas valve first',
        correct: false,
        points: -50,
        explanation: 'In a severe gas leak, evacuation is the priority. Searching for the valve wastes critical time and exposes you to higher gas concentrations.',
        safetyTip: 'Evacuate immediately during a gas leak. Only trained professionals should shut off gas valves in emergencies.',
        timePenalty: 12,
        healthDamage: 15,
        triggersGameOver: true,
        gameOverReason: 'The gas concentration reached explosive levels. A spark from the valve caused a massive explosion.',
      },
      {
        id: 'gl-elevator',
        label: 'Take the elevator to get out faster',
        correct: false,
        points: -50,
        explanation: 'Elevator controls create electrical sparks. In a gas-filled environment, this can trigger an explosion.',
        safetyTip: 'NEVER use elevators during a gas leak. Electrical equipment can create sparks that ignite gas.',
        healthDamage: 50,
        triggersGameOver: true,
        gameOverReason: 'The elevator motor sparked and ignited the gas in the shaft. The explosion was lethal.',
      },
    ],
  },
];

// ─── Educational Content ──────────────────────────────────
export const SAFETY_TIPS = [
  'Smoke inhalation is the #1 cause of fire deaths.',
  'Most fire deaths occur at night while people are sleeping.',
  'You may have less than 2 minutes to escape a house fire.',
  'Close doors behind you when escaping — they slow fire spread.',
  'Feel doors with the back of your hand before opening.',
  'Crawl low under smoke to reach your exit.',
  'Never use elevators during a fire.',
  'Know two escape routes from every room.',
  'Have a family meeting point outside.',
  'Install smoke detectors on every level of your home.',
  'Test smoke detectors monthly and replace batteries yearly.',
  'Never re-enter a burning building.',
  'Call 911 from outside the building.',
  'If your clothes catch fire: Stop, Drop, and Roll.',
  'Fire extinguishers are for small, contained fires only.',
];

// ─── Achievements ─────────────────────────────────────────
export const ACHIEVEMENTS = [
  { id: 'first_survival', name: 'Survivor', description: 'Escape the apartment fire for the first time', icon: '🛡️' },
  { id: 'perfect_run', name: 'Perfect Run', description: 'Complete the scenario with zero wrong decisions', icon: '⭐' },
  { id: 'speed_run', name: 'Speed Runner', description: 'Escape in under 30 seconds', icon: '⚡' },
  { id: 'no_damage', name: 'Untouchable', description: 'Escape without losing any health', icon: '💎' },
  { id: 'play_10', name: 'Veteran', description: 'Complete the scenario 10 times', icon: '🎖️' },
  { id: 'collect_all', name: 'Safety Expert', description: 'Make every correct decision', icon: '🏆' },
];

// ─── Loading Tips ─────────────────────────────────────────
export const LOADING_TIPS = [
  'In a real fire, you may have less than 2 minutes to escape.',
  'Smoke rises — stay low to find breathable air.',
  'Never open a hot door during a fire.',
  'Feel the back of your hand against the door — it\'s more heat-sensitive.',
  'Fire extinguishers only work on small fires.',
  'The PASS technique: Pull, Aim, Squeeze, Sweep.',
  'Elevators can become death traps during fires.',
  'Most fire deaths are caused by smoke, not flames.',
  'Close doors behind you to slow the spread of fire.',
  'Know your building\'s emergency exit routes.',
];
