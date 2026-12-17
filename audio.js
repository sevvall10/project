/**
 * HOTEL NOWHERE — Cinematic Audio Manager (audio.js)
 *
 * Powered by Howler.js (Howl & Howler).
 * Generates warm, normalized, clearly audible WAV soundscapes and tactile Foley
 * effects in memory (with explicit format: ['wav'] for 100% browser compatibility),
 * tuned for both laptop speakers and headphones.
 */

const HotelAudio = (function createHotelAudioModule() {
  'use strict';

  const sounds = {};
  const ambiences = {};
  const ambienceTargetVolumes = {};
  let currentAmbienceKey = null;
  let isInitialized = false;
  let isMuted = false;
  let masterVolume = 0.85;

  /**
   * Normalize samples so peaks sit cleanly at targetPeak (prevents clipping & ensures clear audibility).
   */
  function normalizeSamples(samples, targetPeak) {
    let maxAbs = 0;
    for (let i = 0; i < samples.length; i += 1) {
      const a = Math.abs(samples[i]);
      if (a > maxAbs) maxAbs = a;
    }
    if (maxAbs > 0.0001) {
      const scale = targetPeak / maxAbs;
      for (let i = 0; i < samples.length; i += 1) {
        samples[i] *= scale;
      }
    }
    return samples;
  }

  /**
   * Encode mono Float32Array samples into a Base64 WAV data URI for Howler.js.
   */
  function encodeWavDataUri(samples, sampleRate) {
    const numSamples = samples.length;
    const buffer = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(buffer);

    function writeAscii(offset, text) {
      for (let i = 0; i < text.length; i += 1) {
        view.setUint8(offset + i, text.charCodeAt(i));
      }
    }

    writeAscii(0, 'RIFF');
    view.setUint32(4, 36 + numSamples * 2, true);
    writeAscii(8, 'WAVE');
    writeAscii(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeAscii(36, 'data');
    view.setUint32(40, numSamples * 2, true);

    for (let i = 0; i < numSamples; i += 1) {
      const clamped = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(44 + i * 2, Math.round(clamped * 32767), true);
    }

    const bytes = new Uint8Array(buffer);
    let binary = '';
    const chunkSize = 8192;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      const slice = bytes.subarray(i, i + chunkSize);
      binary += String.fromCharCode.apply(null, slice);
    }

    return 'data:audio/wav;base64,' + btoa(binary);
  }

  /**
   * Generate a rich, seamlessly looping gothic ambient soundscape with warm mid-range
   * harmonics (clearly audible on laptop speakers), optional delicate music-box notes,
   * and optional antique clockwork tick-tock.
   */
  function generateRoomAmbience(config) {
    const sampleRate = 22050;
    const durationSec = config.duration || 6.0;
    const totalSamples = Math.floor(sampleRate * durationSec);
    const samples = new Float32Array(totalSamples);
    const freqs = config.chord || [220, 261.63, 329.63];
    const motif = config.motif || [];

    // Deterministic gentle room air / night breeze noise
    let seed = config.seed || 7919;
    let air = 0;

    for (let i = 0; i < totalSamples; i += 1) {
      const t = i / sampleRate;
      let pad = 0;

      // Rich warm chord pad (snapped to integer cycles for seamless zero-click loops)
      for (let f = 0; f < freqs.length; f += 1) {
        const cycles = Math.max(1, Math.round(freqs[f] * durationSec));
        const exactFreq = cycles / durationSec;
        const weight = 1 / (1 + f * 0.35);
        pad += Math.sin(2 * Math.PI * exactFreq * t) * weight;
        // Warm 2nd & 3rd overtones so laptop speakers render rich timbre
        pad += Math.sin(2 * Math.PI * exactFreq * 2 * t) * weight * 0.28;
        pad += Math.sin(2 * Math.PI * exactFreq * 3 * t) * weight * 0.09;
      }

      // Slow atmospheric swell
      const swell = 0.76 + 0.24 * Math.sin((2 * Math.PI * t) / durationSec);
      let sample = (pad / freqs.length) * 0.42 * swell;

      // Soft night wind / velvet room air texture
      if (config.wind) {
        seed = (seed * 16807) % 2147483647;
        const white = (seed / 2147483647) * 2 - 1;
        air = air * 0.94 + white * 0.06;
        const windWave = 0.55 + 0.45 * Math.sin((2 * Math.PI * t) / durationSec + 1.1);
        sample += air * config.wind * windWave;
      }

      // Delicate gothic music-box / piano motif notes inside the loop
      for (let m = 0; m < motif.length; m += 1) {
        const note = motif[m];
        if (t >= note.start && t < note.start + note.length) {
          const lt = t - note.start;
          const env = Math.min(1, lt / 0.025) * Math.exp(-lt * (note.decay || 2.1));
          const tone =
            Math.sin(2 * Math.PI * note.freq * lt) +
            Math.sin(2 * Math.PI * note.freq * 2 * lt) * 0.35 +
            Math.sin(2 * Math.PI * note.freq * 3 * lt) * 0.12;
          sample += tone * env * (note.gain || 0.24);
        }
      }

      // Crisp vintage clockwork tick-tock every 0.75 seconds for Room 03
      if (config.clockTick) {
        const beatLen = 0.75;
        const beatPos = t % beatLen;
        if (beatPos < 0.045) {
          const isTick = Math.floor(t / beatLen) % 2 === 0;
          const tickFreq = isTick ? 1480 : 1080;
          const tickEnv = Math.exp(-beatPos * 95);
          const woodClick =
            Math.sin(2 * Math.PI * tickFreq * beatPos) +
            Math.sin(2 * Math.PI * (tickFreq * 0.5) * beatPos) * 0.6;
          sample += woodClick * tickEnv * 0.34;
        }
      }

      samples[i] = sample;
    }

    normalizeSamples(samples, config.peak || 0.65);
    return encodeWavDataUri(samples, sampleRate);
  }

  /**
   * Generate a musical chime, melody, or emotional chord sequence.
   */
  function generateNoteSequence(notes, durationSec, peak) {
    const sampleRate = 22050;
    const totalSamples = Math.floor(sampleRate * durationSec);
    const samples = new Float32Array(totalSamples);

    for (let i = 0; i < totalSamples; i += 1) {
      const t = i / sampleRate;
      let value = 0;

      for (let n = 0; n < notes.length; n += 1) {
        const note = notes[n];
        if (t >= note.start && t <= note.start + note.length) {
          const lt = t - note.start;
          const attack = Math.min(1, lt / (note.attack || 0.015));
          const decay = Math.exp(-lt * (note.decay || 3.4));
          const env = attack * decay;
          const f1 = Math.sin(2 * Math.PI * note.freq * lt);
          const f2 = Math.sin(2 * Math.PI * note.freq * 2 * lt) * 0.34;
          const f3 = Math.sin(2 * Math.PI * note.freq * 3 * lt) * 0.14;
          value += (f1 + f2 + f3) * env * (note.weight || 1);
        }
      }

      samples[i] = value;
    }

    normalizeSamples(samples, peak || 0.8);
    return encodeWavDataUri(samples, sampleRate);
  }

  /**
   * Generate realistic crisp paper rustle or wooden drawer friction.
   */
  function generateFoleyNoise(durationSec, smoothness, attackSec, decayPower, peak) {
    const sampleRate = 22050;
    const totalSamples = Math.floor(sampleRate * durationSec);
    const samples = new Float32Array(totalSamples);

    let seed = 4219;
    let low = 0;
    let prev = 0;
    for (let i = 0; i < totalSamples; i += 1) {
      seed = (seed * 16807) % 2147483647;
      const white = (seed / 2147483647) * 2 - 1;
      low = low * smoothness + white * (1 - smoothness);
      // Slight band-pass character for crisp paper/wood texture
      const textured = low - prev * 0.35;
      prev = low;

      const t = i / sampleRate;
      const progress = t / durationSec;
      const attack = Math.min(1, t / attackSec);
      const decay = Math.pow(Math.max(0, 1 - progress), decayPower);
      samples[i] = textured * attack * decay;
    }

    normalizeSamples(samples, peak || 0.78);
    return encodeWavDataUri(samples, sampleRate);
  }

  /**
   * Generate a realistic heavy wooden hotel door swing + brass latch click.
   */
  function generateDoorSwing(durationSec) {
    const sampleRate = 22050;
    const totalSamples = Math.floor(sampleRate * durationSec);
    const samples = new Float32Array(totalSamples);

    for (let i = 0; i < totalSamples; i += 1) {
      const t = i / sampleRate;
      const progress = t / durationSec;
      // Brass latch click at start
      const latch =
        t < 0.09
          ? (Math.sin(2 * Math.PI * 680 * t) + Math.sin(2 * Math.PI * 1020 * t) * 0.5) *
            Math.exp(-t * 38)
          : 0;
      // Warm wooden hinge creak
      const creakFreq = 210 + Math.sin(progress * Math.PI) * 95;
      const creak =
        (Math.sin(2 * Math.PI * creakFreq * t) + Math.sin(2 * Math.PI * creakFreq * 2 * t) * 0.4) *
        Math.sin(progress * Math.PI) *
        0.5;
      // Soft wooden frame thud
      const thudStart = durationSec - 0.14;
      const thud =
        t > thudStart
          ? Math.sin(2 * Math.PI * 135 * (t - thudStart)) * Math.exp(-(t - thudStart) * 22) * 0.85
          : 0;
      samples[i] = latch + creak + thud;
    }

    normalizeSamples(samples, 0.82);
    return encodeWavDataUri(samples, sampleRate);
  }

  /**
   * Generate crisp metallic latch, lock rattle, or clock gear tick.
   */
  function generateMetallicClick(freqStart, freqEnd, durationSec, doubleHit) {
    const sampleRate = 22050;
    const totalSamples = Math.floor(sampleRate * durationSec);
    const samples = new Float32Array(totalSamples);

    for (let i = 0; i < totalSamples; i += 1) {
      const t = i / sampleRate;
      const progress = t / durationSec;
      const freq = freqStart + (freqEnd - freqStart) * progress;
      const env1 = Math.min(1, t / 0.004) * Math.exp(-t * 28);
      let s = (Math.sin(2 * Math.PI * freq * t) + Math.sin(2 * Math.PI * freq * 1.6 * t) * 0.5) * env1;

      if (doubleHit && t > 0.09) {
        const lt = t - 0.09;
        const env2 = Math.min(1, lt / 0.004) * Math.exp(-lt * 28);
        s += (Math.sin(2 * Math.PI * (freq * 0.85) * lt) + Math.sin(2 * Math.PI * (freq * 1.4) * lt) * 0.5) * env2;
      }

      samples[i] = s;
    }

    normalizeSamples(samples, 0.8);
    return encodeWavDataUri(samples, sampleRate);
  }

  /**
   * Helper to create a Howl instance explicitly configured for WAV data URIs.
   */
  function makeHowl(dataUri, options = {}) {
    return new window.Howl({
      src: [dataUri],
      format: ['wav'],
      preload: true,
      ...options
    });
  }

  /**
   * Initialize all ambient loops and sound effects via Howler.js.
   */
  function initAudio() {
    // Always attempt to resume Chrome's suspended AudioContext on user gesture
    if (window.Howler && window.Howler.ctx && window.Howler.ctx.state === 'suspended') {
      window.Howler.ctx.resume().catch(() => {});
    }

    if (isInitialized) return;
    if (typeof window.Howl !== 'function') return;

    // 1. Room-Specific Ambient Soundscapes (audible & atmospheric on laptop speakers)
    const ambConfigs = {
      forest: {
        vol: 0.44,
        wav: generateRoomAmbience({
          duration: 6.0,
          chord: [130.81, 196.0, 246.94, 293.66], // Cold hollow C-minor / D9 night forest air
          wind: 0.36,
          motif: [
            { freq: 392.0, start: 1.2, length: 2.4, decay: 1.6, gain: 0.16 },
            { freq: 369.99, start: 3.8, length: 2.0, decay: 1.7, gain: 0.14 }
          ],
          seed: 3137,
          peak: 0.64
        })
      },
      exterior: {
        vol: 0.42,
        wav: generateRoomAmbience({
          duration: 6.0,
          chord: [146.83, 220.0, 261.63, 329.63], // D minor 7th night pad
          wind: 0.22,
          motif: [
            { freq: 587.33, start: 0.4, length: 2.2, decay: 1.8, gain: 0.22 },
            { freq: 523.25, start: 2.8, length: 2.4, decay: 1.7, gain: 0.2 },
            { freq: 440.0, start: 4.5, length: 1.4, decay: 2.0, gain: 0.18 }
          ],
          peak: 0.65
        })
      },
      lobby: {
        vol: 0.44,
        wav: generateRoomAmbience({
          duration: 6.0,
          chord: [196.0, 233.08, 293.66, 349.23], // Warm G minor 7th gothic salon pad
          wind: 0.08,
          motif: [
            { freq: 587.33, start: 0.6, length: 2.0, decay: 2.0, gain: 0.24 },
            { freq: 698.46, start: 2.1, length: 2.0, decay: 2.0, gain: 0.2 },
            { freq: 523.25, start: 4.0, length: 1.9, decay: 2.0, gain: 0.22 }
          ],
          peak: 0.66
        })
      },
      corridor: {
        vol: 0.42,
        wav: generateRoomAmbience({
          duration: 6.0,
          chord: [164.81, 220.0, 246.94, 329.63], // E sus / echoing hallway tension
          wind: 0.14,
          motif: [
            { freq: 493.88, start: 1.0, length: 2.2, decay: 1.9, gain: 0.22 },
            { freq: 440.0, start: 3.6, length: 2.1, decay: 1.9, gain: 0.2 }
          ],
          peak: 0.64
        })
      },
      'room-01': {
        vol: 0.44,
        wav: generateRoomAmbience({
          duration: 6.0,
          chord: [220.0, 329.63, 493.88, 659.25], // Floating airy inverted fifths
          motif: [
            { freq: 880.0, start: 0.5, length: 2.2, decay: 1.8, gain: 0.22 },
            { freq: 783.99, start: 2.4, length: 2.2, decay: 1.8, gain: 0.2 },
            { freq: 659.25, start: 4.1, length: 1.8, decay: 1.9, gain: 0.2 }
          ],
          peak: 0.64
        })
      },
      'room-02': {
        vol: 0.44,
        wav: generateRoomAmbience({
          duration: 6.0,
          chord: [130.81, 196.0, 233.08, 311.13], // Dark shadowed C minor suspense
          wind: 0.16,
          motif: [
            { freq: 466.16, start: 1.4, length: 2.4, decay: 1.6, gain: 0.18 },
            { freq: 392.0, start: 3.9, length: 2.0, decay: 1.7, gain: 0.18 }
          ],
          peak: 0.65
        })
      },
      'room-03': {
        vol: 0.48,
        wav: generateRoomAmbience({
          duration: 6.0,
          chord: [174.61, 220.0, 261.63, 329.63], // F major7 / D minor clockwork study
          clockTick: true,
          peak: 0.72
        })
      },
      'room-03-frozen': {
        vol: 0.44,
        wav: generateRoomAmbience({
          duration: 6.0,
          chord: [261.63, 329.63, 392.0, 493.88], // Warm peaceful golden silence (no ticks!)
          motif: [
            { freq: 659.25, start: 0.8, length: 2.5, decay: 1.6, gain: 0.22 },
            { freq: 783.99, start: 3.2, length: 2.5, decay: 1.6, gain: 0.22 }
          ],
          peak: 0.64
        })
      },
      'final-record': {
        vol: 0.46,
        wav: generateRoomAmbience({
          duration: 6.0,
          chord: [146.83, 220.0, 293.66, 349.23, 440.0], // Solemn candlelit cathedral chord
          motif: [
            { freq: 587.33, start: 0.5, length: 2.6, decay: 1.5, gain: 0.22 },
            { freq: 523.25, start: 3.1, length: 2.6, decay: 1.5, gain: 0.22 }
          ],
          peak: 0.68
        })
      }
    };

    Object.entries(ambConfigs).forEach(([key, cfg]) => {
      ambienceTargetVolumes[key] = cfg.vol;
      ambiences[key] = makeHowl(cfg.wav, {
        loop: true,
        volume: cfg.vol
      });
    });

    // 2. Tactile Foley & Game Sound Effects
    sounds.door = makeHowl(generateDoorSwing(0.62), { volume: 0.72 });
    sounds.pageTurn = makeHowl(generateFoleyNoise(0.32, 0.56, 0.03, 1.8, 0.76), { volume: 0.7 });
    sounds.drawerSlide = makeHowl(generateFoleyNoise(0.48, 0.84, 0.05, 1.4, 0.78), { volume: 0.74 });
    sounds.latch = makeHowl(generateMetallicClick(760, 340, 0.16, false), { volume: 0.75 });
    sounds.locked = makeHowl(generateMetallicClick(380, 210, 0.24, true), { volume: 0.72 });
    sounds.clockTick = makeHowl(generateMetallicClick(1320, 820, 0.07, false), { volume: 0.6 });

    sounds.doorGravity = makeHowl(
      generateNoteSequence(
        [
          { freq: 440.0, start: 0.0, length: 0.65, attack: 0.05, decay: 3.0, weight: 0.9 },
          { freq: 659.25, start: 0.14, length: 0.75, attack: 0.05, decay: 2.6, weight: 0.85 }
        ],
        0.95,
        0.78
      ),
      { volume: 0.68 }
    );

    sounds.doorDarkness = makeHowl(
      generateNoteSequence(
        [
          { freq: 220.0, start: 0.0, length: 0.85, attack: 0.09, decay: 2.4, weight: 1.0 },
          { freq: 261.63, start: 0.12, length: 0.8, attack: 0.1, decay: 2.4, weight: 0.8 }
        ],
        1.0,
        0.78
      ),
      { volume: 0.7 }
    );

    sounds.doorTime = makeHowl(
      generateNoteSequence(
        [
          { freq: 523.25, start: 0.0, length: 0.35, decay: 4.5, weight: 0.9 },
          { freq: 659.25, start: 0.15, length: 0.55, decay: 3.6, weight: 0.95 }
        ],
        0.78,
        0.78
      ),
      { volume: 0.7 }
    );

    sounds.clockWind = makeHowl(
      generateNoteSequence(
        [
          { freq: 392.0, start: 0.0, length: 0.6, decay: 3.2, weight: 0.9 },
          { freq: 392.0, start: 0.34, length: 0.6, decay: 3.2, weight: 0.9 },
          { freq: 392.0, start: 0.68, length: 1.1, decay: 2.2, weight: 1.0 }
        ],
        1.8,
        0.84
      ),
      { volume: 0.82 }
    );

    sounds.discover = makeHowl(
      generateNoteSequence(
        [
          { freq: 523.25, start: 0.0, length: 0.45, decay: 4.8, weight: 0.85 },
          { freq: 659.25, start: 0.09, length: 0.55, decay: 4.0, weight: 0.95 }
        ],
        0.72,
        0.78
      ),
      { volume: 0.68 }
    );

    sounds.collect = makeHowl(
      generateNoteSequence(
        [
          { freq: 440.0, start: 0.0, length: 0.55, decay: 3.8, weight: 0.85 },
          { freq: 554.37, start: 0.1, length: 0.65, decay: 3.4, weight: 0.9 },
          { freq: 659.25, start: 0.2, length: 0.85, decay: 2.8, weight: 1.0 },
          { freq: 880.0, start: 0.32, length: 0.9, decay: 2.6, weight: 0.8 }
        ],
        1.25,
        0.84
      ),
      { volume: 0.8 }
    );

    sounds.mirror = makeHowl(
      generateNoteSequence(
        [
          { freq: 311.13, start: 0.0, length: 1.1, attack: 0.12, decay: 2.0, weight: 0.95 },
          { freq: 466.16, start: 0.08, length: 1.1, attack: 0.15, decay: 1.9, weight: 0.85 },
          { freq: 622.25, start: 0.16, length: 1.0, attack: 0.18, decay: 2.2, weight: 0.65 }
        ],
        1.35,
        0.8
      ),
      { volume: 0.76 }
    );

    sounds.clockSolved = makeHowl(
      generateNoteSequence(
        [
          { freq: 392.0, start: 0.0, length: 0.85, decay: 2.8, weight: 0.95 },
          { freq: 392.0, start: 0.45, length: 0.85, decay: 2.8, weight: 0.95 },
          { freq: 392.0, start: 0.9, length: 1.5, decay: 1.8, weight: 1.0 },
          { freq: 587.33, start: 0.92, length: 1.4, decay: 2.1, weight: 0.7 }
        ],
        2.45,
        0.86
      ),
      { volume: 0.86 }
    );

    sounds.finalDoor = makeHowl(
      generateNoteSequence(
        [
          { freq: 293.66, start: 0.0, length: 0.65, decay: 3.4, weight: 0.9 },
          { freq: 392.0, start: 0.18, length: 0.95, decay: 2.8, weight: 0.95 },
          { freq: 493.88, start: 0.36, length: 1.2, decay: 2.2, weight: 0.95 },
          { freq: 587.33, start: 0.54, length: 1.35, decay: 1.9, weight: 1.0 }
        ],
        1.95,
        0.85
      ),
      { volume: 0.84 }
    );

    sounds.achievement = makeHowl(
      generateNoteSequence(
        [
          { freq: 659.25, start: 0.0, length: 0.4, decay: 4.6, weight: 0.85 },
          { freq: 880.0, start: 0.1, length: 0.65, decay: 3.6, weight: 0.95 },
          { freq: 1318.51, start: 0.22, length: 0.75, decay: 3.2, weight: 0.65 }
        ],
        1.0,
        0.8
      ),
      { volume: 0.72 }
    );

    sounds.bell = makeHowl(
      generateNoteSequence(
        [
          { freq: 783.99, start: 0.0, length: 1.25, decay: 2.4, weight: 1.0 },
          { freq: 1174.66, start: 0.02, length: 1.0, decay: 3.0, weight: 0.5 }
        ],
        1.35,
        0.84
      ),
      { volume: 0.78 }
    );

    sounds.endingMorning = makeHowl(
      generateNoteSequence(
        [
          { freq: 261.63, start: 0.0, length: 2.4, attack: 0.2, decay: 1.1, weight: 0.85 },
          { freq: 329.63, start: 0.2, length: 2.3, attack: 0.2, decay: 1.1, weight: 0.9 },
          { freq: 392.0, start: 0.42, length: 2.2, attack: 0.2, decay: 1.1, weight: 0.9 },
          { freq: 493.88, start: 0.65, length: 2.1, attack: 0.25, decay: 1.0, weight: 0.95 },
          { freq: 523.25, start: 0.92, length: 2.0, attack: 0.25, decay: 1.0, weight: 0.85 }
        ],
        3.0,
        0.86
      ),
      { volume: 0.84 }
    );

    sounds.endingStay = makeHowl(
      generateNoteSequence(
        [
          { freq: 196.0, start: 0.0, length: 2.5, attack: 0.25, decay: 1.0, weight: 0.95 },
          { freq: 233.08, start: 0.22, length: 2.3, attack: 0.25, decay: 1.0, weight: 0.9 },
          { freq: 293.66, start: 0.45, length: 2.2, attack: 0.25, decay: 1.0, weight: 0.85 },
          { freq: 349.23, start: 0.7, length: 2.1, attack: 0.28, decay: 1.0, weight: 0.8 },
          { freq: 440.0, start: 0.96, length: 2.0, attack: 0.3, decay: 1.0, weight: 0.7 }
        ],
        3.0,
        0.86
      ),
      { volume: 0.84 }
    );

    isInitialized = true;
    applyGlobalSettings();
  }

  function applyGlobalSettings() {
    if (window.Howler) {
      window.Howler.mute(isMuted);
      window.Howler.volume(masterVolume);
    }
  }

  /**
   * Play a room's ambient loop reliably (waits safely if Howl is still decoding,
   * avoiding the volume-0 fade race condition!).
   */
  function startTrackSafely(track, targetVol, expectedKey) {
    const beginPlay = () => {
      if (currentAmbienceKey !== expectedKey) return;
      if (!track.playing()) {
        track.volume(targetVol);
        track.play();
      } else {
        track.fade(track.volume(), targetVol, 500);
      }
    };

    if (track.state() === 'loaded') {
      beginPlay();
    } else {
      track.once('load', beginPlay);
      if (track.state() === 'unloaded') {
        track.load();
      }
    }
  }

  function setAmbience(ambienceKey) {
    initAudio();
    if (!isInitialized) return;

    const existing = currentAmbienceKey && ambiences[currentAmbienceKey];
    if (currentAmbienceKey === ambienceKey && existing && existing.playing()) {
      return;
    }

    // Fade out and stop previous ambient loop
    if (existing && currentAmbienceKey !== ambienceKey) {
      const prevTrack = existing;
      prevTrack.fade(prevTrack.volume(), 0, 500);
      setTimeout(() => {
        if (ambiences[currentAmbienceKey] !== prevTrack) {
          prevTrack.stop();
        }
      }, 520);
    }

    currentAmbienceKey = ambienceKey;

    if (ambienceKey && ambiences[ambienceKey]) {
      const targetVol = ambienceTargetVolumes[ambienceKey] || 0.44;
      startTrackSafely(ambiences[ambienceKey], targetVol, ambienceKey);
    }
  }

  function stopAmbience() {
    if (!isInitialized) return;
    Object.values(ambiences).forEach((track) => track.stop());
    currentAmbienceKey = null;
  }

  function playEffect(effectName) {
    initAudio();
    if (!isInitialized || isMuted) return;
    const sfx = sounds[effectName];
    if (!sfx) return;

    if (sfx.state() === 'loaded') {
      sfx.play();
    } else {
      sfx.once('load', () => {
        if (!isMuted) sfx.play();
      });
    }
  }

  function setMuted(muted) {
    isMuted = Boolean(muted);
    applyGlobalSettings();
    if (!isMuted && currentAmbienceKey && ambiences[currentAmbienceKey]) {
      initAudio();
      startTrackSafely(
        ambiences[currentAmbienceKey],
        ambienceTargetVolumes[currentAmbienceKey] || 0.44,
        currentAmbienceKey
      );
    }
  }

  function setVolume(volumeValue) {
    const parsed = Number(volumeValue);
    if (!Number.isNaN(parsed)) {
      masterVolume = Math.max(0, Math.min(1, parsed));
      applyGlobalSettings();
    }
  }

  /**
   * Diagnostic helper to inspect active Howler playback state.
   */
  function getDebugStatus() {
    const active = currentAmbienceKey ? ambiences[currentAmbienceKey] : null;
    return {
      initialized: isInitialized,
      muted: isMuted,
      masterVolume,
      ctxState: window.Howler && window.Howler.ctx ? window.Howler.ctx.state : 'none',
      currentAmbienceKey,
      ambienceState: active ? active.state() : 'none',
      ambiencePlaying: active ? active.playing() : false,
      ambienceVolume: active ? active.volume() : 0
    };
  }

  return {
    initAudio,
    setAmbience,
    stopAmbience,
    playEffect,
    setMuted,
    setVolume,
    getDebugStatus
  };
})();

// Expose globally on window so script.js (window.HotelAudio) can access it
window.HotelAudio = HotelAudio;
