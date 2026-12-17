# HOTEL NOWHERE — Student Technical Guide

This guide documents the redesigned **HOTEL NOWHERE** exploration adventure built with **HTML5**, **CSS3**, **Vanilla JavaScript (ES6+)**, and **Howler.js**. Every section points directly to the actual files, functions, variables, and CSS rules inside the project so you can open them in VS Code and explain them clearly.

---

## 1. Project Folder Structure

```text
HOTEL-NOWHERE/
├── index.html            # Continuous hotel world, tactile close-up overlays, HUD, journals
├── style.css             # Cinematic parallax, 3D doors, physical book, drawer, clock & responsive CSS
├── script.js             # Scroll approach, 3D door passage, physical object puzzles, state & localStorage
├── audio.js              # Howler.js room ambience and Foley SFX (page turn, drawer, doors, gears)
├── PROJECT.md            # Original design plan
├── AGENTS.md             # Visual and technical project rules
├── STUDENT-GUIDE.md      # This technical reference guide
├── PRESENTATION-QA.md    # Likely instructor questions and student answers
├── images/               # All 10 supplied illustrations
└── videos/               # Reserved media folder
```

---

## 2. HTML5 Structure (`index.html`)

`index.html` builds one continuous full-screen viewport (`#game-viewport`) with three layers:

1. **Connected Hotel World (`<main id="game-stage">`):**
   - `#scene-approach`: Full-screen arrival gate (`#arrival-gate` + `#name-entry-form`) followed by a scrollable approach track (`#approach-scroll-track`) driving the exterior camera (`#approach-exterior-layer`), physical 3D double doors (`#approach-portal`), and lobby preview (`#approach-lobby-preview`).
   - `#scene-lobby`, `#scene-corridor`, `#scene-room-01`, `#scene-room-02`, `#scene-room-03`, `#scene-final-record`: Each space sits inside a `.camera-rig` wrapper for smooth mouse parallax and directional door zoom, with integrated `.world-hotspot` regions mapped directly onto the painted architecture and a physical `.room-exit-door` to walk back to the Lobby.
   - `#scene-ending`: Dedicated epilogue scene displaying **THE EMPTY MORNING** or **THE LAST GUEST**.
2. **Connected Corridor & Door Transition (`#door-passage`):**
   - Renders a 3D framed mahogany or golden hotel door (`#passage-door-leaf`) with an engraved brass plaque (`#passage-plaque`) that physically swings open when moving between the lobby and rooms.
3. **Physical Tactile Object Overlays (`.inspect-overlay`):**
   - `#guestbook-overlay`: Two-page leather-bound open book (`#physical-book`) with left/right parchment pages, clickable page edges (`.book-edge-hit`), and an animated 3D turning leaf (`#book-turn-leaf`).
   - `#armchair-overlay`: Interactive burgundy velvet cushion (`#velvet-cushion-btn`) hiding a torn note and brass counterweight lever (`#counterweight-lever-btn`).
   - `#drawer-overlay`: Physical wooden drawer (`#drawer-front`, `#drawer-handle-btn`) that slides downward on drag or pull to reveal `images/key.png`.
   - `#photo-overlay`: 3D flippable, zoomable, rotatable Polaroid (`#photo-card-3d`) showing `images/photograph.png` on the front and a handwritten `03:00` note on the reverse.
   - `#clock-overlay`: Interactive Roman-numeral SVG clock (`#interactive-clock-svg`) with draggable Hour and Minute hand knobs (`[data-hand]`) and a central escapement release stud (`#clock-engage-stud`).
   - `#door-inspect-overlay`, `#final-door-overlay`, `#key-cabinet-overlay`: Tactile close-ups for approaching each mysterious hotel door individually, inspecting the Final Golden Door's 3 reactive memory sockets, and taking Service Key II from the West Corridor cabinet.
   - `#note-overlay` and `#artifact-overlay`: Aged parchment slips and framed artifact close-ups.
4. **Minimal HUD & Journals:**
   - `#hud-top` (guest name, current room, Sense glint toggle, Quests, Clues, Log, Sound, Menu), `#hud-bottom` (quiet whisper subtitle + 3-slot artifact tray), and modals (`#quests-modal`, `#clues-modal`, `#achievements-modal`, `#settings-modal`, `#restart-modal`).

---

## 3. CSS3 Visual Effects (`style.css`)

