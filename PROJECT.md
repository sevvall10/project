# HOTEL NOWHERE — Project Plan

## Idea
**HOTEL NOWHERE** is a playable, English-language, browser-based point-and-click mystery puzzle game (not a static site or story presentation). Players enter a supernatural hotel that collects and stores memories people want to forget—trapping visitors in a moment of their lives as the exit disappears behind them. To escape, players explore three symbolic rooms representing **Gravity** (unable to escape the weight of the past), **Darkness** (forgotten and repressed truths), and **Lost Time** (the past that cannot be changed), solve an interactive puzzle in each, collect three hidden objects, unlock the final door, and uncover the founder's secret in the guestbook before choosing which precious memory of their own to leave behind.

## Who it is for
Desktop players who enjoy short (10–15 minute), atmospheric indie mystery and puzzle games—especially fans of *Rusty Lake*—who like discovering hidden details with a mouse.

## Feeling
An emotional arc moving from warm **curiosity and wonder** on arrival, into **confusion and subtle tension** inside the impossible rooms, and ending with an **intriguing, bittersweet revelation** that reframes everything—mysterious rather than frightening.

## Signature interaction
**The Living Flashlight (Room 02 – The Darkness):** Moving the mouse sweeps a smooth, responsive beam across pitch-black walls to uncover hidden clues tied to forgotten and repressed truths. When the beam hits an old mirror, a mysterious silhouette appears in the reflection even though the room is empty—and when the player moves the light away and shines it back, the reflection has changed or vanished, leading to the room's puzzle solution and the hidden photograph.

## Sections
1. **Title Screen:** Hotel exterior introduction (`hotel-exterior.png`) with functional *Start Game* and *Continue* controls; upon entering, the exit disappears.
2. **The Lobby:** Central interactive hub (`hotel-lobby.png`) where players inspect clues, choose which of the three rooms to visit, and track progress toward unlocking the sealed final door.
3. **Room 01 – Inverted Gravity (*Weight of the Past*):** Surreal upside-down room (`gravity-room.png`) with an interactive hotspot puzzle that responds to correct and incorrect clicks, awarding `key.png`.
4. **Room 02 – The Darkness (*Forgotten & Repressed Truths*):** Pitch-black room (`dark-room.png`) explored with the mouse-controlled flashlight to uncover hidden wall clues, trigger the mirror reveal (`mirror-silhouette.png`), and solve an interactive puzzle to collect `photograph.png`.
5. **Room 03 – Lost Time (*The Unchangeable Past*):** Vintage clockwork room (`time-room.png`) with an interactive time slider that responds across hours—giving feedback on wrong times and revealing `clock-fragment.png` at the correct hour.
6. **The Final Record:** The final door unlocks strictly based on room progress and all three collected objects. Opening `guestbook.png` reveals that the hotel's first owner began collecting memories to bring back someone they had lost, and lets the player choose which precious memory of their own to sacrifice to escape—showing a distinct final message per choice and a functional *Restart* option.

## Other interactions
- All UI and game content strictly in English, with every button and control functional (no decorative-only UI).
- Fixed-camera point-and-click hotspot inspection with short object descriptions and responsive feedback for both correct and incorrect puzzle actions.
- Always-visible 3-slot inventory displaying collected items (`key.png`, `photograph.png`, `clock-fragment.png`).
- Working navigation between the Lobby and rooms, a *Restart* option, optional subtle puzzle hints, a sound on/off toggle, and `localStorage` saved progress.

## Visual language
- **Style:** Stylized 3D combining *Gothic Luxury* and *Liminal Dream*—grand and inviting at first, progressively stranger deeper inside.
- **Palette:** Deep Burgundy (`#4A101D`), Antique Gold (`#C2A46D`), Midnight Black (`#171519`), Warm Ivory (`#E8DDC8`).
- **Typography:** `Cormorant Garamond` for atmospheric headings; `DM Sans` for readable UI, descriptions, and controls.
- **Lighting:** Dramatic cinematic shadows, warm golden highlights, and a sharp contrast between darkness and candlelight at the finale.

