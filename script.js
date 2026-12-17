/**
 * HOTEL NOWHERE — Immersive Exploration Game Engine (script.js)
 *
 * Pure Vanilla JavaScript (ES6+) controlling:
 * 1. Scroll-driven Exterior-to-Lobby approach with 3D opening doors
 * 2. Connected corridor & 3D door transitions + subtle camera parallax
 * 3. Physical two-page Guestbook (3D page turn, drag/click/arrow navigation)
 * 4. Room 01 multi-step puzzle: Velvet Cushion -> Brass Counterweight -> Draggable Drawer -> Key
 * 5. Room 02 multi-clue living flashlight -> Mirror Silhouette shift -> 3D Zoom/Rotate/Flip Photograph
 * 6. Room 03 environmental clues -> Direct-drag Roman Clock Hands -> 03:00 Escapement -> Clock Fragment
 * 7. Persistent Inventory, 10-step Quest Journal, Clue Journal, 9 Achievements, Both Endings & localStorage
 */

'use strict';

/* ==========================================================================
   1. STORY DATA, ITEMS, QUESTS, CLUES & ACHIEVEMENTS
   ========================================================================== */

const STORAGE_KEY = 'hotel_nowhere_save_v4';

const FOREST_LINES = [
  "You don't remember how long you've been walking.",
  'The road behind you has disappeared into the fog.',
  'And then, through the trees, you see it.'
];

const HOTEL_LINES = [
  'A hotel. Standing where no hotel should be.',
  'Its windows glow warmly against the darkness.',
  'A brass sign above the entrance reads: HOTEL NOWHERE.'
];

const ENTRANCE_LINES = [
  'There is no receptionist outside. No cars. No other guests.',
  'Yet the door is unlocked.'
];

const LOBBY_INTRO_LINES = [
  'Welcome to HOTEL NOWHERE.',
  'Some guests come here to escape their past.',
  'Some come to forget.',
  'But this hotel has a peculiar way of keeping what others leave behind.',
  'Every room holds a memory. Every memory holds someone.',
  'And not everyone who checks in finds their way out.'
];

const OPENING_INSPECTIONS = {
  'forest-fog':
    'Only wet pine needles and pale mist remain behind you. The path you walked has already closed.',
  'forest-trees':
    'Dense pines crowd the narrow trail. Between the trunks, the darkness feels unnaturally still.',
  'exterior-windows':
    'Warm amber light glows behind tall Victorian windows, yet no silhouette moves past the glass.',
  'exterior-sign':
    'Weathered antique brass reads HOTEL NOWHERE. Rain has darkened the stone, but not the lettering.',
  'entrance-courtyard':
    'No tire tracks mark the gravel. No lanterns sway. Only quiet steps lead up to the doors.',
  'entrance-plaque':
    'The brass sign above the archway is faintly warm against the cold night air.',
  'entrance-door':
    'The heavy brass handle yields easily beneath your hand. The doors are unlocked.'
};

const SCENES = {
  forest: {
    label: 'The Forest',
    ambience: 'forest',
    hint: 'Read the opening lines, inspect the forest path, and follow the distant warm light between the trees.'
  },
  'hotel-exterior': {
    label: 'Hotel Exterior',
    ambience: 'exterior',
    hint: 'Inspect the glowing windows or the brass HOTEL NOWHERE sign, then approach the entrance.'
  },
  entrance: {
    label: 'The Entrance',
    ambience: 'exterior',
    hint: 'Inspect the unlocked mahogany doors and select ENTER THE HOTEL to step inside.'
  },
  lobby: {
    label: 'The Lobby',
    ambience: 'lobby',
    defaultWhisper:
      'The lobby is impossibly quiet. On the reception desk lie abandoned guest notes and an open ledger—and straight ahead, an arched passage leads into the Main Corridor.',
    hint: 'Read the abandoned notes on the reception desk, inspect the Grandfather Clock, and enter the Main Corridor ahead to walk deeper into the hotel.'
  },
  corridor: {
    label: 'Main Corridor',
    ambience: 'corridor',
    defaultWhisper:
      'A long mahogany corridor stretches into candlelight. Scroll downward to walk deeper past the alcoves and guest room doors.',
    hint: 'Scroll downward (or click Walk Deeper) to discover the Concierge Key Cabinet and the three distant room doors along the hallway.'
  },
  'room-01': {
    label: 'Room 01 — Inverted Gravity',
    ambience: 'room-01',
    defaultWhisper: 'Everything here has fallen upward. Even the air feels heavy with what refuses to drop.',
    hint: 'Inspect the Upside-Down Armchair on the ceiling first—lift its cushion to release the brass counterweight, then pull open the Ceiling Drawer.'
  },
  'room-02': {
    label: 'Room 02 — The Darkness',
    ambience: 'room-02',
    defaultWhisper: 'Move your light slowly across the dark walls. Something waits in the glass.',
    hint: 'Read the note on the side table, shine your light on the Ornate Mirror, move the light away, and return it to loosen the photograph behind the frame.'
  },
  'room-03': {
    label: 'Room 03 — Lost Time',
    ambience: 'room-03',
    defaultWhisper: 'Every clock ticks to a private rhythm, yet the glass dome waits for a single silent hour.',
    hint: 'Inspect the Master Wall Clock on the right, drag the hour hand to III and minute hand to XII (03:00), and press the center escapement.'
  },
  'final-record': {
    label: 'The Archive',
    ambience: 'final-record',
    defaultWhisper: 'Candlelight trembles across the open guestbook. The brass pen is waiting.',
    hint: 'Open the Founder’s Guestbook on the table and turn its pages to uncover the truth and make your final choice.'
  },
  ending: {
    label: 'Epilogue',
    ambience: null,
    defaultWhisper: 'Your stay at Hotel Nowhere has reached its conclusion.',
    hint: 'Review your achievements or start a new stay to experience the other ending.'
  }
};

const ITEMS = {
  key: {
    id: 'key',
    name: 'Old Brass Key',
    origin: 'Room 01 — Inverted Gravity',
    image: 'images/key.png',
    isParchmentKey: true,
    description:
      'An ornate brass key drawn from the scratched ceiling drawer. The metal stays strangely warm, as though someone pressed it into your palm moments ago.'
  },
  photograph: {
    id: 'photograph',
    name: 'Faded Photograph',
    origin: 'Room 02 — The Darkness',
    image: 'images/photograph.png',
    isParchmentKey: false,
    description:
      'A weathered photograph of Hotel Nowhere beneath night clouds. Flipping it over reveals a faded note mentioning 03:00.'
  },
  'clock-fragment': {
    id: 'clock-fragment',
    name: 'Clock Fragment',
    origin: 'Room 03 — Lost Time',
    image: 'images/clock-fragment.png',
    isParchmentKey: false,
    description:
      'A fractured antique clock face recovered beneath the glass dome. Its exposed brass gears rest peacefully frozen at 03:00.'
  }
};

const QUESTS = [
  { id: 'explore-lobby', label: 'Explore the lobby.' },
  { id: 'room01-secret', label: 'Discover the secret of Room 01.' },
  { id: 'find-key', label: 'Find the key.' },
  { id: 'room02-secret', label: 'Reveal what hides in the darkness.' },
  { id: 'find-photo', label: 'Recover the photograph.' },
  { id: 'room03-secret', label: 'Solve the mystery of Room 03.' },
  { id: 'find-clock', label: 'Find the clock fragment.' },
  { id: 'unlock-final-door', label: 'Unlock the final door.' },
  { id: 'founder-secret', label: "Discover the founder's secret." },
  { id: 'final-choice', label: 'Make the final choice.' }
];

const ACHIEVEMENTS = [
  { id: 'first-arrival', title: 'FIRST ARRIVAL', description: 'Enter the hotel.' },
  { id: 'curious-soul', title: 'CURIOUS SOUL', description: 'Inspect five objects.' },
  { id: 'weight-of-memory', title: 'THE WEIGHT OF MEMORY', description: 'Complete Room 01.' },
  { id: 'into-the-dark', title: 'INTO THE DARK', description: 'Discover the mirror.' },
  { id: 'timeless', title: 'TIMELESS', description: 'Solve the clock puzzle.' },
  { id: 'collector', title: 'COLLECTOR', description: 'Collect all three objects.' },
  { id: 'final-guest', title: 'THE FINAL GUEST', description: 'Reach the final room.' },
  { id: 'let-it-go', title: 'LET IT GO', description: 'Complete the first ending.' },
  { id: 'stay-forever', title: 'STAY FOREVER', description: 'Complete the second ending.' }
];

// Five abandoned reception notes left behind by previous guests
const RECEPTION_GUEST_NOTES = [
  {
    id: 'note-1',
    clueId: 'clue-guest-note-1',
    meta: 'Abandoned Registration Card — Unnumbered',
    title: 'Guest Note I — Way Home',
    quote: '"I thought a few nights here would help me forget. I was wrong. I cannot remember the way home."',
    signature: '— Left beside the brass bell'
  },
  {
    id: 'note-2',
    clueId: 'clue-guest-note-2',
    meta: 'Folded Room Slip — Smudged Ink',
    title: 'Guest Note II — Numbered Rooms',
    quote: '"The rooms are not numbered randomly. Each one holds something I tried to leave behind."',
    signature: '— Unsigned guest slip'
  },
  {
    id: 'note-3',
    clueId: 'clue-guest-note-3',
    meta: 'Torn Margin Scrap — Pencil',
    title: 'Guest Note III — The Clocks',
    quote: '"Do not trust the clocks. They remember things differently."',
    signature: '— Scrawled in haste'
  },
  {
    id: 'note-4',
    clueId: 'clue-guest-note-4',
    meta: 'Yellowed Ledger Tear — Fountain Ink',
    title: 'Guest Note IV — Familiar Handwriting',
    quote: '"I found my own handwriting in the guestbook. The entry was dated twenty years before I was born."',
    signature: '— Tucked beneath the counter blotter'
  },
  {
    id: 'note-5',
    clueId: 'clue-guest-note-5',
    meta: 'Hotel Nowhere Stationery — Embossed',
    title: 'Guest Note V — What You Came to Forget',
    quote: '"The concierge told me that everyone eventually finds what they came here to forget."',
    signature: '— Folded twice, never mailed'
  }
];

const CLUES_CATALOG = [
  {
    id: 'clue-guest-note-1',
    room: 'Reception Desk',
    title: 'Guest Note I — Way Home',
    text: '"I thought a few nights here would help me forget. I was wrong. I cannot remember the way home."'
  },
  {
    id: 'clue-guest-note-2',
    room: 'Reception Desk',
    title: 'Guest Note II — Numbered Rooms',
    text: '"The rooms are not numbered randomly. Each one holds something I tried to leave behind."'
  },
  {
    id: 'clue-guest-note-3',
    room: 'Reception Desk',
    title: 'Guest Note III — The Clocks',
    text: '"Do not trust the clocks. They remember things differently."'
  },
  {
    id: 'clue-guest-note-4',
    room: 'Reception Desk',
    title: 'Guest Note IV — Familiar Handwriting',
    text: '"I found my own handwriting in the guestbook. The entry was dated twenty years before I was born."'
  },
  {
    id: 'clue-guest-note-5',
    room: 'Reception Desk',
    title: 'Guest Note V — What You Came to Forget',
    text: '"The concierge told me that everyone eventually finds what they came here to forget."'
  },
  {
    id: 'clue-vanished-entrance',
    room: 'The Lobby',
    title: 'The Vanished Threshold',
    text: 'Where the entrance doors parted for you moments ago, only unbroken dark paneling stands. Hotel Nowhere never opens outward on its own.'
  },
  {
    id: 'clue-desk-card',
    room: 'The Lobby',
    title: 'Warm Registry Card',
    text: 'Beside the brass bell lies a freshly inked guest slip bearing your name. The check-out line has been deliberately left blank.'
  },
  {
    id: 'clue-lobby-guestbook',
    room: 'The Lobby',
    title: 'Entries in the Reception Book',
    text: 'Former guests left fragments in the ledger: one spoke of a counterweight hidden in Room 01, another of a mirror that drops its secret when you look away, and the porter wrote of a third-hour chime.'
  },
  {
    id: 'clue-lobby-clock',
    room: 'The Lobby',
    title: 'The Pendulum & Right Door Catch',
    text: 'Nudging the motionless pendulum inside the lobby grandfather clock sent three chimes echoing across the marble—and released the brass catch on the right arched door.'
  },
  {
    id: 'clue-service-key',
    room: 'West Corridor',
    title: 'Concierge Service Key II',
    text: 'Hanging alone on hook II inside the West Corridor key cabinet was a tarnished brass service key matching the shadowed middle door in the lobby.'
  },
  {
    id: 'clue-corridor-portrait',
    room: 'West Corridor',
    title: 'The Velvet-Draped Portrait',
    text: 'Beneath the velvet cover, the painted face has been carefully scraped away. Scratched along the gold frame: "If I keep enough moments, perhaps they will return."'
  },
  {
    id: 'clue-slipped-letter',
    room: 'The Lobby',
    title: 'Letter Slipped Across the Marble',
    text: 'After recovering a memory, a folded letter appeared on the lobby floor: "The hotel remembers each room you quiet. Bring all three fragments to the gilded seal."'
  },
  {
    id: 'clue-counterweight',
    room: 'Room 01 — Inverted Gravity',
    title: 'Counterweight Beneath the Armchair',
    text: 'Tucked under the burgundy armchair cushion was a torn note and a brass counterweight latch controlling the ceiling cabinet drawer.'
  },
  {
    id: 'clue-ceiling-drawer',
    room: 'Room 01 — Inverted Gravity',
    title: 'Scratches Inside the Drawer',
    text: 'Deep fingernail marks line the inside of the ceiling drawer where the warm brass key was hidden.'
  },
  {
    id: 'clue-wall-writing',
    room: 'Room 02 — The Darkness',
    title: 'Plaster Inscription',
    text: 'Scratched softly into the dark wall: "Some truths disappear only because we stop looking."'
  },
  {
    id: 'clue-side-table-note',
    room: 'Room 02 — The Darkness',
    title: 'Warning on the Side Table',
    text: '"Do not stare only once. Move your light away from the mirror, then bring it back—the glass only drops what it holds when you look away."'
  },
  {
    id: 'clue-photo-reverse',
    room: 'Room 02 — The Darkness',
    title: 'Handwriting Behind the Photograph',
    text: 'Flipping over the faded photograph reveals ink in your own hand: "03:00 — When the clock strikes three, the glass remembers."'
  },
  {
    id: 'clue-astrolabe',
    room: 'Room 03 — Lost Time',
    title: 'Astrolabe & Watchmaker Notes',
    text: 'Engraved into the brass meridian: "Align the long minute hand to XII, and turn the gilded hour hand to the third chime—then press the center escapement."'
  },
  {
    id: 'clue-frozen-hour',
    room: 'Room 03 — Lost Time',
    title: '03:00 — The Frozen Moment',
    text: 'Setting the Master Wall Clock to 03:00 silenced every pendulum in the study and revealed the fractured antique clock fragment beneath the glass dome.'
  },
  {
    id: 'clue-founders-truth',
    room: 'The Archive',
    title: "The Founder's Archive",
    text: 'The founder built Hotel Nowhere hoping collected memories could bring back someone they lost. Instead, the hotel began keeping both the memories and the people who came to forget.'
  }
];

const ENDINGS = {
  morning: {
    key: 'morning',
    eyebrow: 'Ending I — Surrender',
    title: 'THE EMPTY MORNING',
    image: 'images/hotel-exterior.png',
    sceneClass: 'is-ending-morning',
    sound: 'endingMorning',
    achievementId: 'let-it-go',
    lines: [
      'The hotel doors open.',
      'Morning light touches your face.',
      'You step outside.',
      'The hotel disappears behind you.',
      'You are free.',
      'But something is missing.',
      'You remember that you once loved someone deeply.',
      'You remember the feeling.',
      'But you cannot remember their face.',
      'Some memories disappear. Their meaning does not.'
    ]
  },
  stay: {
    key: 'stay',
    eyebrow: 'Ending II — Remembrance',
    title: 'THE LAST GUEST',
    image: 'images/hotel-lobby.png',
    sceneClass: 'is-ending-stay',
    sound: 'endingStay',
    achievementId: 'stay-forever',
    lines: [
      'You close the guestbook.',
      'You cannot give up the memory.',
      'The lights go out.',
      'When they return, you are standing in the lobby again.',
      'The hotel has accepted your answer.',
      'Perhaps some things are worth staying for.',
      'Not every prison is a place someone wants to leave.'
    ]
  }
};

/* ==========================================================================
   2. STATE & PERSISTENCE (localStorage)
   ========================================================================== */