- **Color & Font Tokens (`:root`):** Deep Burgundy (`#4A101D`), Antique Gold (`#C2A46D`), Midnight Black (`#171519`), Warm Ivory (`#E8DDC8`), parchment tones, `Cormorant Garamond`, and `DM Sans`.
- **3D Perspective & Transitions:**
  - `.approach-portal` & `.door-passage__frame`: Use `perspective` and `transform-style: preserve-3d` with `rotateY(...)` to swing entrance and corridor doors smoothly open.
  - `.physical-book` & `.book-turn-leaf`: Uses `@keyframes pageFlipNext` / `pageFlipPrev` (`rotateY`) for authentic page turns.
  - `.photo-card-3d`: Uses `transform-style: preserve-3d` and `backface-visibility: hidden` so the photograph zooms, rotates, and flips 180 degrees to show its handwritten back.
- **Diegetic Hotspots & Sense Mode (`.world-hotspot`, `.cursor-whisper`, `.is-sensing`):** Eliminates cluttered text pills over the artwork; subtle hover glows and a pointer-tracking whisper caption reveal objects naturally, while pressing `Tab` or clicking `Sense` illuminates delicate pinpoint glints.
- **Living Flashlight & Mirror Blending (`.flashlight-overlay`, `.mirror-zone__silhouette`):** Tracks `--light-x` and `--light-y` in a `radial-gradient`, while `mix-blend-mode: screen` blends `mirror-silhouette.png` seamlessly into the arched golden mirror glass.
- **Responsive & Reduced Motion:** `@media (max-width: 900px)`, `@media (max-width: 600px)`, and `@media (prefers-reduced-motion: reduce)` keep the experience usable on phones and respectful of accessibility settings.

---

## 4. Feature-by-Feature Code Map (`script.js` & `audio.js`)

| Game Feature | File | Primary Functions / Selectors |
| :--- | :--- | :--- |
| Player Name Entry & Validation | `index.html`, `script.js` | `#name-entry-form`, `getPlayerName()`, `renderPlayerIdentity()` |
| Scroll-Driven Exterior Approach | `style.css`, `script.js` | `#approach-scroll-track`, `startScrollApproach()`, `updateApproachFromScroll()`, `enterLobbyFromThreshold()` |
| Camera Parallax & Cursor Whisper | `style.css`, `script.js` | `.camera-rig`, `updateCameraParallax()`, `updateCursorWhisper()` |
| 3D Door & Corridor Transitions | `style.css`, `script.js` | `#door-passage`, `#scene-corridor`, `openDoorCloseup()`, `travelThroughDoor()`, `activateScene()` |
| Non-Linear Environmental Door Access | `script.js` | `openKeyCabinetOverlay()`, `handleWorldInspect('lobby-clock')`, `openFinalDoorCloseup()`, `renderLobbyState()` |
| Two-Page Physical Guestbook | `index.html`, `style.css`, `script.js` | `#physical-book`, `getLobbyBookSpreads()`, `getFinalBookSpreads()`, `openGuestbook()`, `turnBookPage()` |
| Room 01 Armchair Counterweight | `script.js` | `openArmchairOverlay()`, `#velvet-cushion-btn`, `#counterweight-lever-btn` |
| Room 01 Draggable Sliding Drawer | `style.css`, `script.js` | `#drawer-front`, `openDrawerOverlay()`, `applyDrawerVisualState()`, `finishOpeningDrawer()` |
| Room 02 Living Flashlight & Mirror Shift | `style.css`, `script.js` | `.flashlight-overlay`, `updateFlashlight()`, `loosenMirrorPhotograph()` |
| Room 02 3D Zoom/Rotate/Flip Photograph | `style.css`, `script.js` | `#photo-card-3d`, `openPhotoOverlay()`, `applyPhotoTransform()` |
| Room 03 Direct-Drag Clock Hands (`03:00`) | `index.html`, `script.js` | `#interactive-clock-svg`, `renderInteractiveClock()`, `updateClockHandFromPointer()`, `evaluateClockMechanism()` |
| Persistent 3-Slot Inventory | `script.js` | `ITEMS`, `collectArtifact()`, `renderInventory()`, `openArtifactOverlay()` |
| Quests, Clues & 9 Achievements | `script.js` | `completeQuest()`, `discoverClue()`, `recordObjectInspection()`, `unlockAchievement()`, `processToastQueue()` |
| Final Choice & Two Endings | `script.js` | `ENDINGS`, `chooseEnding()`, `renderEndingScene()` |
| Save/Load & Restart (`localStorage`) | `script.js` | `STORAGE_KEY`, `saveGameState()`, `loadGameState()`, `performFullRestart()` |
| Howler.js Ambience & Tactile Foley SFX | `audio.js`, `script.js` | `HotelAudio.initAudio()`, `HotelAudio.setAmbience()`, `HotelAudio.playEffect()`, `HotelAudio.setMuted()` |