## Images to make
*(No videos; all scenes use static images with lightweight CSS/JS layers.)*
- **`images/hotel-exterior.png`** — Sets the cinematic night mood as the **Title Screen** background.
- **`images/hotel-lobby.png`** — Establishes the warm luxury hub and room doors as **The Lobby** background.
- **`images/gravity-room.png`** — Depicts upside-down furniture and floating props as the **Room 01** background.
- **`images/dark-room.png`** — Provides the shadowed room, hidden wall writing, and empty mirror frame as the **Room 02** background.
- **`images/mirror-silhouette.png`** — Transparent overlay of an eerie figure that renders inside the mirror in **Room 02** only while illuminated by the flashlight.
- **`images/time-room.png`** — Shows vintage clocks and distorted shadows as the **Room 03** background.
- **`images/guestbook.png`** — Displays the open, aged ledger as the centerpiece reveal in **The Final Record**.
- **`images/key.png`** — Transparent key illustration collected in **Room 01** and displayed in the **inventory bar** UI.
- **`images/photograph.png`** — Transparent photograph illustration collected in **Room 02** and displayed in the **inventory bar** UI.
- **`images/clock-fragment.png`** — Transparent clock fragment illustration collected in **Room 03** and displayed in the **inventory bar** UI.

## Technologies
- **Vanilla HTML5, CSS3 & JavaScript (ES6+):** Handles fixed-camera scene switching, hotspot clicks, flashlight masking, the time slider, inventory state, and `localStorage` saves with zero build-step complexity.
- **Howler.js:** Manages atmospheric room ambience, subtle flashlight/mirror sound cues, and the global sound toggle cleanly across browsers.
- **Google Fonts (`Cormorant Garamond` & `DM Sans`):** Delivers the editorial serif and clean interface fonts via a single stylesheet link.

## Build plan
*(Steps 1–3 produce the smallest playable version featuring the signature interaction and essential feature.)*
1. [x] **Prompt 1 — Core Shell, Responsive Layout & Scene Flow:** Build the desktop-first single-page English HTML/CSS/JS layout with basic responsive support for smaller screens, the color palette, Google Fonts, visible 3-slot inventory bar, disappearing exit narrative hook, and working navigation from **Title Screen → Lobby → Room 02 → Final Record**.
2. **Prompt 2 — The Living Flashlight & Mirror Reveal (Essential Feature):** Implement the smooth mouse-tracked flashlight beam mask in **Room 02**, hidden wall clues about repressed truths revealed under the light, the stateful `mirror-silhouette.png` reveal on beam hit that changes/vanishes on re-entry, interactive puzzle feedback for correct/incorrect clicks, and collecting `photograph.png`.
3. **Prompt 3 — Final Record Ending & Memory Sacrifice:** Temporarily allow the final door to unlock using only `photograph.png` (until Rooms 01 and 03 are built), display `guestbook.png` revealing the first owner's secret, and let the player choose which precious memory to sacrifice—showing a distinct final message per choice plus a working *Restart* option.
4. **Prompt 4 — Rooms 01 & 03 Puzzles & Full Unlock:** Add **Room 01 – Inverted Gravity** (interactive upside-down hotspot puzzle with correct/incorrect feedback for `key.png`) and **Room 03 – Lost Time** (interactive time slider responding across hours to reveal `clock-fragment.png`), and replace the temporary Room 02-only unlock with the complete three-room, three-item requirement.
5. **Prompt 5 — Narrative Polish, Audio & Persistence:** Refine English object descriptions and optional puzzle hints, wire Howler.js ambient/SFX audio with a working mute toggle, and verify `localStorage` saved progress, full restart state clearing, and all interactive controls.

## Later
- Free-roam character movement or real-time 3D/WebGL camera controls (Three.js).
- Video cutscenes, animated character sprites, or voice acting.
- Extra hotel floors, additional puzzle rooms, or full multi-chapter branching storylines.
- Dedicated mobile-first touch gestures, achievements, or backend leaderboards.
