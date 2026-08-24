/**
 * Saraswati Veena Sound Engine - Web Audio API Synthesizer
 * Features authentic Javari (curved brass bridge metallic buzz resonance),
 * Karplus-Strong physical string modeling, Kudam body acoustic formants,
 * Tanpura drone background generator, and Gamaka pitch bending.
 */

export class VeenaAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.bodyResonanceGain = null;
    this.reverbNode = null;
    this.recordingDestination = null;
    this.mediaRecorder = null;
    this.recordedChunks = [];
    this.isRecording = false;

    // Base pitch (Tonic / Shruti). Default: C#3 = 138.59 Hz
    this.tonicFreq = 138.59; 
    this.tonicName = 'C#';

    // Global pitch bend (in semitones, e.g., 0 to +4 semitones for Gamaka)
    this.currentGamakaBend = 0;

    // Active playing nodes reference for continuous note control
    this.activeVoices = new Map();

    // Tanpura Drone state
    this.droneNodes = null;
    this.isDronePlaying = false;
    this.droneVolume = 0.35;

    // 4 Main Melody Strings (Sarangini): Mandra Sa (0.5), Mandra Pa (0.75), Madhya Sa (1.0), Tara Sa (2.0)
    this.stringTuningRatios = [0.5, 0.75, 1.0, 2.0];
    
    // 3 Side Tala Strings (Pakkasani): Pa (0.75), Sa (1.0), High Sa (2.0)
    this.talaTuningRatios = [0.75, 1.0, 2.0];
  }

  /**
   * Initialize AudioContext on user interaction
   */
  async init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();

    // Master Gain
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.85;

    // Kudam Body Formant Filters (Hollow Jackwood spherical resonator peaks)
    const bodyFilter1 = this.ctx.createBiquadFilter();
    bodyFilter1.type = 'peaking';
    bodyFilter1.frequency.value = 240;
    bodyFilter1.Q.value = 3.2;
    bodyFilter1.gain.value = 5.0;

    const bodyFilter2 = this.ctx.createBiquadFilter();
    bodyFilter2.type = 'peaking';
    bodyFilter2.frequency.value = 520;
    bodyFilter2.Q.value = 2.8;
    bodyFilter2.gain.value = 4.0;

    const bodyFilter3 = this.ctx.createBiquadFilter();
    bodyFilter3.type = 'peaking';
    bodyFilter3.frequency.value = 1250;
    bodyFilter3.Q.value = 2.2;
    bodyFilter3.gain.value = 3.0;

    // Highpass filter to eliminate sub-rumble below 40Hz
    const highPass = this.ctx.createBiquadFilter();
    highPass.type = 'highpass';
    highPass.frequency.value = 45;

    // Acoustic Reverb / Body Hall Delay
    this.reverbNode = this.createSyntheticReverb();

    // Chain body filters
    bodyFilter1.connect(bodyFilter2);
    bodyFilter2.connect(bodyFilter3);
    bodyFilter3.connect(highPass);
    highPass.connect(this.reverbNode);

    this.reverbNode.connect(this.masterGain);

    // Recording node
    this.recordingDestination = this.ctx.createMediaStreamDestination();
    this.masterGain.connect(this.masterGain.context.destination);
    this.masterGain.connect(this.recordingDestination);

    this.bodyResonanceChain = bodyFilter1;
  }

  setTonic(freq, name) {
    this.tonicFreq = freq;
    this.tonicName = name;
    if (this.isDronePlaying) {
      this.restartDrone();
    }
  }

  setMasterVolume(val) {
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(val, this.ctx.currentTime, 0.05);
    }
  }

  createSyntheticReverb() {
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 1.8;
    const impulse = this.ctx.createBuffer(2, length, sampleRate);
    const left = impulse.getChannelData(0);
    const right = impulse.getChannelData(1);

    for (let i = 0; i < length; i++) {
      const decay = Math.exp(-i / (sampleRate * 0.45));
      left[i] = (Math.random() * 2 - 1) * decay;
      right[i] = (Math.random() * 2 - 1) * decay;
    }

    const convolver = this.ctx.createConvolver();
    convolver.buffer = impulse;

    const dryGain = this.ctx.createGain();
    dryGain.gain.value = 0.82;

    const wetGain = this.ctx.createGain();
    wetGain.gain.value = 0.28;

    const inputNode = this.ctx.createGain();
    const outputNode = this.ctx.createGain();

    inputNode.connect(dryGain);
    inputNode.connect(convolver);
    convolver.connect(wetGain);

    dryGain.connect(outputNode);
    wetGain.connect(outputNode);

    outputNode.input = inputNode;
    return outputNode;
  }

  /**
   * Pluck a Veena Melody String at a given fret
   * Includes signature Javari metallic bridge buzz harmonics
   */
  pluckString(stringIdx = 2, fretNum = 0, bendSemitones = 0, velocity = 0.9) {
    if (!this.ctx) this.init();
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const baseRatio = this.stringTuningRatios[stringIdx] || 1.0;
    const fretRatio = Math.pow(2, (fretNum + bendSemitones) / 12);
    const freq = this.tonicFreq * baseRatio * fretRatio;

    const now = this.ctx.currentTime;

    // 1. Pluck Transient (Metallic Wire Plectrum Strike)
    const noiseBuffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.025, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseBuffer.length; i++) {
      output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.0035));
    }

    const noiseSource = this.ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 3800;
    noiseFilter.Q.value = 1.8;

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.4 * velocity, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.bodyResonanceChain);
    noiseSource.start(now);

    // 2. Main Oscillators & Javari Buzz Generator
    const oscMain = this.ctx.createOscillator();
    const oscJavari = this.ctx.createOscillator(); // Metallic Javari buzz oscillator
    const oscSub = this.ctx.createOscillator();

    oscMain.type = 'sawtooth';
    oscMain.frequency.setValueAtTime(freq, now);

    // Javari buzz: slightly detuned upper square wave to model string grazing curved brass bridge
    oscJavari.type = 'square';
    oscJavari.frequency.setValueAtTime(freq * 2.004, now);

    oscSub.type = 'sine';
    oscSub.frequency.setValueAtTime(freq * 0.997, now);

    // Javari Shimmer LFO (Amplitude Modulation for string buzz ring)
    const javariLfo = this.ctx.createOscillator();
    javariLfo.frequency.value = 6.5; // 6.5 Hz metallic buzz oscillation
    const javariLfoGain = this.ctx.createGain();
    javariLfoGain.gain.value = 0.15;
    javariLfo.connect(javariLfoGain);

    const javariGainNode = this.ctx.createGain();
    javariGainNode.gain.setValueAtTime(0.18 * velocity, now);
    javariGainNode.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);
    javariLfoGain.connect(javariGainNode.gain);
    javariLfo.start(now);

    oscJavari.connect(javariGainNode);

    // Lowpass filter modeling string damping
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(freq * 9, 15000), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.5, 220), now + 3.8);

    const pluckGain = this.ctx.createGain();
    pluckGain.gain.setValueAtTime(0.0001, now);
    pluckGain.gain.linearRampToValueAtTime(0.78 * velocity, now + 0.004);
    pluckGain.gain.exponentialRampToValueAtTime(0.32 * velocity, now + 0.18);
    pluckGain.gain.exponentialRampToValueAtTime(0.0001, now + 4.2);

    oscMain.connect(filter);
    oscSub.connect(filter);
    filter.connect(pluckGain);
    javariGainNode.connect(pluckGain);

    pluckGain.connect(this.bodyResonanceChain);

    oscMain.start(now);
    oscJavari.start(now);
    oscSub.start(now);

    const stopTime = now + 4.3;
    oscMain.stop(stopTime);
    oscJavari.stop(stopTime);
    oscSub.stop(stopTime);
    try { javariLfo.stop(stopTime); } catch (e) {}

    const voiceId = `${stringIdx}_${fretNum}_${Date.now()}`;
    const voice = {
      oscMain,
      oscJavari,
      oscSub,
      baseFreq: freq,
      startTime: now
    };

    this.activeVoices.set(voiceId, voice);
    setTimeout(() => {
      this.activeVoices.delete(voiceId);
    }, 4200);

    return voiceId;
  }

  bendPitch(semitones) {
    if (!this.ctx) return;
    this.currentGamakaBend = semitones;
    const bendMultiplier = Math.pow(2, semitones / 12);

    const now = this.ctx.currentTime;
    this.activeVoices.forEach((voice) => {
      const targetFreq = voice.baseFreq * bendMultiplier;
      voice.oscMain.frequency.setTargetAtTime(targetFreq, now, 0.04);
      voice.oscJavari.frequency.setTargetAtTime(targetFreq * 2.004, now, 0.04);
      voice.oscSub.frequency.setTargetAtTime(targetFreq * 0.997, now, 0.04);
    });
  }

  pluckTalaString(idx = 0) {
    if (!this.ctx) this.init();
    if (this.ctx.state === 'suspended') this.ctx.resume();

    if (idx === -1) {
      this.talaTuningRatios.forEach((_, tIdx) => {
        setTimeout(() => this.pluckTalaString(tIdx), tIdx * 35);
      });
      return;
    }

    const ratio = this.talaTuningRatios[idx] || 1.0;
    const freq = this.tonicFreq * ratio * 2.0;
    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = 'square';
    osc2.frequency.setValueAtTime(freq * 2.99, now);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 650;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.85, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.bodyResonanceChain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1.3);
    osc2.stop(now + 1.3);
  }

  toggleDrone(enable) {
    if (!this.ctx) this.init();
    if (enable === undefined) {
      enable = !this.isDronePlaying;
    }

    if (enable) {
      this.startDrone();
    } else {
      this.stopDrone();
    }
    return this.isDronePlaying;
  }

  startDrone() {
    if (this.isDronePlaying) this.stopDrone();
    if (!this.ctx) this.init();

    const now = this.ctx.currentTime;
    const droneGain = this.ctx.createGain();
    droneGain.gain.setValueAtTime(0.0001, now);
    droneGain.gain.linearRampToValueAtTime(this.droneVolume, now + 1.0);

    const ratios = [0.75, 1.0, 1.0, 0.5];
    const oscs = [];

    ratios.forEach((r, idx) => {
      const f = this.tonicFreq * r;
      const osc = this.ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.value = f;

      const subGain = this.ctx.createGain();
      subGain.gain.value = 0.25;

      const lfo = this.ctx.createOscillator();
      lfo.frequency.value = 0.2 + idx * 0.08;
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.value = 0.08;
      lfo.connect(lfoGain);
      lfoGain.connect(subGain.gain);
      lfo.start(now);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = f * 6;

      osc.connect(filter);
      filter.connect(subGain);
      subGain.connect(droneGain);
      osc.start(now);

      oscs.push({ osc, lfo, filter });
    });

    droneGain.connect(this.reverbNode);

    this.droneNodes = { droneGain, oscs };
    this.isDronePlaying = true;
  }

  stopDrone() {
    if (!this.droneNodes) {
      this.isDronePlaying = false;
      return;
    }

    const now = this.ctx.currentTime;
    try {
      this.droneNodes.droneGain.gain.cancelScheduledValues(now);
      this.droneNodes.droneGain.gain.setValueAtTime(this.droneNodes.droneGain.gain.value, now);
      this.droneNodes.droneGain.gain.linearRampToValueAtTime(0.0001, now + 0.15);
    } catch (e) {}

    const oldNodes = this.droneNodes;
    this.droneNodes = null;
    this.isDronePlaying = false;

    setTimeout(() => {
      if (oldNodes && oldNodes.oscs) {
        oldNodes.oscs.forEach(({ osc, lfo }) => {
          try { osc.stop(); } catch (e) {}
          try { lfo.stop(); } catch (e) {}
        });
      }
    }, 180);
  }

  restartDrone() {
    if (this.isDronePlaying) {
      this.stopDrone();
      setTimeout(() => this.startDrone(), 200);
    }
  }

  setDroneVolume(vol) {
    this.droneVolume = vol;
    if (this.droneNodes) {
      this.droneNodes.droneGain.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.1);
    }
  }

  startRecording() {
    if (!this.ctx) this.init();
    if (this.isRecording) return;

    this.recordedChunks = [];
    const stream = this.recordingDestination.stream;
    
    let mimeType = 'audio/webm';
    if (!MediaRecorder.isTypeSupported('audio/webm')) {
      mimeType = 'audio/mp4';
    }

    this.mediaRecorder = new MediaRecorder(stream, { mimeType });
    this.mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        this.recordedChunks.push(e.data);
      }
    };

    this.mediaRecorder.start();
    this.isRecording = true;
    return true;
  }

  stopRecording() {
    return new Promise((resolve) => {
      if (!this.isRecording || !this.mediaRecorder) {
        resolve(null);
        return;
      }

      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.recordedChunks, { type: this.mediaRecorder.mimeType });
        const url = URL.createObjectURL(blob);
        this.isRecording = false;
        resolve({ blob, url, mimeType: this.mediaRecorder.mimeType });
      };

      this.mediaRecorder.stop();
    });
  }
}