function createDefaultState() {
  return {
    playerName: '',
    hasEnteredHotel: false,
    lobbyIntroSeen: false,
    scene: 'forest',
    endingKey: null,
    soundEnabled: true,
    volume: 85,

    // Exploration-based door discovery & non-linear environmental access
    discoveredDoors: {
      'room-01': false,
      'room-02': false,
      'room-03': false
    },
    hasServiceKey: false,
    room02DoorUnlocked: false,
    lobbyClockWound: false,
    room03DoorUnlocked: false,
    slippedNoteRead: false,
    corridorDepth: 0,
    readReceptionNotes: [],

    // Room 01 multi-step puzzle state
    room01CushionLifted: false,
    room01CounterweightReleased: false,
    room01DrawerOpened: false,

    // Room 02 multi-clue living flashlight & mirror state
    room02MirrorSeen: false,
    room02MirrorLookedAway: false,
    room02PhotoLoosened: false,
    room02PhotoFlipped: false,

    // Room 03 direct clock-hand state (starts misaligned at 10:25)
    room03HourHand: 10,
    room03MinuteHand: 25,
    room03Solved: false,

    finalDoorUnlockNotified: false,

    inventory: {
      key: false,
      photograph: false,
      'clock-fragment': false
    },

    completedQuests: [],
    discoveredClues: [],
    inspectedObjects: [],
    unlockedAchievements: []
  };
}

let gameState = loadGameState();

// Ephemeral runtime UI state
let isTransitioning = false;
let isRevisitingOpening = false;
let revisitReturnScene = 'lobby';
let forestLineIndex = 0;
let hotelLineIndex = 0;
let entranceLineIndex = 0;
let lobbyIntroIndex = 0;
let entranceEntering = false;
let currentBookMode = 'lobby';
let currentBookSpread = 0;
let isBookTurning = false;
let bookDragStartX = null;

// Photo close-up state
let photoZoomed = false;
let photoRotation = -2;
let photoFlipped = false;

// Drawer drag state
let drawerDragging = false;
let drawerStartY = 0;
let drawerPullPx = 0;

// Clock drag state
let activeClockDragHand = null;

// Mirror beam state
let mirrorCurrentlyLit = false;

// Sense highlight & toast queue
let isSensing = false;
let selectedClueId = null;
let pendingArtifactKey = null;
let activeDoorInspectRoom = null;
let activeDoorTriggerEl = null;
let finalDoorTriggerEl = null;
let activeReceptionNoteId = null;
let toastQueue = [];
let isToastVisible = false;
let keyboardLightX = 28;
let keyboardLightY = 50;

function loadGameState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const saved = JSON.parse(raw);
    const defaults = createDefaultState();
    const mergedScene = saved.scene === 'approach' ? 'forest' : saved.scene || defaults.scene;
    const mergedLobbyIntroSeen =
      typeof saved.lobbyIntroSeen === 'boolean' ? saved.lobbyIntroSeen : Boolean(saved.hasEnteredHotel);
    return {
      ...defaults,
      ...saved,
      scene: mergedScene,
      lobbyIntroSeen: mergedLobbyIntroSeen,
      inventory: { ...defaults.inventory, ...(saved.inventory || {}) },
      discoveredDoors: { ...defaults.discoveredDoors, ...(saved.discoveredDoors || {}) },
      readReceptionNotes: Array.isArray(saved.readReceptionNotes) ? saved.readReceptionNotes : [],
      completedQuests: Array.isArray(saved.completedQuests) ? saved.completedQuests : [],
      discoveredClues: Array.isArray(saved.discoveredClues) ? saved.discoveredClues : [],
      inspectedObjects: Array.isArray(saved.inspectedObjects) ? saved.inspectedObjects : [],
      unlockedAchievements: Array.isArray(saved.unlockedAchievements) ? saved.unlockedAchievements : []
    };
  } catch (err) {
    return createDefaultState();
  }
}

