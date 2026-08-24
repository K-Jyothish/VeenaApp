/**
 * Carnatic Tala (Rhythm Cycles) for Metronome & Beat Counter
 */

export const TALA_PATTERNS = [
  {
    id: 'adi',
    name: 'Adi Talam',
    beats: 8,
    structure: 'Laghu (4) + Dhrutam (2) + Dhrutam (2)',
    beatsDescription: ['1 (Beat)', '2 (Count)', '3 (Count)', '4 (Count)', '5 (Beat)', '6 (Wave)', '7 (Beat)', '8 (Wave)']
  },
  {
    id: 'rupaka',
    name: 'Rupaka Talam',
    beats: 3,
    structure: 'Dhrutam (2) + Laghu (4)',
    beatsDescription: ['1 (Beat)', '2 (Beat)', '3 (Wave)']
  },
  {
    id: 'misra-chapu',
    name: 'Misra Chapu',
    beats: 7,
    structure: '3 + 2 + 2',
    beatsDescription: ['1', '2', '3', '4', '5', '6', '7']
  },
  {
    id: 'khanda-chapu',
    name: 'Khanda Chapu',
    beats: 5,
    structure: '2 + 3',
    beatsDescription: ['1', '2', '3', '4', '5']
  }
];

export class TalaEngine {
  constructor(audioEngine) {
    this.audioEngine = audioEngine;
    this.bpm = 80;
    this.currentTala = TALA_PATTERNS[0];
    this.isPlaying = false;
    this.currentBeat = 0;
    this.timerId = null;
    this.onBeatCallback = null;
  }

  setBpm(val) {
    this.bpm = Math.max(40, Math.min(220, val));
  }

  setTala(talaId) {
    const found = TALA_PATTERNS.find(t => t.id === talaId);
    if (found) {
      this.currentTala = found;
      this.currentBeat = 0;
    }
  }

  start(onBeat) {
    if (this.isPlaying) this.stop();
    this.isPlaying = true;
    this.onBeatCallback = onBeat;
    this.currentBeat = 0;
    this.tick();
  }

  stop() {
    this.isPlaying = false;
    if (this.timerId) clearTimeout(this.timerId);
    this.timerId = null;
  }

  tick() {
    if (!this.isPlaying) return;

    // Play metronome click sound via Web Audio API
    if (this.audioEngine && this.audioEngine.ctx) {
      const now = this.audioEngine.ctx.currentTime;
      const osc = this.audioEngine.ctx.createOscillator();
      const gain = this.audioEngine.ctx.createGain();

      // Pitch accent: Higher pitch for beat 1
      osc.frequency.value = (this.currentBeat === 0) ? 900 : 550;
      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      osc.connect(gain);
      gain.connect(this.audioEngine.masterGain || this.audioEngine.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    }

    if (this.onBeatCallback) {
      this.onBeatCallback(this.currentBeat, this.currentTala);
    }

    this.currentBeat = (this.currentBeat + 1) % this.currentTala.beats;

    const intervalMs = (60 / this.bpm) * 1000;
    this.timerId = setTimeout(() => this.tick(), intervalMs);
  }
}