function saveGameState() {
  try {
    const payload = isRevisitingOpening ? { ...gameState, scene: revisitReturnScene || 'lobby' } : gameState;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (err) {
    // Ignore storage quota or private mode restrictions
  }
}

function getPlayerName() {
  return (gameState.playerName || '').trim() || 'Mara Vale';
}

/* ==========================================================================
   3. PHYSICAL GUESTBOOK SPREADS (Lobby History & Final Founder's Confession)
   ========================================================================== */

function getLobbyBookSpreads() {
  const name = getPlayerName();
  return [
    {
      left: {
        date: 'October 14, 1894 — Torn Fragment',
        heading: 'Down the Long Corridor',
        body:
          'Three doors wait along the main corridor beyond the lobby.\n\n' +
          'The first stood faintly ajar with dust rising from its threshold. The middle door needed a tarnished tag from the corridor key cabinet.',
        signature: '— E. Harlan'
      },
      right: {
        date: 'November 02, 1921 — Margin Note',
        heading: 'The Third Chime',
        body:
          'At the far end of the corridor waits a brass-latched door that refused to budge until someone woke the silent pendulum in the lobby.\n\n' +
          'Several pages after this have been torn cleanly from the spine.',
        signature: '— Clara V.'
      }
    },
    {
      left: {
        date: 'Night Steward — Undated',
        heading: 'Left at Reception',
        body:
          'Guests keep leaving notes and registration slips scattered across the counter before walking down the corridor.\n\n' +
          'None of them ever returned to sign the check-out column.',
        signature: '— Desk Steward'
      },
      right: {
        date: 'Tonight — Fresh Ink',
        heading: 'Current Registry',
        body:
          `Guest Name: ${name}\n` +
          'Arrival: After Midnight\n' +
          'Check-Out: Pending\n\n' +
          'A faint penciled line beneath the seal: "Bring back what waits behind all three doors."',
        signature: `— Recorded for ${name}`
      }
    }
  ];
}

function getFinalBookSpreads() {
  const name = getPlayerName();
  return [
    {
      left: {
        date: 'The First Page — Origin',
        heading: "The Founder's Confession",
        body:
          'I built this hotel because I could not accept that someone I loved was gone.\n\n' +
          'I believed memories could preserve a person. I believed that if I collected enough of them, I could bring them back.',
        signature: ''
      },
      right: {
        date: 'The Second Page — The Guests',
        heading: 'Why No One Leaves',
        body:
          'At first, people came willingly—just like the abandoned notes left behind at reception. They wanted to escape painful memories.\n\n' +
          'But the hotel began keeping more than their memories. It kept the people themselves, suspended inside the moments they could not bear.',
        signature: ''
      }
    },
    {
      left: {
        date: 'The Third Page — The Three Rooms',
        heading: 'An Architecture of Memory',
        body:
          'The three doors along the corridor were never numbered by chance.\n\n' +
          'Room 01 holds the unbearable weight of the past—where grief pulls harder than gravity. Room 02 holds the darkness of repressed truths we stop looking at. Room 03 holds lost time—the single unchangeable hour that refuses to move forward.',
        signature: ''
      },
      right: {
        date: 'The Fourth Page — The Price',
        heading: 'What the Archive Demands',
        body:
          'Every wall remembers something. Every clock holds a moment someone could not leave behind.\n\n' +
          'The brass key, the faded photograph, and the stopped clock fragment brought you to this table—yet the hotel will not release anyone without taking something in return. The last memory must belong to the person who wishes to leave.',
        signature: '— The Founder'
      }
    },
    {
      left: {
        date: `Final Entry — ${name}`,
        heading: 'Your Own Handwriting',
        body:
          `On the final parchment, written in your own steady hand, is your name: ${name}.\n\n` +
          'Like the guest who found their own handwriting decades out of place, you did not arrive by accident. You came to Hotel Nowhere hoping to lay down the memory of someone you loved too deeply to carry.',
        signature: `— ${name}`
      },
      right: {
        date: 'The Final Signature',
        heading: 'Your Sacrifice',
        body:
          'To step back into the morning, you must surrender that memory to the hotel’s archive forever.\n\n' +
          'Or close the guestbook, keep their memory intact, and remain within these walls.',
        signature: '',
        isFinalChoicePage: true
      }
    }
  ];
}

/* ==========================================================================
   4. DOM CACHING
   ========================================================================== */

const dom = {};

function cacheDom() {
  dom.viewport = document.getElementById('game-viewport');
  dom.dustLayer = document.getElementById('dust-layer');
  dom.cursorWhisper = document.getElementById('cursor-whisper');

  // Door passage
  dom.doorPassage = document.getElementById('door-passage');
  dom.passageDoorLeaf = document.getElementById('passage-door-leaf');
  dom.passagePlaque = document.getElementById('passage-plaque');
  dom.passageCaption = document.getElementById('passage-caption');

  // HUD
  dom.hudTop = document.getElementById('hud-top');
  dom.hudBottom = document.getElementById('hud-bottom');
  dom.hudPlayerName = document.getElementById('hud-player-name');
  dom.hudLocationLabel = document.getElementById('hud-location-label');
  dom.senseToggleBtn = document.getElementById('sense-toggle-btn');
  dom.questCountBadge = document.getElementById('quest-count-badge');
  dom.clueCountBadge = document.getElementById('clue-count-badge');
  dom.achievementCountBadge = document.getElementById('achievement-count-badge');
  dom.soundToggleBtn = document.getElementById('sound-toggle-btn');
  dom.titleSoundBtn = document.getElementById('title-sound-btn');
  dom.openQuestsBtn = document.getElementById('open-quests-btn');
  dom.openCluesBtn = document.getElementById('open-clues-btn');
  dom.openAchievementsBtn = document.getElementById('open-achievements-btn');
  dom.openSettingsBtn = document.getElementById('open-settings-btn');
  dom.narrativeSpeaker = document.getElementById('narrative-speaker');
  dom.narrativeText = document.getElementById('narrative-text');
  dom.inventorySlots = Array.from(document.querySelectorAll('.artifact-slot'));

  // Scenes
  dom.scenes = {
    forest: document.getElementById('scene-forest'),
    'hotel-exterior': document.getElementById('scene-hotel-exterior'),
    entrance: document.getElementById('scene-entrance'),
    lobby: document.getElementById('scene-lobby'),
    corridor: document.getElementById('scene-corridor'),
    'room-01': document.getElementById('scene-room-01'),
    'room-02': document.getElementById('scene-room-02'),
    'room-03': document.getElementById('scene-room-03'),
    'final-record': document.getElementById('scene-final-record'),
    ending: document.getElementById('scene-ending')
  };

  // Interactive 4-Scene Opening (Forest -> Hotel -> Entrance -> Lobby Intro)
  dom.arrivalGate = document.getElementById('arrival-gate');
  dom.nameForm = document.getElementById('name-entry-form');
  dom.playerNameInput = document.getElementById('player-name-input');
  dom.useCanonicalNameBtn = document.getElementById('use-canonical-name-btn');
  dom.nameErrorMsg = document.getElementById('name-error-msg');
  dom.continueStayBtn = document.getElementById('continue-stay-btn');

  dom.forestHotspots = document.getElementById('forest-hotspots');
  dom.forestStoryStage = document.getElementById('forest-story-stage');
  dom.forestLinesBox = document.getElementById('forest-lines-box');
  dom.forestInspectWhisper = document.getElementById('forest-inspect-whisper');
  dom.forestNextBtn = document.getElementById('forest-next-btn');
  dom.forestProceedBtn = document.getElementById('forest-proceed-btn');
  dom.forestReturnStayBtn = document.getElementById('forest-return-stay-btn');

  dom.hotelLinesBox = document.getElementById('hotel-lines-box');
  dom.hotelInspectWhisper = document.getElementById('hotel-inspect-whisper');
  dom.hotelNextBtn = document.getElementById('hotel-next-btn');
  dom.hotelProceedBtn = document.getElementById('hotel-proceed-btn');
  dom.hotelReturnStayBtn = document.getElementById('hotel-return-stay-btn');

  dom.entranceLinesBox = document.getElementById('entrance-lines-box');
  dom.entranceInspectWhisper = document.getElementById('entrance-inspect-whisper');
  dom.entranceNextBtn = document.getElementById('entrance-next-btn');
  dom.entranceEnterBtn = document.getElementById('entrance-enter-btn');
  dom.entranceReturnStayBtn = document.getElementById('entrance-return-stay-btn');

  dom.lobbyIntroVeil = document.getElementById('lobby-intro-veil');
  dom.lobbyIntroStep = document.getElementById('lobby-intro-step');
  dom.lobbyIntroLines = document.getElementById('lobby-intro-lines');
  dom.lobbyIntroNextBtn = document.getElementById('lobby-intro-next-btn');
  dom.lobbyIntroSkipBtn = document.getElementById('lobby-intro-skip-btn');
  dom.revisitOpeningBtn = document.getElementById('revisit-opening-btn');

  // Lobby
  dom.lobbyDoorRoom01 = document.getElementById('lobby-door-room01');
  dom.lobbyDoorRoom02 = document.getElementById('lobby-door-room02');
  dom.lobbyDoorRoom03 = document.getElementById('lobby-door-room03');
  dom.auraRoom01 = document.getElementById('aura-room-01');
  dom.auraRoom02 = document.getElementById('aura-room-02');
  dom.auraRoom03 = document.getElementById('aura-room-03');
  dom.lobbySlippedNote = document.getElementById('lobby-slipped-note');
  dom.statusRoom01 = document.getElementById('status-room-01');
  dom.statusRoom02 = document.getElementById('status-room-02');
  dom.statusRoom03 = document.getElementById('status-room-03');
  dom.lobbyFinalDoor = document.getElementById('lobby-final-door');
  dom.finalDoorGlow = document.getElementById('final-door-glow');

  // Door Close-Up, Final Door 3-Socket Lock & Corridor Key Cabinet
  dom.doorInspectCard = document.getElementById('door-inspect-card');
  dom.doorInspectEyebrow = document.getElementById('door-inspect-eyebrow');
  dom.doorInspectTitle = document.getElementById('door-inspect-title');
  dom.doorCloseupPlaque = document.getElementById('door-closeup-plaque');
  dom.doorCloseupStatus = document.getElementById('door-closeup-status');
  dom.doorInspectDesc = document.getElementById('door-inspect-desc');
  dom.doorInspectActionBtn = document.getElementById('door-inspect-action-btn');

  dom.socketKey = document.getElementById('socket-key');
  dom.socketPhoto = document.getElementById('socket-photo');
  dom.socketClock = document.getElementById('socket-clock');
  dom.socketKeyState = document.getElementById('socket-key-state');
  dom.socketPhotoState = document.getElementById('socket-photo-state');
  dom.socketClockState = document.getElementById('socket-clock-state');
  dom.finalDoorDesc = document.getElementById('final-door-desc');
  dom.finalDoorEnterBtn = document.getElementById('final-door-enter-btn');

  dom.keyCabinetDesc = document.getElementById('key-cabinet-desc');
  dom.takeServiceKeyBtn = document.getElementById('take-service-key-btn');
  dom.serviceKeyLabel = document.getElementById('service-key-label');

  // Scrollable Main Corridor elements
  dom.corridorScroller = document.getElementById('corridor-scroller');
  dom.corridorCabinetHook2 = document.getElementById('corridor-cabinet-hook2');
  dom.corridorDepthLabel = document.getElementById('corridor-depth-label');
  dom.corridorDepthFill = document.getElementById('corridor-depth-fill');
  dom.corridorStepBackBtn = document.getElementById('corridor-step-back-btn');
  dom.corridorStepFwdBtn = document.getElementById('corridor-step-fwd-btn');
  dom.corridorBays = Array.from(document.querySelectorAll('.corridor-bay'));
  dom.corridorHintR1 = document.getElementById('corridor-hint-r1');
  dom.corridorHintR2 = document.getElementById('corridor-hint-r2');
  dom.corridorHintR3 = document.getElementById('corridor-hint-r3');

  // Reception Previous Guests' Paper Notes overlay
  dom.notesDeskSpread = document.getElementById('notes-desk-spread');
  dom.receptionNotesStatus = document.getElementById('reception-notes-status');
  dom.paperReader = document.getElementById('paper-reader');
  dom.paperReaderSheet = document.getElementById('paper-reader-sheet');
  dom.paperReaderMeta = document.getElementById('paper-reader-meta');
  dom.paperReaderQuote = document.getElementById('paper-reader-quote');
  dom.paperReaderSig = document.getElementById('paper-reader-sig');
  dom.paperReaderBackBtn = document.getElementById('paper-reader-back-btn');
  dom.paperReaderNextBtn = document.getElementById('paper-reader-next-btn');
  dom.paperScraps = Array.from(document.querySelectorAll('.paper-scrap'));

  // Room 01 tactile overlays
  dom.velvetCushionBtn = document.getElementById('velvet-cushion-btn');
  dom.counterweightLeverBtn = document.getElementById('counterweight-lever-btn');
  dom.counterweightStateLabel = document.getElementById('counterweight-state-label');
  dom.drawerStatusText = document.getElementById('drawer-status-text');
  dom.drawerFront = document.getElementById('drawer-front');
  dom.drawerHandleBtn = document.getElementById('drawer-handle-btn');
  dom.drawerHandleHint = document.getElementById('drawer-handle-hint');
  dom.drawerKeyBtn = document.getElementById('drawer-key-btn');
  dom.drawerEmptyNote = document.getElementById('drawer-empty-note');

  // Room 02
  dom.room02MirrorZone = document.getElementById('room02-mirror-zone');
  dom.hiddenWallWriting = document.getElementById('hidden-wall-writing');
  dom.mirrorSlippedPhoto = document.getElementById('mirror-slipped-photo');
  dom.room02WallHotspot = document.getElementById('room02-wall-hotspot');
  dom.room02TableHotspot = document.getElementById('room02-table-hotspot');
  dom.room02SetteeHotspot = document.getElementById('room02-settee-hotspot');
  dom.room02MirrorHotspot = document.getElementById('room02-mirror-hotspot');

  // Photo 3D overlay
  dom.photoEyebrow = document.getElementById('photo-eyebrow');
  dom.photoCard3d = document.getElementById('photo-card-3d');
  dom.photoBackNote = document.getElementById('photo-back-note');
  dom.photoInspectCaption = document.getElementById('photo-inspect-caption');
  dom.photoZoomBtn = document.getElementById('photo-zoom-btn');
  dom.photoRotateBtn = document.getElementById('photo-rotate-btn');
  dom.photoFlipBtn = document.getElementById('photo-flip-btn');
  dom.photoCollectBtn = document.getElementById('photo-collect-btn');

  // Room 03 & Interactive Clock
  dom.domeArtifactBtn = document.getElementById('dome-artifact-btn');
  dom.room03DomeHotspot = document.getElementById('room03-dome-hotspot');
  dom.interactiveClockSvg = document.getElementById('interactive-clock-svg');
  dom.clockHourGroup = document.getElementById('clock-hour-group');
  dom.clockMinuteGroup = document.getElementById('clock-minute-group');
  dom.clockDigitalReadout = document.getElementById('clock-digital-readout');
  dom.clockWorkbenchFeedback = document.getElementById('clock-workbench-feedback');
  dom.clockEngageStud = document.getElementById('clock-engage-stud');
  dom.clockEngageBtn = document.getElementById('clock-engage-btn');
  dom.clockHourPrev = document.getElementById('clock-hour-prev');
  dom.clockHourNext = document.getElementById('clock-hour-next');
  dom.clockMinPrev = document.getElementById('clock-min-prev');
  dom.clockMinNext = document.getElementById('clock-min-next');

  // Guestbook 2-page physical book
  dom.physicalBook = document.getElementById('physical-book');
  dom.bookModeLabel = document.getElementById('book-mode-label');
  dom.bookLeftContent = document.getElementById('book-left-content');
  dom.bookRightContent = document.getElementById('book-right-content');
  dom.bookLeftNum = document.getElementById('book-left-num');
  dom.bookRightNum = document.getElementById('book-right-num');
  dom.bookTurnLeaf = document.getElementById('book-turn-leaf');
  dom.bookPrevBtn = document.getElementById('book-prev-btn');
  dom.bookNextBtn = document.getElementById('book-next-btn');
  dom.bookPrevEdge = document.getElementById('book-prev-edge');
  dom.bookNextEdge = document.getElementById('book-next-edge');

  // Note & Artifact overlays
  dom.noteOverlayOrigin = document.getElementById('note-overlay-origin');
  dom.noteOverlayTitle = document.getElementById('note-overlay-title');
  dom.noteOverlayBody = document.getElementById('note-overlay-body');
  dom.artifactOverlayOrigin = document.getElementById('artifact-overlay-origin');
  dom.artifactOverlayTitle = document.getElementById('artifact-overlay-title');
  dom.artifactShowcase = document.getElementById('artifact-showcase');
  dom.artifactOverlayImg = document.getElementById('artifact-overlay-img');
  dom.artifactOverlayDesc = document.getElementById('artifact-overlay-desc');
  dom.artifactCollectBtn = document.getElementById('artifact-collect-btn');

  // Final Room & Endings
  dom.finalReadBookBtn = document.getElementById('final-read-book-btn');
  dom.endingBgImg = document.getElementById('ending-bg-img');
  dom.endingEyebrow = document.getElementById('ending-eyebrow');
  dom.endingTitle = document.getElementById('ending-title');
  dom.endingGuestLine = document.getElementById('ending-guest-line');
  dom.endingLines = document.getElementById('ending-lines');
  dom.endingSummary = document.getElementById('ending-summary');
  dom.endingRestartBtn = document.getElementById('ending-restart-btn');
  dom.endingAchievementsBtn = document.getElementById('ending-achievements-btn');

  // Toast & Journals
  dom.achievementToast = document.getElementById('achievement-toast');
  dom.achievementToastTitle = document.getElementById('achievement-toast-title');
  dom.achievementToastDesc = document.getElementById('achievement-toast-desc');
  dom.questProgressBar = document.getElementById('quest-progress-bar');
  dom.questList = document.getElementById('quest-list');
  dom.clueList = document.getElementById('clue-list');
  dom.clueDetailRoom = document.getElementById('clue-detail-room');
  dom.clueDetailTitle = document.getElementById('clue-detail-title');
  dom.clueDetailText = document.getElementById('clue-detail-text');
  dom.achievementsSummaryText = document.getElementById('achievements-summary-text');
  dom.achievementGrid = document.getElementById('achievement-grid');

  // Settings
  dom.settingsVolumeSlider = document.getElementById('settings-volume-slider');
  dom.settingsVolumeValue = document.getElementById('settings-volume-value');
  dom.settingsNameInput = document.getElementById('settings-name-input');
  dom.settingsSaveNameBtn = document.getElementById('settings-save-name-btn');
  dom.settingsHintBox = document.getElementById('settings-hint-box');
  dom.settingsHintBtn = document.getElementById('settings-hint-btn');
  dom.openRestartConfirmBtn = document.getElementById('open-restart-confirm-btn');
  dom.confirmRestartBtn = document.getElementById('confirm-restart-btn');
}

/* ==========================================================================
   5. AMBIENT DUST, PARALLAX CAMERA & DIEGETIC CURSOR WHISPER
   ========================================================================== */

function createDustParticles() {
  dom.dustLayer.innerHTML = '';
  for (let i = 0; i < 24; i += 1) {
    const mote = document.createElement('span');
    mote.className = 'dust-mote';
    const size = 2 + Math.random() * 3.5;
    mote.style.width = `${size}px`;
    mote.style.height = `${size}px`;
    mote.style.left = `${Math.random() * 100}%`;
    mote.style.top = `${12 + Math.random() * 88}%`;
    mote.style.setProperty('--duration', `${12 + Math.random() * 12}s`);
    mote.style.setProperty('--delay', `${-Math.random() * 12}s`);
    mote.style.setProperty('--drift-x', `${(Math.random() - 0.5) * 56}px`);
    dom.dustLayer.appendChild(mote);
  }
}

function updateCameraParallax(clientX, clientY) {
  if (isTransitioning) return;
  const activeScene = dom.scenes[gameState.scene];
  if (!activeScene || activeScene.hidden) return;
  const rig = activeScene.querySelector('.camera-rig');
  if (!rig) return;

  const nx = clientX / window.innerWidth - 0.5;
  const ny = clientY / window.innerHeight - 0.5;
  rig.style.setProperty('--cam-x', `${(-nx * 24).toFixed(1)}px`);
  rig.style.setProperty('--cam-y', `${(-ny * 14).toFixed(1)}px`);
}

function updateCursorWhisper(clientX, clientY, targetEl) {
  const labeledEl = targetEl && targetEl.closest ? targetEl.closest('[data-label]') : null;
  if (labeledEl && !labeledEl.hidden) {
    dom.cursorWhisper.textContent = labeledEl.dataset.label;
    const clampedX = Math.min(window.innerWidth - 200, clientX);
    const clampedY = Math.max(44, clientY);
    dom.cursorWhisper.style.left = `${clampedX}px`;
    dom.cursorWhisper.style.top = `${clampedY}px`;
    dom.cursorWhisper.classList.add('is-visible');
  } else {
    dom.cursorWhisper.classList.remove('is-visible');
  }
}

/* ==========================================================================
   6. INTERACTIVE 4-SCENE OPENING (FOREST -> HOTEL -> ENTRANCE -> LOBBY INTRO)
   ========================================================================== */

function renderProgressiveStoryLines(container, lines, count) {
  container.innerHTML = '';
  const visibleCount = Math.max(1, Math.min(lines.length, count));
  for (let i = 0; i < visibleCount; i += 1) {
    const p = document.createElement('p');
    p.className = 'story-line' + (i === visibleCount - 1 ? ' is-latest' : '');
    p.textContent = lines[i];
    container.appendChild(p);
  }
  container.scrollTop = container.scrollHeight;
}

function syncRevisitReturnButtons() {
  const showReturn = isRevisitingOpening && gameState.hasEnteredHotel;
  if (dom.forestReturnStayBtn) dom.forestReturnStayBtn.hidden = !showReturn;
  if (dom.hotelReturnStayBtn) dom.hotelReturnStayBtn.hidden = !showReturn;
  if (dom.entranceReturnStayBtn) dom.entranceReturnStayBtn.hidden = !showReturn;
}

function startForestStory() {
  forestLineIndex = 1;
  dom.forestInspectWhisper.hidden = true;
  dom.arrivalGate.classList.add('is-departing');
  syncRevisitReturnButtons();

  setTimeout(() => {
    dom.arrivalGate.hidden = true;
    dom.forestHotspots.hidden = false;
    dom.forestStoryStage.hidden = false;
    renderForestNarrative();
  }, 420);
}

function renderForestNarrative() {
  renderProgressiveStoryLines(dom.forestLinesBox, FOREST_LINES, forestLineIndex);
  const finished = forestLineIndex >= FOREST_LINES.length;
  dom.forestNextBtn.hidden = finished;
  dom.forestProceedBtn.hidden = !finished;
}

function advanceForestNarrative() {
  if (forestLineIndex < FOREST_LINES.length) {
    forestLineIndex += 1;
    if (window.HotelAudio) window.HotelAudio.playEffect('discover');
    renderForestNarrative();
  }
}

function renderHotelExteriorNarrative() {
  renderProgressiveStoryLines(dom.hotelLinesBox, HOTEL_LINES, hotelLineIndex);
  const finished = hotelLineIndex >= HOTEL_LINES.length;
  dom.hotelNextBtn.hidden = finished;
  dom.hotelProceedBtn.hidden = !finished;
}

function advanceHotelExteriorNarrative() {
  if (hotelLineIndex < HOTEL_LINES.length) {
    hotelLineIndex += 1;
    if (window.HotelAudio) window.HotelAudio.playEffect('discover');
    renderHotelExteriorNarrative();
  }
}

function renderEntranceNarrative() {
  renderProgressiveStoryLines(dom.entranceLinesBox, ENTRANCE_LINES, entranceLineIndex);
  const finished = entranceLineIndex >= ENTRANCE_LINES.length;
  dom.entranceNextBtn.hidden = finished;
  dom.entranceEnterBtn.hidden = !finished;
}

function advanceEntranceNarrative() {
  if (entranceLineIndex < ENTRANCE_LINES.length) {
    entranceLineIndex += 1;
    if (window.HotelAudio) window.HotelAudio.playEffect('discover');
    renderEntranceNarrative();
  }
}

function showOpeningInspection(sceneKey, text) {
  const map = {
    forest: dom.forestInspectWhisper,
    'hotel-exterior': dom.hotelInspectWhisper,
    entrance: dom.entranceInspectWhisper
  };
  const el = map[sceneKey];
  if (!el) return;
  el.textContent = text;
  el.hidden = false;
}

function handleOpeningHotspotClick(inspectKey) {
  if (window.HotelAudio) window.HotelAudio.playEffect('discover');

  if (inspectKey === 'forest-light') {
    if (forestLineIndex < FOREST_LINES.length) {
      forestLineIndex = FOREST_LINES.length;
      renderForestNarrative();
      showOpeningInspection('forest', 'Through the parting fog, warm amber windows glow in the distance.');
    } else {
      proceedToHotelExterior();
    }
    return;
  }

  if (inspectKey === 'exterior-entrance') {
    if (hotelLineIndex < HOTEL_LINES.length) {
      hotelLineIndex = HOTEL_LINES.length;
      renderHotelExteriorNarrative();
    }
    proceedToHotelEntrance();
    return;
  }

  if (inspectKey === 'entrance-door') {
    if (entranceLineIndex < ENTRANCE_LINES.length) {
      entranceLineIndex = ENTRANCE_LINES.length;
      renderEntranceNarrative();
    }
    showOpeningInspection('entrance', OPENING_INSPECTIONS['entrance-door']);
    return;
  }

  const text = OPENING_INSPECTIONS[inspectKey];
  if (!text) return;
  if (inspectKey.startsWith('forest-')) {
    showOpeningInspection('forest', text);
  } else if (inspectKey.startsWith('exterior-')) {
    showOpeningInspection('hotel-exterior', text);
  } else if (inspectKey.startsWith('entrance-')) {
    showOpeningInspection('entrance', text);
  }
}

function proceedToHotelExterior() {
  if (isTransitioning) return;
  isTransitioning = true;
  const rig = dom.scenes.forest.querySelector('.camera-rig');
  if (rig) {
    rig.style.setProperty('--cam-scale', '1.16');
  }
  if (window.HotelAudio) window.HotelAudio.playEffect('discover');

  setTimeout(() => {
    activateScene('hotel-exterior');
    isTransitioning = false;
  }, 420);
}

function proceedToHotelEntrance() {
  if (isTransitioning) return;
  isTransitioning = true;
  const rig = dom.scenes['hotel-exterior'].querySelector('.camera-rig');
  if (rig) {
    rig.style.setProperty('--cam-scale', '1.18');
  }
  if (window.HotelAudio) window.HotelAudio.playEffect('discover');

  setTimeout(() => {
    activateScene('entrance');
    isTransitioning = false;
  }, 420);
}

function enterHotelThroughMainDoors() {
  if (entranceEntering || isTransitioning) return;
  entranceEntering = true;
  isTransitioning = true;
  dom.cursorWhisper.classList.remove('is-visible');

  if (window.HotelAudio) {
    window.HotelAudio.playEffect('door');
  }

  dom.scenes.entrance.classList.add('is-entering');

  setTimeout(() => {
    if (window.HotelAudio) {
      window.HotelAudio.playEffect('bell');
    }
    activateScene('lobby');
    dom.scenes.entrance.classList.remove('is-entering');
    entranceEntering = false;
    isTransitioning = false;
  }, 1250);
}

function startLobbyIntro() {
  lobbyIntroIndex = 1;
  dom.lobbyIntroVeil.hidden = false;
  renderLobbyIntroNarrative();
}

function renderLobbyIntroNarrative() {
  renderProgressiveStoryLines(dom.lobbyIntroLines, LOBBY_INTRO_LINES, lobbyIntroIndex);
  dom.lobbyIntroStep.textContent = `${lobbyIntroIndex} / ${LOBBY_INTRO_LINES.length}`;
  dom.lobbyIntroNextBtn.textContent =
    lobbyIntroIndex >= LOBBY_INTRO_LINES.length ? 'Explore the Lobby' : 'Continue';
}

function advanceLobbyIntro() {
  if (lobbyIntroIndex < LOBBY_INTRO_LINES.length) {
    lobbyIntroIndex += 1;
    if (window.HotelAudio) window.HotelAudio.playEffect('discover');
    renderLobbyIntroNarrative();
  } else {
    finishLobbyIntro();
  }
}

function finishLobbyIntro() {
  dom.lobbyIntroVeil.hidden = true;
  gameState.lobbyIntroSeen = true;
  isRevisitingOpening = false;
  syncRevisitReturnButtons();
  saveGameState();
}

function revisitOpeningSequence() {
  closeAllOverlaysAndModals();
  revisitReturnScene = ['lobby', 'corridor', 'room-01', 'room-02', 'room-03', 'final-record'].includes(gameState.scene)
    ? gameState.scene
    : 'lobby';
  isRevisitingOpening = true;
  activateScene('forest');
}

function exitRevisitToStay() {
  isRevisitingOpening = false;
  syncRevisitReturnButtons();
  activateScene(revisitReturnScene || 'lobby');
}

/* ==========================================================================
   7. CONNECTED 3D DOOR PASSAGE & SCENE ACTIVATION
   ========================================================================== */

function activateScene(sceneKey, customWhisper) {
  const target = SCENES[sceneKey] ? sceneKey : 'forest';
  gameState.scene = target;

  Object.entries(dom.scenes).forEach(([id, section]) => {
    const isCurrent = id === target;
    section.hidden = !isCurrent;
    section.classList.toggle('is-active', isCurrent);
    const rig = section.querySelector('.camera-rig');
    if (rig) {
      rig.classList.remove('is-zooming-door');
      rig.style.setProperty('--cam-scale', '1');
      rig.style.setProperty('--cam-x', '0px');
      rig.style.setProperty('--cam-y', '0px');
    }
  });

  // HUD visibility
  const isOpeningScene = ['forest', 'hotel-exterior', 'entrance'].includes(target);
  const insideHotel = !isOpeningScene && target !== 'ending';
  dom.hudTop.hidden = isOpeningScene;
  dom.hudBottom.hidden = !insideHotel;

  dom.hudLocationLabel.textContent = SCENES[target].label;
  dom.dustLayer.classList.toggle('is-gravity-room', target === 'room-01');
  dom.settingsHintBox.hidden = true;
  syncRevisitReturnButtons();

  if (target === 'forest') {
    dom.forestInspectWhisper.hidden = true;
    if (isRevisitingOpening) {
      dom.arrivalGate.hidden = true;
      dom.arrivalGate.classList.remove('is-departing');
      dom.forestHotspots.hidden = false;
      dom.forestStoryStage.hidden = false;
      forestLineIndex = 1;
      renderForestNarrative();
    } else {
      dom.arrivalGate.hidden = false;
      dom.arrivalGate.classList.remove('is-departing');
      dom.forestHotspots.hidden = true;
      dom.forestStoryStage.hidden = true;
      dom.continueStayBtn.hidden = !gameState.hasEnteredHotel;
      if (gameState.playerName) dom.playerNameInput.value = gameState.playerName;
    }
  } else if (target === 'hotel-exterior') {
    dom.hotelInspectWhisper.hidden = true;
    hotelLineIndex = 1;
    renderHotelExteriorNarrative();
  } else if (target === 'entrance') {
    dom.scenes.entrance.classList.remove('is-entering');
    entranceEntering = false;
    dom.entranceInspectWhisper.hidden = true;
    entranceLineIndex = 1;
    renderEntranceNarrative();
  } else if (target === 'lobby') {
    gameState.hasEnteredHotel = true;
    unlockAchievement('first-arrival');
    renderLobbyState();
    if (!gameState.lobbyIntroSeen || isRevisitingOpening) {
      startLobbyIntro();
    } else {
      dom.lobbyIntroVeil.hidden = true;
    }
    if (hasAllThreeArtifacts() && !gameState.finalDoorUnlockNotified) {
      gameState.finalDoorUnlockNotified = true;
      if (window.HotelAudio) window.HotelAudio.playEffect('finalDoor');
      setWhisper('The Lobby', 'Across the marble floor, the gilded double doors unlatch with a warm chime.');
    } else {
      setWhisper('The Lobby', customWhisper || SCENES.lobby.defaultWhisper);
    }
  } else if (target === 'corridor') {
    renderLobbyState();
    requestAnimationFrame(() => {
      if (dom.corridorScroller) {
        const maxX = Math.max(0, dom.corridorScroller.scrollWidth - dom.corridorScroller.clientWidth);
        dom.corridorScroller.scrollLeft = Math.round((gameState.corridorDepth || 0) * maxX);
        updateCorridorProgress();
      }
    });
    setWhisper('Main Corridor', customWhisper || SCENES.corridor.defaultWhisper);
  } else if (target === 'room-01') {
    setWhisper('Room 01', customWhisper || SCENES['room-01'].defaultWhisper);
  } else if (target === 'room-02') {
    mirrorCurrentlyLit = false;
    renderRoom02State();
    const rect = dom.scenes['room-02'].getBoundingClientRect();
    updateFlashlight(rect.left + rect.width * 0.28, rect.top + rect.height * 0.5);
    setWhisper('Room 02', customWhisper || SCENES['room-02'].defaultWhisper);
  } else if (target === 'room-03') {
    renderRoom03State();
    setWhisper('Room 03', customWhisper || SCENES['room-03'].defaultWhisper);
  } else if (target === 'final-record') {
    setWhisper('The Archive', customWhisper || SCENES['final-record'].defaultWhisper);
  } else if (target === 'ending') {
    renderEndingScene();
  }

  // Room-specific ambient soundscape crossfade via Howler.js
  if (window.HotelAudio) {
    let ambienceKey = SCENES[target].ambience;
    if (target === 'room-03' && gameState.room03Solved) {
      ambienceKey = 'room-03-frozen';
    }
    if (ambienceKey) {
      window.HotelAudio.setAmbience(ambienceKey);
    } else if (target === 'ending') {
      window.HotelAudio.stopAmbience();
    }
  }

  renderPlayerIdentity();
  renderHudBadges();
  renderInventory();
  saveGameState();
}

/**
 * Play a directional camera zoom into the door, swing open the 3D corridor door,
 * and seamlessly step into the destination room.
 */
function travelThroughDoor(targetScene, plaqueText, originButton, isGolden = false) {
  if (isTransitioning) return;
  isTransitioning = true;
  closeAllOverlaysAndModals();
  dom.cursorWhisper.classList.remove('is-visible');

  // 1. Subtle directional zoom on current room toward the clicked door
  const currentSection = dom.scenes[gameState.scene];
  const rig = currentSection ? currentSection.querySelector('.camera-rig') : null;
  if (rig && originButton) {
    const btnRect = originButton.getBoundingClientRect();
    const ox = ((btnRect.left + btnRect.width / 2) / window.innerWidth) * 100;
    const oy = ((btnRect.top + btnRect.height / 2) / window.innerHeight) * 100;
    rig.style.setProperty('--cam-origin-x', `${ox.toFixed(1)}%`);
    rig.style.setProperty('--cam-origin-y', `${oy.toFixed(1)}%`);
    rig.classList.add('is-zooming-door');
    rig.style.setProperty('--cam-scale', '1.22');
  }

  // 2. Crisp, snappy 3D Corridor Door swing (~650ms total, guaranteed cleanup)
  dom.passagePlaque.textContent = plaqueText || 'CORRIDOR';
  dom.passageCaption.textContent =
    targetScene === 'lobby'
      ? 'Stepping back into the silent lobby...'
      : `Stepping into ${SCENES[targetScene]?.label || plaqueText}...`;
  dom.doorPassage.classList.toggle('is-golden', isGolden);
  dom.doorPassage.classList.remove('is-opening', 'is-visible');

  setTimeout(() => {
    dom.doorPassage.hidden = false;
    requestAnimationFrame(() => {
      dom.doorPassage.classList.add('is-visible');
      setTimeout(() => {
        if (window.HotelAudio) {
          window.HotelAudio.playEffect(isGolden ? 'finalDoor' : 'door');
        }
        dom.doorPassage.classList.add('is-opening');

        setTimeout(() => {
          activateScene(targetScene);
          dom.doorPassage.classList.remove('is-visible');
          setTimeout(() => {
            dom.doorPassage.hidden = true;
            dom.doorPassage.classList.remove('is-opening', 'is-golden');
            isTransitioning = false;
          }, 220);
        }, 380);
      }, 90);
    });
  }, 150);
}

/* ==========================================================================
   8. PHYSICAL TWO-PAGE GUESTBOOK (3D Page Turn, Drag, Click Edge, Arrows)
   ========================================================================== */

function openGuestbook(mode) {
  currentBookMode = mode;
  currentBookSpread = 0;
  dom.bookModeLabel.textContent =
    mode === 'final' ? "The Archive — The Founder's Guestbook" : 'Reception Desk — Hotel Nowhere Guestbook';

  if (window.HotelAudio) window.HotelAudio.playEffect('pageTurn');
  renderGuestbookSpread();
  openOverlay('guestbook-overlay');
}

function renderBookPageInto(containerEl, pageData) {
  containerEl.innerHTML = '';
  if (!pageData) return;

  if (pageData.date) {
    const dateP = document.createElement('p');
    dateP.className = 'book-entry-date';
    dateP.textContent = pageData.date;
    containerEl.appendChild(dateP);
  }

  if (pageData.heading) {
    const h3 = document.createElement('h3');
    h3.className = 'book-entry-heading';
    h3.textContent = pageData.heading;
    containerEl.appendChild(h3);
  }

  if (pageData.body) {
    const bodyP = document.createElement('p');
    bodyP.className = 'book-entry-body';
    bodyP.textContent = pageData.body;
    containerEl.appendChild(bodyP);
  }

  if (pageData.signature) {
    const sigP = document.createElement('p');
    sigP.className = 'book-entry-signature';
    sigP.textContent = pageData.signature;
    containerEl.appendChild(sigP);
  }

  // Render the physical ink choices directly on the final right-hand page
  if (pageData.isFinalChoicePage) {
    const choiceBlock = document.createElement('div');
    choiceBlock.className = 'book-choice-block';

    const forgetBtn = document.createElement('button');
    forgetBtn.type = 'button';
    forgetBtn.id = 'choice-let-go-btn';
    forgetBtn.className = 'book-ink-choice book-ink-choice--forget';
    forgetBtn.innerHTML =
      '<span class="book-ink-choice__title">I AM READY TO FORGET</span>' +
      '<span class="book-ink-choice__sub">Sign the final line to surrender the memory and leave.</span>';
    forgetBtn.addEventListener('click', () => chooseEnding('morning'));

    const stayBtn = document.createElement('button');
    stayBtn.type = 'button';
    stayBtn.id = 'choice-hold-on-btn';
    stayBtn.className = 'book-ink-choice book-ink-choice--stay';
    stayBtn.innerHTML =
      '<span class="book-ink-choice__title">I CANNOT LET IT GO</span>' +
      '<span class="book-ink-choice__sub">Close the guestbook and remain with the memory.</span>';
    stayBtn.addEventListener('click', () => chooseEnding('stay'));

    choiceBlock.appendChild(forgetBtn);
    choiceBlock.appendChild(stayBtn);
    containerEl.appendChild(choiceBlock);
  }
}

function renderGuestbookSpread() {
  const spreads = currentBookMode === 'final' ? getFinalBookSpreads() : getLobbyBookSpreads();
  const spread = spreads[currentBookSpread] || spreads[0];

  renderBookPageInto(dom.bookLeftContent, spread.left);
  renderBookPageInto(dom.bookRightContent, spread.right);

  dom.bookLeftNum.textContent = String(currentBookSpread * 2 + 1);
  dom.bookRightNum.textContent = String(currentBookSpread * 2 + 2);

  dom.bookPrevBtn.disabled = currentBookSpread === 0;
  dom.bookNextBtn.disabled = currentBookSpread >= spreads.length - 1;
  dom.bookPrevEdge.disabled = currentBookSpread === 0;
  dom.bookNextEdge.disabled = currentBookSpread >= spreads.length - 1;

  // Reading the last spread of the Founder's Guestbook completes founder-secret
  if (currentBookMode === 'final' && currentBookSpread === spreads.length - 1) {
    completeQuest('founder-secret');
    discoverClue('clue-founders-truth');
  }
}

function turnBookPage(direction) {
  if (isBookTurning) return;
  const spreads = currentBookMode === 'final' ? getFinalBookSpreads() : getLobbyBookSpreads();
  const nextIndex = currentBookSpread + direction;
  if (nextIndex < 0 || nextIndex >= spreads.length) return;

  isBookTurning = true;
  if (window.HotelAudio) window.HotelAudio.playEffect('pageTurn');

  const animClass = direction > 0 ? 'is-turning-next' : 'is-turning-prev';
  dom.bookTurnLeaf.classList.remove('is-turning-next', 'is-turning-prev');
  void dom.bookTurnLeaf.offsetWidth;
  dom.bookTurnLeaf.classList.add(animClass);

  setTimeout(() => {
    currentBookSpread = nextIndex;
    renderGuestbookSpread();
  }, 200);

  setTimeout(() => {
    dom.bookTurnLeaf.classList.remove('is-turning-next', 'is-turning-prev');
    isBookTurning = false;
  }, 480);
}

/* ==========================================================================
   9. ROOM 01 PHYSICAL MECHANISMS (ARMCHAIR COUNTERWEIGHT + SLIDING DRAWER)
   ========================================================================== */

function openArmchairOverlay() {
  dom.velvetCushionBtn.classList.toggle('is-lifted', gameState.room01CushionLifted);
  dom.counterweightLeverBtn.classList.toggle('is-released', gameState.room01CounterweightReleased);
  dom.counterweightLeverBtn.setAttribute('aria-pressed', String(gameState.room01CounterweightReleased));
  dom.counterweightStateLabel.textContent = gameState.room01CounterweightReleased ? 'Released' : 'Engaged';
  openOverlay('armchair-overlay');
}

function openDrawerOverlay() {
  drawerPullPx = gameState.room01DrawerOpened ? 220 : 0;
  applyDrawerVisualState();
  openOverlay('drawer-overlay');
}

function applyDrawerVisualState() {
  dom.drawerFront.style.setProperty('--drawer-pull', `${drawerPullPx}px`);
  const isOpen = drawerPullPx >= 170;

  if (!gameState.room01CounterweightReleased) {
    dom.drawerStatusText.textContent =
      'The drawer is locked upward by an unseen counterweight. Look closely at the upside-down armchair.';
    dom.drawerHandleHint.textContent = 'Locked';
  } else if (!isOpen) {
    dom.drawerStatusText.textContent =
      'The counterweight is free. Drag or pull the brass handle downward to slide the drawer open.';
    dom.drawerHandleHint.textContent = 'Pull Down';
  } else {
    dom.drawerStatusText.textContent = gameState.inventory.key
      ? 'Only deep fingernail scratches remain inside the wooden drawer.'
      : 'An old brass key rests among the scratches. It feels strangely warm.';
    dom.drawerHandleHint.textContent = 'Open';
  }

  dom.drawerKeyBtn.hidden = !isOpen || gameState.inventory.key;
  dom.drawerEmptyNote.hidden = !isOpen || !gameState.inventory.key;
}

function finishOpeningDrawer() {
  drawerPullPx = 220;
  if (!gameState.room01DrawerOpened) {
    gameState.room01DrawerOpened = true;
    discoverClue('clue-ceiling-drawer');
    if (window.HotelAudio) window.HotelAudio.playEffect('drawerSlide');
    saveGameState();
  }
  applyDrawerVisualState();
}

/* ==========================================================================
   10. ROOM 02 LIVING FLASHLIGHT & TACTILE 3D PHOTOGRAPH
   ========================================================================== */

function renderRoom02State() {
  const showSlipped = gameState.room02PhotoLoosened && !gameState.inventory.photograph;
  dom.mirrorSlippedPhoto.hidden = !showSlipped;
}

function updateFlashlight(clientX, clientY) {
  const room = dom.scenes['room-02'];
  if (!room || room.hidden) return;
  const rect = room.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
  const y = Math.max(0, Math.min(rect.height, clientY - rect.top));
  room.style.setProperty('--light-x', `${x}px`);
  room.style.setProperty('--light-y', `${y}px`);

  const distTo = (el) => {
    const r = el.getBoundingClientRect();
    return Math.hypot(clientX - (r.left + r.width / 2), clientY - (r.top + r.height / 2));
  };

  // Wall inscription & side table & settee illumination
  const wallLit = distTo(dom.hiddenWallWriting) < 200;
  dom.hiddenWallWriting.classList.toggle('is-illuminated', wallLit);
  dom.room02WallHotspot.classList.toggle('is-lit', wallLit);
  dom.room02TableHotspot.classList.toggle('is-lit', distTo(dom.room02TableHotspot) < 185);
  dom.room02SetteeHotspot.classList.toggle('is-lit', distTo(dom.room02SetteeHotspot) < 195);

  // Ornate Mirror & Living Silhouette state machine
  const mirrorLit = distTo(dom.room02MirrorZone) < 195;
  dom.room02MirrorHotspot.classList.toggle('is-lit', mirrorLit || gameState.room02MirrorSeen);

  if (mirrorLit && !mirrorCurrentlyLit) {
    if (!gameState.room02MirrorSeen) {
      gameState.room02MirrorSeen = true;
      completeQuest('room02-secret');
      unlockAchievement('into-the-dark');
      if (window.HotelAudio) window.HotelAudio.playEffect('mirror');
      setWhisper(
        'Ornate Mirror',
        'A silhouette lingers inside the empty mirror. Try moving your light away—then bring it back.'
      );
      saveGameState();
    } else if (gameState.room02MirrorLookedAway && !gameState.room02PhotoLoosened) {
      loosenMirrorPhotograph();
    }
  } else if (!mirrorLit && mirrorCurrentlyLit && gameState.room02MirrorSeen && !gameState.room02MirrorLookedAway) {
    gameState.room02MirrorLookedAway = true;
    saveGameState();
  }

  dom.room02MirrorZone.classList.toggle('is-illuminated', mirrorLit);
  dom.room02MirrorZone.classList.toggle('is-vanished', mirrorLit && gameState.room02PhotoLoosened);
  mirrorCurrentlyLit = mirrorLit;
}

function loosenMirrorPhotograph() {
  gameState.room02PhotoLoosened = true;
  renderRoom02State();
  if (window.HotelAudio) window.HotelAudio.playEffect('pageTurn');
  setWhisper(
    'Ornate Mirror',
    'The silhouette has vanished—and the corner of a faded photograph slips from behind the golden frame.'
  );
  saveGameState();
}

function openPhotoOverlay(fromInventory = false) {
  photoZoomed = false;
  photoRotation = -2;
  photoFlipped = false;
  applyPhotoTransform();

  const name = getPlayerName();
  dom.photoEyebrow.textContent = fromInventory ? 'Collected Artifact — Room 02' : 'Slipped From Behind the Mirror';
  dom.photoBackNote.innerHTML =
    `"I know this building. But I have never been here.<br />When the clock strikes three, the glass remembers.<br />— ${escapeHtml(name)}"`;
  dom.photoCollectBtn.hidden = Boolean(gameState.inventory.photograph);
  dom.photoInspectCaption.textContent =
    'Zoom into the glowing window, rotate the print, or flip it over to inspect the back.';

  if (window.HotelAudio) window.HotelAudio.playEffect('pageTurn');
  openOverlay('photo-overlay');
}

function applyPhotoTransform() {
  dom.photoCard3d.style.setProperty('--photo-zoom', photoZoomed ? '1.46' : '1');
  dom.photoCard3d.style.setProperty('--photo-rot', `${photoRotation}deg`);
  dom.photoCard3d.style.setProperty('--photo-flip', photoFlipped ? '180deg' : '0deg');
  dom.photoZoomBtn.textContent = photoZoomed ? 'Zoom Out' : 'Zoom In';
  dom.photoFlipBtn.textContent = photoFlipped ? 'View Front' : 'Flip Over';
}

/* ==========================================================================
   11. ROOM 03 DIRECT PHYSICAL CLOCK-HAND MECHANISM
   ========================================================================== */

function renderRoom03State() {
  const solved = Boolean(gameState.room03Solved);
  dom.scenes['room-03'].classList.toggle('is-time-frozen', solved);
  const showDomeFragment = solved && !gameState.inventory['clock-fragment'];
  dom.domeArtifactBtn.hidden = !showDomeFragment;
  dom.room03DomeHotspot.hidden = showDomeFragment;
}

function openClockOverlay() {
  renderInteractiveClock();
  dom.clockWorkbenchFeedback.textContent = gameState.room03Solved
    ? 'Every gear stands perfectly aligned at 03:00.'
    : 'Drag the gilded hour hand and slender minute hand directly around the dial, then press the center stud.';
  openOverlay('clock-overlay');
}

function renderInteractiveClock() {
  const h = ((gameState.room03HourHand % 12) + 12) % 12;
  const m = ((gameState.room03MinuteHand % 60) + 60) % 60;
  const displayHour = h === 0 ? 12 : h;
  const formatted = `${String(h === 0 ? 0 : displayHour).padStart(2, '0')}:${String(m).padStart(2, '0')}`;

  // Minute angle: 6 deg per minute; Hour angle: 30 deg per hour + subtle minute offset
  const minuteDeg = m * 6;
  const hourDeg = h * 30 + (m / 60) * 30;

  dom.clockMinuteGroup.style.transform = `rotate(${minuteDeg}deg)`;
  dom.clockHourGroup.style.transform = `rotate(${hourDeg}deg)`;
  dom.clockDigitalReadout.textContent = formatted;
}

function updateClockHandFromPointer(clientX, clientY) {
  if (!activeClockDragHand) return;
  const rect = dom.interactiveClockSvg.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  // Angle in degrees where 12 o'clock is 0 degrees, increasing clockwise
  let deg = (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI + 90;
  if (deg < 0) deg += 360;

  if (activeClockDragHand === 'hour') {
    const snappedHour = Math.round(deg / 30) % 12;
    if (snappedHour !== gameState.room03HourHand) {
      gameState.room03HourHand = snappedHour;
      if (window.HotelAudio) window.HotelAudio.playEffect('clockTick');
      renderInteractiveClock();
    }
  } else if (activeClockDragHand === 'minute') {
    const snappedMin = (Math.round(deg / 30) * 5) % 60;
    if (snappedMin !== gameState.room03MinuteHand) {
      gameState.room03MinuteHand = snappedMin;
      if (window.HotelAudio) window.HotelAudio.playEffect('clockTick');
      renderInteractiveClock();
    }
  }
}

function evaluateClockMechanism() {
  const h = gameState.room03HourHand % 12;
  const m = gameState.room03MinuteHand % 60;

  if (h === 3 && m === 0) {
    gameState.room03Solved = true;
    completeQuest('room03-secret');
    unlockAchievement('timeless');
    discoverClue('clue-frozen-hour');

    if (window.HotelAudio) {
      window.HotelAudio.playEffect('clockSolved');
      window.HotelAudio.setAmbience('room-03-frozen');
    }

    dom.clockWorkbenchFeedback.textContent =
      '03:00 — Every clock in the room stops at once. Beneath the glass dome, something glints.';
    renderRoom03State();
    saveGameState();

    setTimeout(() => {
      closeOverlay('clock-overlay');
      setWhisper(
        'Room 03 — 03:00',
        'Every pendulum falls silent. Beneath the glass dome on the table, a fractured brass timepiece awaits.'
      );
    }, 850);
  } else {
    if (window.HotelAudio) window.HotelAudio.playEffect('locked');
    if (h === 3 && m !== 0) {
      dom.clockWorkbenchFeedback.textContent =
        'The hour hand trembles on III, yet the slender minute hand has not crowned XII.';
    } else if (m === 0 && (h === 2 || h === 4)) {
      dom.clockWorkbenchFeedback.textContent =
        'The gears nearly catch—just one hour off from the chime heard in the lobby.';
    } else {
      dom.clockWorkbenchFeedback.textContent =
        'The escapement resists. Check the astrolabe engraving or the reverse side of the photograph.';
    }
    saveGameState();
  }
}

/* ==========================================================================
   12. OBJECT INSPECTION, INVENTORY, QUESTS, CLUES, ACHIEVEMENTS
   ========================================================================== */

function getCollectedCount() {
  return (
    (gameState.inventory.key ? 1 : 0) +
    (gameState.inventory.photograph ? 1 : 0) +
    (gameState.inventory['clock-fragment'] ? 1 : 0)
  );
}

function hasAllThreeArtifacts() {
  return getCollectedCount() === 3;
}

function setWhisper(speaker, message) {
  dom.narrativeSpeaker.textContent = speaker || 'Observation';
  dom.narrativeText.textContent = message;
}

function openParchmentNote(origin, title, body) {
  dom.noteOverlayOrigin.textContent = origin;
  dom.noteOverlayTitle.textContent = title;
  dom.noteOverlayBody.textContent = body;
  if (window.HotelAudio) window.HotelAudio.playEffect('pageTurn');
  openOverlay('note-overlay');
}

function openArtifactOverlay(itemKey, allowCollect) {
  const item = ITEMS[itemKey];
  if (!item) return;

  pendingArtifactKey = allowCollect ? itemKey : null;
  dom.artifactOverlayOrigin.textContent = item.origin;
  dom.artifactOverlayTitle.textContent = item.name;
  dom.artifactOverlayImg.src = item.image;
  dom.artifactOverlayImg.alt = item.name;
  dom.artifactShowcase.classList.toggle('artifact-showcase--key', item.isParchmentKey);
  dom.artifactOverlayDesc.textContent = item.description;
  dom.artifactCollectBtn.hidden = !allowCollect || Boolean(gameState.inventory[itemKey]);
  dom.artifactCollectBtn.textContent = `Collect ${item.name}`;

  if (window.HotelAudio) window.HotelAudio.playEffect('discover');
  openOverlay('artifact-overlay');
}

function collectArtifact(itemKey) {
  const item = ITEMS[itemKey];
  if (!item || gameState.inventory[itemKey]) return;

  gameState.inventory[itemKey] = true;
  if (window.HotelAudio) window.HotelAudio.playEffect('collect');

  if (itemKey === 'key') {
    completeQuest('find-key');
    unlockAchievement('weight-of-memory');
    discoverClue('clue-ceiling-drawer');
    applyDrawerVisualState();
    closeOverlay('drawer-overlay');
  } else if (itemKey === 'photograph') {
    completeQuest('find-photo');
    renderRoom02State();
    closeOverlay('photo-overlay');
  } else if (itemKey === 'clock-fragment') {
    completeQuest('find-clock');
    renderRoom03State();
    closeOverlay('artifact-overlay');
  }

  if (hasAllThreeArtifacts()) {
    unlockAchievement('collector');
  }

  renderInventory(itemKey);
  renderLobbyState();
  saveGameState();

  const total = getCollectedCount();
  setWhisper(
    'Artifact Recovered',
    total === 3
      ? `${item.name} kept. All three memories have returned—the Sealed Golden Door in the lobby will now answer.`
      : `${item.name} placed in your coat pocket (${total} of 3 recovered).`
  );
}

function recordObjectInspection(objectId) {
  if (!gameState.inspectedObjects.includes(objectId)) {
    gameState.inspectedObjects.push(objectId);
    saveGameState();
  }
  const el = document.querySelector(`[data-inspect="${objectId}"]`);
  if (el) el.classList.add('is-inspected');

  if (gameState.inspectedObjects.length >= 5) {
    unlockAchievement('curious-soul');
  }
}

function completeQuest(questId) {
  if (gameState.completedQuests.includes(questId)) return;
  gameState.completedQuests.push(questId);
  renderHudBadges();
  renderQuestJournal();
  saveGameState();
}

function discoverClue(clueId) {
  if (gameState.discoveredClues.includes(clueId)) return;
  gameState.discoveredClues.push(clueId);
  selectedClueId = clueId;
  renderHudBadges();
  renderClueJournal();
  saveGameState();
}

function unlockAchievement(achievementId) {
  if (gameState.unlockedAchievements.includes(achievementId)) return;
  const ach = ACHIEVEMENTS.find((a) => a.id === achievementId);
  if (!ach) return;

  gameState.unlockedAchievements.push(achievementId);
  renderHudBadges();
  renderAchievementsModal();
  saveGameState();

  toastQueue.push(ach);
  processToastQueue();
}

function processToastQueue() {
  if (isToastVisible || toastQueue.length === 0) return;
  const next = toastQueue.shift();
  isToastVisible = true;
  dom.achievementToastTitle.textContent = next.title;
  dom.achievementToastDesc.textContent = next.description;
  dom.achievementToast.hidden = false;
  if (window.HotelAudio) window.HotelAudio.playEffect('achievement');

  setTimeout(() => {
    dom.achievementToast.hidden = true;
    isToastVisible = false;
    setTimeout(processToastQueue, 240);
  }, 3200);
}

/**
 * Central handler for clicking diegetic environmental objects across all rooms.
 */
function handleWorldInspect(actionId, buttonEl) {
  const name = getPlayerName();

  switch (actionId) {
    /* --- LOBBY --- */
    case 'lobby-reception-notes':
      recordObjectInspection(actionId);
      completeQuest('explore-lobby');
      openReceptionNotesOverlay();
      break;

    case 'lobby-desk':
      recordObjectInspection(actionId);
      completeQuest('explore-lobby');
      discoverClue('clue-desk-card');
      if (window.HotelAudio) window.HotelAudio.playEffect('bell');
      openParchmentNote(
        'Reception Desk',
        'Warm Registry Slip',
        `Guest: ${name}\nCheck-In: Tonight, 03:00\nCheck-Out: —\n\n"Beside the brass bell, several handwritten notes left by earlier guests lie scattered across the mahogany."`
      );
      break;

    case 'lobby-guestbook':
      recordObjectInspection(actionId);
      completeQuest('explore-lobby');
      discoverClue('clue-lobby-guestbook');
      openGuestbook('lobby');
      break;

    case 'lobby-chandelier':
      recordObjectInspection(actionId);
      completeQuest('explore-lobby');
      if (window.HotelAudio) window.HotelAudio.playEffect('discover');
      setWhisper('Swaying Chandelier', 'Dozens of candles burn without melting. The crystals sway gently in motionless air.');
      break;

    case 'lobby-clock':
      recordObjectInspection(actionId);
      completeQuest('explore-lobby');
      discoverClue('clue-lobby-clock');
      if (!gameState.lobbyClockWound) {
        gameState.lobbyClockWound = true;
        gameState.room03DoorUnlocked = true;
        renderLobbyState();
        saveGameState();
        if (window.HotelAudio) window.HotelAudio.playEffect('clockWind');
        setWhisper(
          'Grandfather Clock',
          'You gently nudge the motionless brass pendulum. Three chimes echo across the lobby—and across the wall, the brass catch on the right arched door clicks open.'
        );
      } else {
        if (window.HotelAudio) window.HotelAudio.playEffect('clockTick');
        setWhisper(
          'Grandfather Clock',
          gameState.inventory['clock-fragment']
            ? 'Since returning from Room 03, the lobby clock rests in peaceful silence.'
            : 'Three faint echoes still linger inside the mahogany case. The right arched door stands unlatched.'
        );
      }
      break;

    case 'lobby-door-01':
      recordObjectInspection(actionId);
      completeQuest('explore-lobby');
      openDoorCloseup('room-01', buttonEl);
      break;

    case 'lobby-door-02':
      recordObjectInspection(actionId);
      completeQuest('explore-lobby');
      openDoorCloseup('room-02', buttonEl);
      break;

    case 'lobby-door-03':
      recordObjectInspection(actionId);
      completeQuest('explore-lobby');
      openDoorCloseup('room-03', buttonEl);
      break;

    case 'lobby-slipped-note':
      recordObjectInspection(actionId);
      gameState.slippedNoteRead = true;
      discoverClue('clue-slipped-letter');
      saveGameState();
      openParchmentNote(
        'Lobby Marble Floor',
        'A Folded Letter',
        `Dear ${name},\n\n` +
          'The hotel felt the moment you quieted that room. Notice how the light shifts around its frame.\n\n' +
          'Return all three memories to the gilded double doors when you are ready to read the final page.'
      );
      break;

    case 'corridor-keys':
      recordObjectInspection(actionId);
      openKeyCabinetOverlay();
      break;

    case 'corridor-portrait':
      recordObjectInspection(actionId);
      discoverClue('clue-corridor-portrait');
      openParchmentNote(
        'West Corridor',
        'Velvet-Draped Portrait',
        'You lift the heavy burgundy drape. The oil painting beneath has had its face carefully scraped away—only two eyes remain in shadow.\n\n' +
          'Carved into the gilt wood below:\n"If I keep enough moments, perhaps they will return."'
      );
      break;

    case 'corridor-stairs':
      recordObjectInspection(actionId);
      if (window.HotelAudio) window.HotelAudio.playEffect('discover');
      setWhisper(
        'Upper Staircase',
        'The mahogany steps climb into an impenetrable dusk. Whoever built this hotel only wants you exploring the ground floor.'
      );
      break;

    case 'lobby-painting':
      recordObjectInspection(actionId);
      completeQuest('explore-lobby');
      if (window.HotelAudio) window.HotelAudio.playEffect('discover');
      setWhisper('Carved Wall Medallion', 'An antique crest engraved above the middle door: "Nothing enters Hotel Nowhere unless it wishes to be forgotten."');
      break;

    case 'lobby-lounge':
      recordObjectInspection(actionId);
      completeQuest('explore-lobby');
      if (window.HotelAudio) window.HotelAudio.playEffect('discover');
      setWhisper('Velvet Lounge Chair', 'A faint indentation rests in the burgundy cushion, as though another guest rose only seconds before you entered.');
      break;

    case 'lobby-vanished-entrance':
      recordObjectInspection(actionId);
      completeQuest('explore-lobby');
      discoverClue('clue-vanished-entrance');
      if (window.HotelAudio) window.HotelAudio.playEffect('discover');
      setWhisper('Behind You', 'Only seamless mahogany paneling stands where the entrance doors opened moments ago.');
      break;

    case 'lobby-final-door':
      recordObjectInspection(actionId);
      completeQuest('explore-lobby');
      openFinalDoorCloseup(buttonEl);
      break;

    /* --- ROOM 01 --- */
    case 'r1-chandelier':
      recordObjectInspection(actionId);
      if (window.HotelAudio) window.HotelAudio.playEffect('discover');
      setWhisper(
        'Floor Chandelier',
        'The crystals tremble, although nothing is moving. One brass prism tilts upward toward the burgundy armchair on the ceiling.'
      );
      break;

    case 'r1-lamp':
      recordObjectInspection(actionId);
      if (window.HotelAudio) window.HotelAudio.playEffect('discover');
      setWhisper('Inverted Side Table', 'Its lampshade hangs stiffly upward toward the parquet ceiling, defying everything you know about gravity.');
      break;

    case 'r1-window':
      recordObjectInspection(actionId);
      if (window.HotelAudio) window.HotelAudio.playEffect('discover');
      setWhisper('Moonlit Window', 'Outside the gothic arches, clouds drift quietly downward instead of across the night sky.');
      break;

    case 'r1-armchair':
      recordObjectInspection(actionId);
      if (window.HotelAudio) window.HotelAudio.playEffect('discover');
      openArmchairOverlay();
      break;

    case 'r1-drawer':
      recordObjectInspection(actionId);
      openDrawerOverlay();
      break;

    /* --- ROOM 02 --- */
    case 'r2-wall':
      recordObjectInspection(actionId);
      discoverClue('clue-wall-writing');
      if (window.HotelAudio) window.HotelAudio.playEffect('discover');
      setWhisper('Scratched Plaster', '"Some truths disappear only because we stop looking."');
      break;

    case 'r2-table':
      recordObjectInspection(actionId);
      discoverClue('clue-side-table-note');
      openParchmentNote(
        'Room 02 — Side Table',
        'Hurried Note in Pencil',
        '"Do not stare into the mirror only once.\n\nMove your light away from the glass, then shine it back—the reflection only drops what it hides when you look away."'
      );
      break;

    case 'r2-settee':
      recordObjectInspection(actionId);
      if (window.HotelAudio) window.HotelAudio.playEffect('discover');
      setWhisper('Velvet Settee', 'Thick dust covers the burgundy velvet—except for two small handprints facing the golden mirror.');
      break;

    case 'r2-mirror':
      recordObjectInspection(actionId);
      if (!gameState.room02MirrorSeen) {
        gameState.room02MirrorSeen = true;
        completeQuest('room02-secret');
        unlockAchievement('into-the-dark');
        if (window.HotelAudio) window.HotelAudio.playEffect('mirror');
        setWhisper(
          'Ornate Mirror',
          'A silent silhouette stands inside the empty glass. Move your light away and return to it—or touch the frame again.'
        );
        saveGameState();
      } else if (!gameState.room02PhotoLoosened) {
        loosenMirrorPhotograph();
      } else if (!gameState.inventory.photograph) {
        openPhotoOverlay(false);
      } else {
        setWhisper('Ornate Mirror', 'Only your own reflection gazes back through the dusty glass now.');
      }
      break;

    /* --- ROOM 03 --- */
    case 'r3-astrolabe':
      recordObjectInspection(actionId);
      discoverClue('clue-astrolabe');
      openParchmentNote(
        'Room 03 — Brass Astrolabe',
        'Engraved Meridian Ring',
        '"Every dial wanders until one hour commands them all.\n\nAlign the long minute hand to XII, turn the gilded hour hand to the third chime, and press the center escapement."'
      );
      break;

    case 'r3-papers':
      recordObjectInspection(actionId);
      discoverClue('clue-astrolabe');
      openParchmentNote(
        'Room 03 — Study Desk',
        "Watchmaker's Margin Note",
        '"The Master Wall Clock on the right governs the glass dome.\n\nDo not guess blindly—listen to the lobby chime, or check the back of the faded photograph."'
      );
      break;

    case 'r3-clocks':
      recordObjectInspection(actionId);
      openClockOverlay();
      break;

    case 'r3-dome':
      recordObjectInspection(actionId);
      if (gameState.room03Solved && !gameState.inventory['clock-fragment']) {
        openArtifactOverlay('clock-fragment', true);
      } else if (gameState.inventory['clock-fragment']) {
        setWhisper('Glass Dome', 'The burgundy velvet cushion rests empty beneath the glass.');
      } else {
        if (window.HotelAudio) window.HotelAudio.playEffect('discover');
        setWhisper(
          'Glass Dome',
          'An empty burgundy cushion waits beneath the dome. Inspect the Master Wall Clock on the right to align the silent hour.'
        );
      }
      break;

    /* --- FINAL ROOM --- */
    case 'final-guestbook':
      recordObjectInspection(actionId);
      openGuestbook('final');
      break;

    case 'final-pen':
      recordObjectInspection(actionId);
      if (window.HotelAudio) window.HotelAudio.playEffect('discover');
      setWhisper('Brass Fountain Pen', 'The nib is still wet with dark sepia ink, as though you set it down only moments ago.');
      break;

    default:
      break;
  }
}

/* ==========================================================================
   13. RENDERERS (HUD, Inventory, Lobby, Journals, Endings)
   ========================================================================== */

function renderPlayerIdentity() {
  const name = getPlayerName();
  dom.hudPlayerName.textContent = name;
  dom.settingsNameInput.value = name;
}

function renderHudBadges() {
  dom.questCountBadge.textContent = `${gameState.completedQuests.length}/${QUESTS.length}`;
  dom.clueCountBadge.textContent = String(gameState.discoveredClues.length);
  dom.achievementCountBadge.textContent = `${gameState.unlockedAchievements.length}/${ACHIEVEMENTS.length}`;
}

function renderAudioUi() {
  dom.soundToggleBtn.textContent = gameState.soundEnabled ? 'Sound: On' : 'Sound: Off';
  dom.soundToggleBtn.setAttribute('aria-pressed', String(!gameState.soundEnabled));
  dom.titleSoundBtn.textContent = gameState.soundEnabled ? 'Audio: On' : 'Audio: Off';
  dom.settingsVolumeSlider.value = String(gameState.volume);
  dom.settingsVolumeValue.textContent = `${gameState.volume}%`;

  if (window.HotelAudio) {
    window.HotelAudio.setMuted(!gameState.soundEnabled);
    window.HotelAudio.setVolume(gameState.volume / 100);
  }
}

function renderInventory(justCollectedKey = null) {
  dom.inventorySlots.forEach((slotEl) => {
    const key = slotEl.dataset.slot;
    const collected = Boolean(gameState.inventory[key]);
    const img = slotEl.querySelector('.artifact-slot__img');
    const nameEl = slotEl.querySelector('.artifact-slot__name');

    slotEl.classList.toggle('is-collected', collected);
    slotEl.classList.remove('is-just-collected');
    if (justCollectedKey === key) {
      void slotEl.offsetWidth;
      slotEl.classList.add('is-just-collected');
    }
    if (img) img.hidden = !collected;
    if (nameEl) nameEl.hidden = !collected;
  });
}

function renderLobbyState() {
  const r1Done = Boolean(gameState.inventory.key);
  const r2Done = Boolean(gameState.inventory.photograph);
  const r3Done = Boolean(gameState.inventory['clock-fragment']);
  const completedCount = getCollectedCount();

  // Dynamic Lobby world evolution based on completed rooms
  dom.scenes.lobby.dataset.completedCount = String(completedCount);
  dom.statusRoom01.hidden = !r1Done;
  dom.statusRoom02.hidden = !r2Done;
  dom.statusRoom03.hidden = !r3Done;

  dom.auraRoom01.classList.toggle('is-active', r1Done);
  dom.auraRoom02.classList.toggle('is-active', r2Done);
  dom.auraRoom03.classList.toggle('is-active', r3Done);

  // Reveal the folded Founder's letter on the marble floor after completing at least one room
  dom.lobbySlippedNote.hidden = completedCount === 0;

  // Environmental door labels & hints evolve naturally along the corridor
  dom.lobbyDoorRoom01.dataset.label = r1Done
    ? 'Room 01 — Quieted'
    : gameState.discoveredDoors['room-01']
      ? 'Room 01 — Inverted Gravity'
      : 'Tilted Mahogany Door';
  if (dom.corridorHintR1) {
    dom.corridorHintR1.textContent = r1Done ? 'Memory Recovered' : 'Ajar — Upward Draft';
  }

  dom.lobbyDoorRoom02.dataset.label = r2Done
    ? 'Room 02 — Quieted'
    : gameState.room02DoorUnlocked
      ? 'Room 02 — The Darkness'
      : gameState.discoveredDoors['room-02']
        ? 'Shadowed Door (Bolted)'
        : 'Shadowed Door';
  if (dom.corridorHintR2) {
    dom.corridorHintR2.textContent = r2Done
      ? 'Memory Recovered'
      : gameState.room02DoorUnlocked
        ? 'Unlatched — Cold Stillness'
        : 'Bolted — Cold Mist Beneath';
  }

  dom.lobbyDoorRoom03.dataset.label = r3Done
    ? 'Room 03 — Quieted'
    : gameState.room03DoorUnlocked
      ? 'Room 03 — Lost Time'
      : gameState.discoveredDoors['room-03']
        ? 'Brass-Latched Door (Sealed)'
        : 'Silent Brass-Latched Door';
  if (dom.corridorHintR3) {
    dom.corridorHintR3.textContent = r3Done
      ? 'Memory Recovered'
      : gameState.room03DoorUnlocked
        ? 'Catch Released — Faint Ticking'
        : 'Clock-Sealed — Silent Catch';
  }

  const unlocked = hasAllThreeArtifacts();
  dom.lobbyFinalDoor.classList.toggle('is-locked', !unlocked);
  dom.lobbyFinalDoor.classList.toggle('is-unlocked', unlocked);
  dom.lobbyFinalDoor.dataset.label = unlocked
    ? 'The Golden Doors (Unsealed)'
    : `Sealed Golden Door (${completedCount}/3)`;
  dom.finalDoorGlow.classList.toggle('is-unlocked', unlocked);

  if (dom.corridorCabinetHook2) {
    dom.corridorCabinetHook2.classList.toggle('has-key', !gameState.hasServiceKey);
  }
}

/**
 * Update the corridor progress bar & location label smoothly as the player walks along the hallway.
 */
function updateCorridorProgress() {
  if (!dom.corridorScroller) return;
  const maxX = dom.corridorScroller.scrollWidth - dom.corridorScroller.clientWidth;
  const p = maxX > 0 ? Math.max(0, Math.min(1, dom.corridorScroller.scrollLeft / maxX)) : 0;
  gameState.corridorDepth = p;

  dom.corridorDepthFill.style.width = `${Math.round(p * 100)}%`;

  if (p < 0.14) {
    dom.corridorDepthLabel.textContent = 'Corridor Entrance';
  } else if (p < 0.36) {
    dom.corridorDepthLabel.textContent = 'Concierge Alcove';
  } else if (p < 0.6) {
    dom.corridorDepthLabel.textContent = 'Door 01 — Left Wing';
  } else if (p < 0.84) {
    dom.corridorDepthLabel.textContent = 'Door 02 — Shadowed Hall';
  } else {
    dom.corridorDepthLabel.textContent = 'Door 03 — Far End';
  }
}

/**
 * Smoothly scroll the continuous corridor to center a specific bay index (0..4).
 */
function scrollCorridorToBay(bayIndex) {
  if (!dom.corridorScroller || !dom.corridorBays.length) return;
  const clamped = Math.max(0, Math.min(dom.corridorBays.length - 1, bayIndex));
  const bay = dom.corridorBays[clamped];
  const targetLeft = Math.max(
    0,
    bay.offsetLeft + bay.offsetWidth / 2 - dom.corridorScroller.clientWidth / 2
  );
  dom.corridorScroller.scrollTo({ left: targetLeft, behavior: 'smooth' });
}

function getNearestCorridorBayIndex() {
  if (!dom.corridorScroller || !dom.corridorBays.length) return 0;
  const viewCenter = dom.corridorScroller.scrollLeft + dom.corridorScroller.clientWidth / 2;
  let bestIdx = 0;
  let bestDist = Infinity;
  dom.corridorBays.forEach((bay, idx) => {
    const bayCenter = bay.offsetLeft + bay.offsetWidth / 2;
    const dist = Math.abs(bayCenter - viewCenter);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = idx;
    }
  });
  return bestIdx;
}

/**
 * Open the physical spread of 5 abandoned guest notes on the Reception Desk.
 */
function openReceptionNotesOverlay() {
  activeReceptionNoteId = null;
  dom.notesDeskSpread.hidden = false;
  dom.paperReader.hidden = true;
  renderReceptionNotesSpread();
  if (window.HotelAudio) window.HotelAudio.playEffect('pageTurn');
  openOverlay('reception-notes-overlay');
}

function renderReceptionNotesSpread() {
  const count = gameState.readReceptionNotes.length;
  dom.receptionNotesStatus.textContent =
    count === RECEPTION_GUEST_NOTES.length
      ? 'You have read all five abandoned notes left behind by previous guests. Each one is saved in your Clue Journal.'
      : `Abandoned registration cards and notes lie scattered across the mahogany desk (${count} of ${RECEPTION_GUEST_NOTES.length} inspected). Click any paper to read it.`;

  dom.paperScraps.forEach((btn) => {
    const noteId = btn.dataset.guestNote;
    const read = gameState.readReceptionNotes.includes(noteId);
    btn.classList.toggle('is-discovered', read);
    const mark = btn.querySelector('.paper-scrap__mark');
    if (mark) mark.hidden = !read;
  });
}

function inspectIndividualReceptionNote(noteId) {
  const note = RECEPTION_GUEST_NOTES.find((n) => n.id === noteId);
  if (!note) return;

  activeReceptionNoteId = note.id;
  if (!gameState.readReceptionNotes.includes(note.id)) {
    gameState.readReceptionNotes.push(note.id);
  }
  discoverClue(note.clueId);
  saveGameState();

  dom.notesDeskSpread.hidden = true;
  dom.paperReader.hidden = false;

  // Replay paper-lift transition
  dom.paperReaderSheet.style.animation = 'none';
  void dom.paperReaderSheet.offsetWidth;
  dom.paperReaderSheet.style.animation = '';

  dom.paperReaderMeta.textContent = note.meta;
  dom.paperReaderQuote.textContent = note.quote;
  dom.paperReaderSig.textContent = note.signature;

  if (window.HotelAudio) window.HotelAudio.playEffect('pageTurn');
  renderReceptionNotesSpread();
  setWhisper('Reception Note', `${note.title} saved to your Clue Journal.`);
}

/**
 * Open a distinct tactile close-up when approaching any of the three hotel doors.
 */
function openDoorCloseup(roomKey, triggerEl) {
  activeDoorInspectRoom = roomKey;
  activeDoorTriggerEl = triggerEl;
  gameState.discoveredDoors[roomKey] = true;
  renderLobbyState();
  saveGameState();

  dom.doorInspectCard.classList.remove(
    'is-door-gravity',
    'is-door-darkness',
    'is-door-time',
    'is-door-completed'
  );

  if (roomKey === 'room-01') {
    const done = Boolean(gameState.inventory.key);
    dom.doorInspectCard.classList.add('is-door-gravity');
    if (done) dom.doorInspectCard.classList.add('is-door-completed');
    dom.doorInspectEyebrow.textContent = 'Left Arched Door';
    dom.doorInspectTitle.textContent = 'Room 01 — Inverted Gravity';
    dom.doorCloseupPlaque.textContent = '01';
    dom.doorCloseupStatus.textContent = done ? 'Memory Recovered' : 'Ajar';
    dom.doorInspectDesc.textContent = done
      ? 'Warm amber light settles calmly around the doorframe. You recovered the brass key from within, though the door remains open if you wish to look back.'
      : 'Its brass numeral leans subtly toward the ceiling, and a quiet draft of dust drifts upward from beneath the threshold. The handle turns freely.';
    dom.doorInspectActionBtn.textContent = 'Turn Handle & Enter';
    dom.doorInspectActionBtn.disabled = false;
    if (window.HotelAudio) window.HotelAudio.playEffect('doorGravity');
  } else if (roomKey === 'room-02') {
    const done = Boolean(gameState.inventory.photograph);
    const unlocked = Boolean(gameState.room02DoorUnlocked);
    dom.doorInspectCard.classList.add('is-door-darkness');
    if (done) dom.doorInspectCard.classList.add('is-door-completed');
    dom.doorInspectEyebrow.textContent = 'Middle Arched Door';
    dom.doorInspectTitle.textContent = unlocked ? 'Room 02 — The Darkness' : 'The Shadowed Door';
    dom.doorCloseupPlaque.textContent = '02';

    if (unlocked) {
      dom.doorCloseupStatus.textContent = done ? 'Memory Recovered' : 'Unlatched';
      dom.doorInspectDesc.textContent = done
        ? 'Pale silver light softens the threshold where pitch darkness once pooled. You may still step back inside if you wish.'
        : 'The service bolt has slid back. Cold stillness breathes from the dark parlor beyond.';
      dom.doorInspectActionBtn.textContent = 'Turn Handle & Enter';
      dom.doorInspectActionBtn.disabled = false;
    } else if (gameState.hasServiceKey) {
      dom.doorCloseupStatus.textContent = 'Service Key Ready';
      dom.doorInspectDesc.textContent =
        'The tarnished Service Key II from the West Corridor fits cleanly into the shadowed keyhole.';
      dom.doorInspectActionBtn.textContent = 'Unlock with Service Key';
      dom.doorInspectActionBtn.disabled = false;
    } else {
      dom.doorCloseupStatus.textContent = 'Bolted';
      dom.doorInspectDesc.textContent =
        'Darkness pools beneath the door, and a service deadbolt holds it fast. Scratched beside the keyhole: "Tag II hangs in the Concierge Key Cabinet back along this corridor."';
      dom.doorInspectActionBtn.textContent = 'Locked — Needs Service Key';
      dom.doorInspectActionBtn.disabled = true;
    }
    if (window.HotelAudio) window.HotelAudio.playEffect(unlocked ? 'doorDarkness' : 'locked');
  } else if (roomKey === 'room-03') {
    const done = Boolean(gameState.inventory['clock-fragment']);
    const unlocked = Boolean(gameState.room03DoorUnlocked);
    dom.doorInspectCard.classList.add('is-door-time');
    if (done) dom.doorInspectCard.classList.add('is-door-completed');
    dom.doorInspectEyebrow.textContent = 'Right Arched Door';
    dom.doorInspectTitle.textContent = unlocked ? 'Room 03 — Lost Time' : 'Silent Brass-Latched Door';
    dom.doorCloseupPlaque.textContent = '03';

    if (unlocked) {
      dom.doorCloseupStatus.textContent = done ? 'Memory Recovered' : 'Catch Released';
      dom.doorInspectDesc.textContent = done
        ? 'A steady golden hush surrounds the wood now that the clocks inside have fallen silent.'
        : 'The lobby grandfather clock’s chime released the brass escapement catch. Dozens of faint ticks whisper from behind the wood.';
      dom.doorInspectActionBtn.textContent = 'Turn Handle & Enter';
      dom.doorInspectActionBtn.disabled = false;
    } else {
      dom.doorCloseupStatus.textContent = 'Clock-Sealed';
      dom.doorInspectDesc.textContent =
        'A tiny brass escapement locks the latch from within. Etched beneath the numeral: "Wake the motionless pendulum in the lobby to release this catch."';
      dom.doorInspectActionBtn.textContent = 'Locked — Wake Lobby Clock';
      dom.doorInspectActionBtn.disabled = true;
    }
    if (window.HotelAudio) window.HotelAudio.playEffect(unlocked ? 'doorTime' : 'locked');
  }

  openOverlay('door-inspect-overlay');
}

/**
 * Inspect the Final Golden Door at any time, reacting dynamically to collected items & clues.
 */
function openFinalDoorCloseup(triggerEl) {
  finalDoorTriggerEl = triggerEl;
  const hasKey = Boolean(gameState.inventory.key);
  const hasPhoto = Boolean(gameState.inventory.photograph);
  const hasClock = Boolean(gameState.inventory['clock-fragment']);
  const count = getCollectedCount();

  dom.socketKey.classList.toggle('is-answered', hasKey);
  dom.socketPhoto.classList.toggle('is-answered', hasPhoto);
  dom.socketClock.classList.toggle('is-answered', hasClock);

  dom.socketKeyState.textContent = hasKey ? 'Brass Key Resonates' : 'Missing';
  dom.socketPhotoState.textContent = hasPhoto ? 'Photograph Resonates' : 'Missing';
  dom.socketClockState.textContent = hasClock ? 'Clock Fragment Resonates' : 'Missing';

  if (count === 0) {
    dom.finalDoorDesc.textContent =
      'The lock refuses to turn. Three memories are missing—three recessed gilded sockets wait silently along the seam.';
    if (window.HotelAudio) window.HotelAudio.playEffect('locked');
  } else if (count === 1) {
    dom.finalDoorDesc.textContent =
      'One gilded socket warms in answer to the memory you carry, yet the heavy double bolt refuses to yield until the remaining two rooms give up their secrets.';
    if (window.HotelAudio) window.HotelAudio.playEffect('locked');
  } else if (count === 2) {
    const missingLabel = !hasKey
      ? 'the weight held in Room 01'
      : !hasPhoto
        ? 'the shadow hidden in Room 02'
        : 'the stopped hour of Room 03';
    dom.finalDoorDesc.textContent =
      `Two golden sockets glow steadily against the carved brass. Only one memory remains unanswered: ${missingLabel}.`;
    if (window.HotelAudio) window.HotelAudio.playEffect('locked');
  } else {
    dom.finalDoorDesc.textContent =
      'All three gilded sockets glow with warm candlelight. The brass key, faded photograph, and clock fragment answer the seal in unison—the Archive awaits.';
    if (window.HotelAudio) window.HotelAudio.playEffect('finalDoor');
  }

  dom.finalDoorEnterBtn.hidden = count < 3;
  openOverlay('final-door-overlay');
}

/**
 * West Corridor Concierge Key Cabinet holding Service Key II for the Shadowed Door.
 */
function openKeyCabinetOverlay() {
  const taken = Boolean(gameState.hasServiceKey);
  dom.takeServiceKeyBtn.classList.toggle('is-taken', taken);
  dom.takeServiceKeyBtn.disabled = taken;
  dom.serviceKeyLabel.textContent = taken ? 'Taken' : 'Take Service Key';
  dom.keyCabinetDesc.textContent = taken
    ? 'All three velvet hooks stand empty now. Service Key II rests in your pocket for the shadowed middle door in the lobby.'
    : 'Rows of empty brass hooks line the dark velvet board. Only one tarnished service tag still hangs quietly beneath hook II.';
  if (window.HotelAudio) window.HotelAudio.playEffect('discover');
  openOverlay('key-cabinet-overlay');
}

function renderQuestJournal() {
  const percent = Math.round((gameState.completedQuests.length / QUESTS.length) * 100);
  dom.questProgressBar.style.width = `${percent}%`;
  dom.questList.innerHTML = '';

  QUESTS.forEach((q) => {
    const done = gameState.completedQuests.includes(q.id);
    const li = document.createElement('li');
    li.className = `quest-item${done ? ' is-completed' : ''}`;
    li.innerHTML =
      `<span class="quest-item__mark">${done ? 'X' : ''}</span>` +
      `<span class="quest-item__label">${escapeHtml(q.label)}</span>` +
      `<span class="quest-item__status">${done ? 'Completed' : 'Active'}</span>`;
    dom.questList.appendChild(li);
  });
}

function renderClueJournal() {
  dom.clueList.innerHTML = '';
  CLUES_CATALOG.forEach((clue) => {
    const discovered = gameState.discoveredClues.includes(clue.id);
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `clue-entry-btn${discovered ? '' : ' is-undiscovered'}${selectedClueId === clue.id ? ' is-selected' : ''}`;
    btn.disabled = !discovered;
    btn.innerHTML =
      `<span class="clue-entry-btn__title">${discovered ? escapeHtml(clue.title) : 'Undiscovered Finding'}</span>` +
      `<span class="clue-entry-btn__meta">${escapeHtml(clue.room)} — ${discovered ? 'Discovered' : 'Hidden'}</span>`;
    if (discovered) {
      btn.addEventListener('click', () => {
        selectedClueId = clue.id;
        renderClueJournal();
      });
    }
    li.appendChild(btn);
    dom.clueList.appendChild(li);
  });

  const shown =
    CLUES_CATALOG.find((c) => c.id === selectedClueId && gameState.discoveredClues.includes(c.id)) ||
    CLUES_CATALOG.find((c) => gameState.discoveredClues.includes(c.id));

  if (shown) {
    selectedClueId = shown.id;
    dom.clueDetailRoom.textContent = `${shown.room} — Discovered`;
    dom.clueDetailTitle.textContent = shown.title;
    dom.clueDetailText.textContent = shown.text;
  } else {
    dom.clueDetailRoom.textContent = 'Clue Archive';
    dom.clueDetailTitle.textContent = 'No Findings Yet';
    dom.clueDetailText.textContent = 'Open the guestbook, inspect furniture, and uncover hidden notes to record findings here.';
  }
}

function renderAchievementsModal() {
  dom.achievementsSummaryText.textContent = `${gameState.unlockedAchievements.length} of ${ACHIEVEMENTS.length} achievements unlocked.`;
  dom.achievementGrid.innerHTML = '';
  ACHIEVEMENTS.forEach((ach) => {
    const unlocked = gameState.unlockedAchievements.includes(ach.id);
    const card = document.createElement('div');
    card.className = `achievement-card ${unlocked ? 'is-unlocked' : 'is-locked'}`;
    card.innerHTML =
      `<span class="achievement-card__status">${unlocked ? 'Unlocked' : 'Locked'}</span>` +
      `<strong class="achievement-card__title">${escapeHtml(ach.title)}</strong>` +
      `<span class="achievement-card__desc">${escapeHtml(ach.description)}</span>`;
    dom.achievementGrid.appendChild(card);
  });
}

function renderEndingScene() {
  const ending = ENDINGS[gameState.endingKey] || ENDINGS.morning;
  const el = dom.scenes.ending;
  el.classList.remove('is-ending-morning', 'is-ending-stay');
  el.classList.add(ending.sceneClass);

  dom.endingBgImg.src = ending.image;
  dom.endingEyebrow.textContent = ending.eyebrow;
  dom.endingTitle.textContent = ending.title;
  dom.endingGuestLine.textContent = `Guest Record: ${getPlayerName()}`;

  dom.endingLines.innerHTML = '';
  ending.lines.forEach((line, i) => {
    const p = document.createElement('p');
    p.textContent = line;
    p.style.animationDelay = `${i * 150}ms`;
    dom.endingLines.appendChild(p);
  });

  dom.endingSummary.textContent =
    `Stay Summary — Findings: ${gameState.discoveredClues.length}/${CLUES_CATALOG.length}  |  ` +
    `Quests: ${gameState.completedQuests.length}/${QUESTS.length}  |  ` +
    `Achievements: ${gameState.unlockedAchievements.length}/${ACHIEVEMENTS.length}`;
}

function chooseEnding(endingKey) {
  const ending = ENDINGS[endingKey];
  if (!ending) return;

  closeAllOverlaysAndModals();
  gameState.endingKey = endingKey;
  completeQuest('final-choice');
  unlockAchievement(ending.achievementId);

  if (window.HotelAudio) window.HotelAudio.playEffect(ending.sound);
  saveGameState();
  activateScene('ending');
}

/* ==========================================================================
   14. OVERLAYS, MODALS & RESTART
   ========================================================================== */

function openOverlay(id) {
  const el = document.getElementById(id);
  if (el) {
    dom.cursorWhisper.classList.remove('is-visible');
    el.hidden = false;
  }
}

function closeOverlay(id) {
  const el = document.getElementById(id);
  if (el) el.hidden = true;
}

function openModal(id) {
  if (id === 'quests-modal') renderQuestJournal();
  if (id === 'clues-modal') renderClueJournal();
  if (id === 'achievements-modal') renderAchievementsModal();
  if (id === 'settings-modal') {
    renderPlayerIdentity();
    renderAudioUi();
  }
  openOverlay(id);
}

function closeAllOverlaysAndModals() {
  document.querySelectorAll('.inspect-overlay, .modal-backdrop').forEach((el) => {
    el.hidden = true;
  });
}

function performFullRestart() {
  closeAllOverlaysAndModals();
  const previousName = gameState.playerName;
  const keepSound = gameState.soundEnabled;
  const keepVolume = gameState.volume;

  if (window.HotelAudio) window.HotelAudio.stopAmbience();

  gameState = createDefaultState();
  gameState.soundEnabled = keepSound;
  gameState.volume = keepVolume;
  selectedClueId = null;

  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    // Ignore
  }

  document.querySelectorAll('.world-hotspot.is-inspected').forEach((el) => {
    el.classList.remove('is-inspected');
  });

  isRevisitingOpening = false;
  dom.lobbyIntroVeil.hidden = true;
  dom.playerNameInput.value = previousName;
  activateScene('forest');
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ==========================================================================
   15. EVENT LISTENERS
   ========================================================================== */

function bindEvents() {
  // Unlock Howler audio cleanly on first user interaction
  const unlockAudioOnce = () => {
    if (window.HotelAudio) {
      window.HotelAudio.initAudio();
      const key =
        gameState.scene === 'room-03' && gameState.room03Solved
          ? 'room-03-frozen'
          : SCENES[gameState.scene]?.ambience;
      if (key) window.HotelAudio.setAmbience(key);
    }
  };
  document.addEventListener('pointerdown', unlockAudioOnce, { once: true });
  document.addEventListener('keydown', unlockAudioOnce, { once: true });

  // Global pointer tracking for subtle camera parallax + diegetic hover whisper
  document.addEventListener('pointermove', (e) => {
    updateCameraParallax(e.clientX, e.clientY);
    updateCursorWhisper(e.clientX, e.clientY, e.target);

    if (drawerDragging) {
      const delta = Math.max(0, Math.min(220, e.clientY - drawerStartY));
      drawerPullPx = delta;
      applyDrawerVisualState();
      if (drawerPullPx >= 175) {
        drawerDragging = false;
        dom.drawerFront.classList.remove('is-dragging');
        finishOpeningDrawer();
      }
    }

    if (activeClockDragHand) {
      updateClockHandFromPointer(e.clientX, e.clientY);
    }
  });

  document.addEventListener('pointerup', () => {
    if (drawerDragging) {
      drawerDragging = false;
      dom.drawerFront.classList.remove('is-dragging');
      if (drawerPullPx >= 110) {
        finishOpeningDrawer();
      } else {
        drawerPullPx = 0;
        applyDrawerVisualState();
      }
    }
    activeClockDragHand = null;
  });

  // Name entry form -> starts continuous scroll approach
  dom.nameForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const entered = dom.playerNameInput.value.trim();
    if (!entered) {
      dom.nameErrorMsg.hidden = false;
      dom.playerNameInput.focus();
      return;
    }
    dom.nameErrorMsg.hidden = true;

    const keepSound = gameState.soundEnabled;
    const keepVolume = gameState.volume;
    gameState = createDefaultState();
    gameState.playerName = entered;
    gameState.soundEnabled = keepSound;
    gameState.volume = keepVolume;
    saveGameState();

    if (window.HotelAudio) {
      window.HotelAudio.initAudio();
      window.HotelAudio.setAmbience('forest');
      window.HotelAudio.playEffect('discover');
    }

    isRevisitingOpening = false;
    startForestStory();
  });

  dom.useCanonicalNameBtn.addEventListener('click', () => {
    dom.playerNameInput.value = 'Mara Vale';
    dom.nameErrorMsg.hidden = true;
    dom.playerNameInput.focus();
  });

  dom.playerNameInput.addEventListener('input', () => {
    if (dom.playerNameInput.value.trim()) dom.nameErrorMsg.hidden = true;
  });

  dom.continueStayBtn.addEventListener('click', () => {
    if (!gameState.hasEnteredHotel) return;
    isRevisitingOpening = false;
    const resume = ['forest', 'hotel-exterior', 'entrance'].includes(gameState.scene)
      ? 'lobby'
      : gameState.scene;
    activateScene(resume);
  });

  // Interactive 4-Scene Opening controls (Forest -> Hotel -> Entrance -> Lobby Intro)
  dom.forestNextBtn.addEventListener('click', advanceForestNarrative);
  dom.forestProceedBtn.addEventListener('click', proceedToHotelExterior);
  dom.hotelNextBtn.addEventListener('click', advanceHotelExteriorNarrative);
  dom.hotelProceedBtn.addEventListener('click', proceedToHotelEntrance);
  dom.entranceNextBtn.addEventListener('click', advanceEntranceNarrative);
  dom.entranceEnterBtn.addEventListener('click', enterHotelThroughMainDoors);

  dom.lobbyIntroNextBtn.addEventListener('click', advanceLobbyIntro);
  dom.lobbyIntroSkipBtn.addEventListener('click', finishLobbyIntro);

  dom.forestReturnStayBtn.addEventListener('click', exitRevisitToStay);
  dom.hotelReturnStayBtn.addEventListener('click', exitRevisitToStay);
  dom.entranceReturnStayBtn.addEventListener('click', exitRevisitToStay);

  document.querySelectorAll('[data-opening-inspect]').forEach((btn) => {
    btn.addEventListener('click', () => {
      handleOpeningHotspotClick(btn.dataset.openingInspect);
    });
  });

  if (dom.revisitOpeningBtn) {
    dom.revisitOpeningBtn.addEventListener('click', revisitOpeningSequence);
  }

  // Connected room door navigation
  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      travelThroughDoor(btn.dataset.nav, btn.dataset.doorPlaque || 'CORRIDOR', btn, false);
    });
  });

  // World environmental hotspots
  document.querySelectorAll('[data-inspect]').forEach((btn) => {
    btn.addEventListener('click', () => {
      handleWorldInspect(btn.dataset.inspect, btn);
    });
  });

  // Room 01 Armchair cushion & counterweight lever
  dom.velvetCushionBtn.addEventListener('click', () => {
    gameState.room01CushionLifted = true;
    dom.velvetCushionBtn.classList.add('is-lifted');
    discoverClue('clue-counterweight');
    if (window.HotelAudio) window.HotelAudio.playEffect('pageTurn');
    saveGameState();
  });

  dom.counterweightLeverBtn.addEventListener('click', () => {
    if (gameState.room01CounterweightReleased) return;
    gameState.room01CounterweightReleased = true;
    completeQuest('room01-secret');
    discoverClue('clue-counterweight');
    dom.counterweightLeverBtn.classList.add('is-released');
    dom.counterweightLeverBtn.setAttribute('aria-pressed', 'true');
    dom.counterweightStateLabel.textContent = 'Released';
    if (window.HotelAudio) window.HotelAudio.playEffect('latch');
    setWhisper('Counterweight Released', 'Somewhere overhead, a heavy wooden latch disengages inside the ceiling cabinet.');
    saveGameState();
  });

  // Room 01 Physical Sliding Drawer (Drag downward OR Click to pull)
  dom.drawerHandleBtn.addEventListener('pointerdown', (e) => {
    if (!gameState.room01CounterweightReleased) {
      if (window.HotelAudio) window.HotelAudio.playEffect('locked');
      dom.drawerFront.classList.remove('is-jammed');
      void dom.drawerFront.offsetWidth;
      dom.drawerFront.classList.add('is-jammed');
      return;
    }
    if (gameState.room01DrawerOpened) return;
    drawerDragging = true;
    drawerStartY = e.clientY - drawerPullPx;
    dom.drawerFront.classList.add('is-dragging');
  });

  dom.drawerHandleBtn.addEventListener('click', () => {
    if (!gameState.room01CounterweightReleased) return;
    if (!gameState.room01DrawerOpened && drawerPullPx < 40) {
      finishOpeningDrawer();
    }
  });

  dom.drawerKeyBtn.addEventListener('click', () => {
    collectArtifact('key');
  });

  // Room 02 Flashlight (mouse + touch) & loosened photograph
  const room02 = dom.scenes['room-02'];
  room02.addEventListener('pointermove', (e) => updateFlashlight(e.clientX, e.clientY));
  room02.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches && e.touches[0]) updateFlashlight(e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: true }
  );
  room02.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches && e.touches[0]) updateFlashlight(e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: true }
  );

  dom.mirrorSlippedPhoto.addEventListener('click', () => openPhotoOverlay(false));

  // Tactile 3D Photograph controls
  dom.photoZoomBtn.addEventListener('click', () => {
    photoZoomed = !photoZoomed;
    applyPhotoTransform();
    if (photoZoomed && !photoFlipped) {
      dom.photoInspectCaption.textContent = 'A single upper tower window glows warmly in the dark facade.';
    }
  });

  dom.photoRotateBtn.addEventListener('click', () => {
    photoRotation = (photoRotation + 90) % 360;
    applyPhotoTransform();
  });

  dom.photoFlipBtn.addEventListener('click', () => {
    photoFlipped = !photoFlipped;
    applyPhotoTransform();
    if (window.HotelAudio) window.HotelAudio.playEffect('pageTurn');
    if (photoFlipped) {
      gameState.room02PhotoFlipped = true;
      discoverClue('clue-photo-reverse');
      dom.photoInspectCaption.textContent = 'Faded ink on the back reads: "03:00 — When the clock strikes three, the glass remembers."';
      saveGameState();
    }
  });

  dom.photoCollectBtn.addEventListener('click', () => collectArtifact('photograph'));

  // Room 03 Interactive Draggable Clock Hands
  dom.interactiveClockSvg.querySelectorAll('[data-hand]').forEach((knob) => {
    knob.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      activeClockDragHand = knob.dataset.hand;
    });
  });

  dom.clockHourPrev.addEventListener('click', () => {
    gameState.room03HourHand = (gameState.room03HourHand + 11) % 12;
    if (window.HotelAudio) window.HotelAudio.playEffect('clockTick');
    renderInteractiveClock();
  });
  dom.clockHourNext.addEventListener('click', () => {
    gameState.room03HourHand = (gameState.room03HourHand + 1) % 12;
    if (window.HotelAudio) window.HotelAudio.playEffect('clockTick');
    renderInteractiveClock();
  });
  dom.clockMinPrev.addEventListener('click', () => {
    gameState.room03MinuteHand = (gameState.room03MinuteHand + 55) % 60;
    if (window.HotelAudio) window.HotelAudio.playEffect('clockTick');
    renderInteractiveClock();
  });
  dom.clockMinNext.addEventListener('click', () => {
    gameState.room03MinuteHand = (gameState.room03MinuteHand + 5) % 60;
    if (window.HotelAudio) window.HotelAudio.playEffect('clockTick');
    renderInteractiveClock();
  });

  dom.clockEngageStud.addEventListener('click', evaluateClockMechanism);
  dom.clockEngageBtn.addEventListener('click', evaluateClockMechanism);

  dom.domeArtifactBtn.addEventListener('click', () => openArtifactOverlay('clock-fragment', true));
  dom.artifactCollectBtn.addEventListener('click', () => {
    if (pendingArtifactKey) {
      collectArtifact(pendingArtifactKey);
      pendingArtifactKey = null;
    }
  });

  // Physical Guestbook page turning (buttons, edges, horizontal pointer drag)
  dom.bookPrevBtn.addEventListener('click', () => turnBookPage(-1));
  dom.bookNextBtn.addEventListener('click', () => turnBookPage(1));
  dom.bookPrevEdge.addEventListener('click', () => turnBookPage(-1));
  dom.bookNextEdge.addEventListener('click', () => turnBookPage(1));

  dom.physicalBook.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    bookDragStartX = e.clientX;
  });
  dom.physicalBook.addEventListener('pointerup', (e) => {
    if (bookDragStartX === null) return;
    const dx = e.clientX - bookDragStartX;
    bookDragStartX = null;
    if (dx < -48) turnBookPage(1);
    if (dx > 48) turnBookPage(-1);
  });

  // Final room table button
  dom.finalReadBookBtn.addEventListener('click', () => openGuestbook('final'));

  // Tactile Door Close-Up Action (Unlock or Turn Handle & Enter)
  const handleDoorInspectPrimaryAction = () => {
    if (!activeDoorInspectRoom) return;

    if (activeDoorInspectRoom === 'room-02' && !gameState.room02DoorUnlocked) {
      if (!gameState.hasServiceKey) return;
      gameState.room02DoorUnlocked = true;
      if (window.HotelAudio) window.HotelAudio.playEffect('latch');
      renderLobbyState();
      saveGameState();
      openDoorCloseup('room-02', activeDoorTriggerEl);
      setWhisper('Shadowed Door', 'The service bolt slides back cleanly. Turn the handle to step inside.');
      return;
    }

    const plaques = { 'room-01': 'ROOM 01', 'room-02': 'ROOM 02', 'room-03': 'ROOM 03' };
    const target = activeDoorInspectRoom;
    const btn = activeDoorTriggerEl;
    updateCorridorProgress();
    saveGameState();
    closeOverlay('door-inspect-overlay');
    travelThroughDoor(target, plaques[target] || 'CORRIDOR', btn, false);
  };

  dom.doorInspectActionBtn.addEventListener('click', handleDoorInspectPrimaryAction);
  document.getElementById('door-closeup-visual').addEventListener('click', () => {
    if (!dom.doorInspectActionBtn.disabled) handleDoorInspectPrimaryAction();
  });

  // Continuous Scrollable Main Corridor (wheel -> smooth horizontal walk + drag-to-scroll + bay buttons)
  let corridorDragActive = false;
  let corridorDragStartX = 0;
  let corridorDragStartScroll = 0;

  dom.corridorScroller.addEventListener('scroll', updateCorridorProgress, { passive: true });

  dom.corridorScroller.addEventListener(
    'wheel',
    (e) => {
      const anyOpen = Array.from(document.querySelectorAll('.inspect-overlay, .modal-backdrop')).some(
        (el) => !el.hidden
      );
      if (anyOpen) return;
      // Convert vertical wheel/trackpad scroll naturally into walking deeper along the corridor
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        dom.corridorScroller.scrollLeft += e.deltaY * 1.25;
      }
    },
    { passive: false }
  );

  dom.corridorScroller.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    corridorDragActive = true;
    corridorDragStartX = e.clientX;
    corridorDragStartScroll = dom.corridorScroller.scrollLeft;
  });

  document.addEventListener('pointermove', (e) => {
    if (!corridorDragActive) return;
    dom.corridorScroller.scrollLeft = corridorDragStartScroll - (e.clientX - corridorDragStartX);
  });

  document.addEventListener('pointerup', () => {
    corridorDragActive = false;
  });

  dom.corridorStepFwdBtn.addEventListener('click', () => {
    scrollCorridorToBay(getNearestCorridorBayIndex() + 1);
  });

  dom.corridorStepBackBtn.addEventListener('click', () => {
    scrollCorridorToBay(getNearestCorridorBayIndex() - 1);
  });

  // Reception Desk Previous Guests' Paper Notes
  dom.paperScraps.forEach((btn) => {
    btn.addEventListener('click', () => {
      inspectIndividualReceptionNote(btn.dataset.guestNote);
    });
  });

  dom.paperReaderBackBtn.addEventListener('click', () => {
    dom.paperReader.hidden = true;
    dom.notesDeskSpread.hidden = false;
    if (window.HotelAudio) window.HotelAudio.playEffect('pageTurn');
    renderReceptionNotesSpread();
  });

  dom.paperReaderNextBtn.addEventListener('click', () => {
    const currentIdx = RECEPTION_GUEST_NOTES.findIndex((n) => n.id === activeReceptionNoteId);
    const nextNote = RECEPTION_GUEST_NOTES[(currentIdx + 1) % RECEPTION_GUEST_NOTES.length];
    inspectIndividualReceptionNote(nextNote.id);
  });

  // Final Golden Door 3-Socket Entry
  dom.finalDoorEnterBtn.addEventListener('click', () => {
    if (!hasAllThreeArtifacts()) return;
    closeOverlay('final-door-overlay');
    completeQuest('unlock-final-door');
    unlockAchievement('final-guest');
    travelThroughDoor('final-record', 'THE ARCHIVE', finalDoorTriggerEl, true);
  });

  // Corridor Service Key Pickup
  dom.takeServiceKeyBtn.addEventListener('click', () => {
    if (gameState.hasServiceKey) return;
    gameState.hasServiceKey = true;
    discoverClue('clue-service-key');
    if (window.HotelAudio) window.HotelAudio.playEffect('latch');
    renderLobbyState();
    saveGameState();
    openKeyCabinetOverlay();
    setWhisper('Service Key II', 'You slip the tarnished concierge key into your pocket. It fits the shadowed door further down the corridor.');
  });

  // Inventory inspection clicks (Photograph opens 3D zoom/rotate/flip view!)
  dom.inventorySlots.forEach((slot) => {
    slot.addEventListener('click', () => {
      const key = slot.dataset.slot;
      if (!gameState.inventory[key]) {
        setWhisper('Inventory', `Empty slot. Search ${ITEMS[key].origin} to recover this memory.`);
        return;
      }
      if (key === 'photograph') {
        openPhotoOverlay(true);
      } else {
        openArtifactOverlay(key, false);
      }
    });
  });

  // Top HUD controls
  dom.senseToggleBtn.addEventListener('click', () => {
    isSensing = !isSensing;
    dom.viewport.classList.toggle('is-sensing', isSensing);
    dom.senseToggleBtn.classList.toggle('is-active', isSensing);
  });

  dom.openQuestsBtn.addEventListener('click', () => openModal('quests-modal'));
  dom.openCluesBtn.addEventListener('click', () => openModal('clues-modal'));
  dom.openAchievementsBtn.addEventListener('click', () => openModal('achievements-modal'));
  dom.openSettingsBtn.addEventListener('click', () => openModal('settings-modal'));

  const toggleSound = () => {
    gameState.soundEnabled = !gameState.soundEnabled;
    renderAudioUi();
    if (gameState.soundEnabled && window.HotelAudio) {
      window.HotelAudio.playEffect('discover');
    }
    saveGameState();
  };
  dom.soundToggleBtn.addEventListener('click', toggleSound);
  dom.titleSoundBtn.addEventListener('click', toggleSound);

  // Settings & Endings
  dom.settingsVolumeSlider.addEventListener('input', (e) => {
    gameState.volume = Number(e.target.value);
    if (gameState.volume > 0 && !gameState.soundEnabled) gameState.soundEnabled = true;
    renderAudioUi();
    saveGameState();
  });

  dom.settingsSaveNameBtn.addEventListener('click', () => {
    const updated = dom.settingsNameInput.value.trim();
    if (!updated) return;
    gameState.playerName = updated;
    renderPlayerIdentity();
    if (gameState.scene === 'ending') renderEndingScene();
    saveGameState();
    setWhisper('Registry Updated', `The hotel ledger now remembers you as ${updated}.`);
  });

  dom.settingsHintBtn.addEventListener('click', () => {
    dom.settingsHintBox.textContent = SCENES[gameState.scene]?.hint || 'Explore closely.';
    dom.settingsHintBox.hidden = false;
  });

  dom.openRestartConfirmBtn.addEventListener('click', () => {
    closeOverlay('settings-modal');
    openModal('restart-modal');
  });
  dom.endingRestartBtn.addEventListener('click', () => openModal('restart-modal'));
  dom.endingAchievementsBtn.addEventListener('click', () => openModal('achievements-modal'));
  dom.confirmRestartBtn.addEventListener('click', performFullRestart);

  // Generic close buttons & backdrop click
  document.querySelectorAll('[data-close-overlay]').forEach((btn) => {
    btn.addEventListener('click', () => closeOverlay(btn.dataset.closeOverlay));
  });
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeOverlay(btn.dataset.closeModal));
  });
  document.querySelectorAll('.inspect-overlay, .modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.hidden = true;
    });
  });

  // Keyboard support (Esc closes overlays, Tab toggles Sense, Arrows turn book or move flashlight)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllOverlaysAndModals();
      return;
    }

    if (e.key === 'Tab' && !['forest', 'hotel-exterior', 'entrance', 'ending'].includes(gameState.scene)) {
      const anyOpen = Array.from(document.querySelectorAll('.inspect-overlay, .modal-backdrop')).some(
        (el) => !el.hidden
      );
      if (!anyOpen) {
        e.preventDefault();
        isSensing = !isSensing;
        dom.viewport.classList.toggle('is-sensing', isSensing);
        dom.senseToggleBtn.classList.toggle('is-active', isSensing);
      }
      return;
    }

    // Book arrow navigation
    if (!document.getElementById('guestbook-overlay').hidden) {
      if (e.key === 'ArrowRight') turnBookPage(1);
      if (e.key === 'ArrowLeft') turnBookPage(-1);
      return;
    }

    // Keyboard walk along the Main Corridor (ArrowRight/Down = deeper, ArrowLeft/Up = back)
    if (gameState.scene === 'corridor') {
      const anyOpen = Array.from(document.querySelectorAll('.inspect-overlay, .modal-backdrop')).some(
        (el) => !el.hidden
      );
      if (!anyOpen) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          dom.corridorScroller.scrollBy({ left: 320, behavior: 'smooth' });
          return;
        }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          dom.corridorScroller.scrollBy({ left: -320, behavior: 'smooth' });
          return;
        }
      }
    }

    // Keyboard flashlight fallback in Room 02
    if (gameState.scene === 'room-02') {
      const step = 6;
      let moved = false;
      if (e.key === 'ArrowLeft') { keyboardLightX = Math.max(5, keyboardLightX - step); moved = true; }
      if (e.key === 'ArrowRight') { keyboardLightX = Math.min(95, keyboardLightX + step); moved = true; }
      if (e.key === 'ArrowUp') { keyboardLightY = Math.max(8, keyboardLightY - step); moved = true; }
      if (e.key === 'ArrowDown') { keyboardLightY = Math.min(92, keyboardLightY + step); moved = true; }
      if (moved) {
        e.preventDefault();
        const rect = dom.scenes['room-02'].getBoundingClientRect();
        updateFlashlight(
          rect.left + (rect.width * keyboardLightX) / 100,
          rect.top + (rect.height * keyboardLightY) / 100
        );
      }
    }
  });
}

/* ==========================================================================
   16. INITIALIZATION
   ========================================================================== */

function initGame() {
  cacheDom();
  createDustParticles();
  bindEvents();

  gameState.inspectedObjects.forEach((id) => {
    const el = document.querySelector(`[data-inspect="${id}"]`);
    if (el) el.classList.add('is-inspected');
  });

  renderPlayerIdentity();
  renderAudioUi();
  renderInventory();
  renderHudBadges();
  renderLobbyState();
  renderRoom02State();
  renderRoom03State();
  renderInteractiveClock();

  if (
    gameState.hasEnteredHotel &&
    gameState.scene &&
    !['forest', 'hotel-exterior', 'entrance'].includes(gameState.scene)
  ) {
    activateScene(gameState.scene);
  } else {
    activateScene('forest');
  }
}

document.addEventListener('DOMContentLoaded', initGame);
