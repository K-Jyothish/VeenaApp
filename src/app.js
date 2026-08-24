import { VeenaAudioEngine } from './audio/veena-synth.js';
import { SWARA_LIST, getSwaraForFret, TONIC_OPTIONS } from './data/swaras.js';
import { RAGA_LIBRARY, isFretInRaga } from './data/ragas.js';
import { SONG_LESSONS } from './data/lessons.js';
import { TALA_PATTERNS, TalaEngine } from './data/tala.js';
import confetti from 'canvas-confetti';

class VeenaApp {
  constructor() {
    this.audio = new VeenaAudioEngine();
    this.tala = new TalaEngine(this.audio);

    this.selectedRaga = null;
    this.activeLesson = null;
    this.tutorStepIndex = 0;
    this.tutorScore = 0;
    this.isPocketView = false;
    this.playMode = 'two-handed'; // 'two-handed' or 'direct'

    // Left-Hand Position State (fret 0..24, string 0..3)
    this.selectedLHFret = 0;
    this.selectedLHString = 2; // Default Madhya Sa string

    // DOM Elements
    this.playModeSelect = document.getElementById('play-mode-select');
    this.tonicSelect = document.getElementById('tonic-select');
    this.volumeSlider = document.getElementById('volume-slider');
    this.droneBtn = document.getElementById('drone-btn');
    this.viewToggleBtn = document.getElementById('view-toggle-btn');
    this.ragaSelect = document.getElementById('raga-select');
    this.clearRagaBtn = document.getElementById('clear-raga-btn');
    this.ragaDesc = document.getElementById('raga-desc');
    this.ragaSwaraCount = document.getElementById('raga-swara-count');
    this.gamakaSlider = document.getElementById('gamaka-slider');
    this.gamakaVal = document.getElementById('gamaka-val');
    this.resetGamakaBtn = document.getElementById('reset-gamaka-btn');
    this.lessonSelect = document.getElementById('lesson-select');
    this.toggleTutorBtn = document.getElementById('toggle-tutor-btn');
    this.tutorPrompt = document.getElementById('tutor-prompt');
    this.tutorScoreEl = document.getElementById('tutor-score');
    this.talaSelect = document.getElementById('tala-select');
    this.bpmInput = document.getElementById('bpm-input');
    this.talaBtn = document.getElementById('tala-btn');
    this.talaBeatDisplay = document.getElementById('tala-beat-display');
    this.recordBtn = document.getElementById('record-btn');
    this.fretboardView = document.getElementById('fretboard-view');
    this.veenaNeckContainer = document.getElementById('veena-neck-container');
    this.veenaNeckWrapper = document.getElementById('veena-neck-wrapper');
    this.leftHandStatus = document.getElementById('left-hand-status');
    this.rhStrikeIndicator = document.getElementById('rh-strike-indicator');
    this.pocketView = document.getElementById('pocket-view');
    this.pocketOctavesContainer = document.getElementById('pocket-octaves-container');
    this.activeSwaraInfo = document.getElementById('active-swara-info');
    this.visualizerCanvas = document.getElementById('visualizer-canvas');
    this.keyboardHelpBtn = document.getElementById('keyboard-help-btn');
    this.keyboardModal = document.getElementById('keyboard-modal');
    this.closeModalBtn = document.getElementById('close-modal-btn');

    this.initUI();
    this.renderFretboard();
    this.renderPocketView();
    this.setupEventListeners();
    this.setupVisualizer();
    this.updateLHBadge();
  }

  initUI() {
    // Populate Shruti / Tonic Selector
    TONIC_OPTIONS.forEach((t) => {
      const opt = document.createElement('option');
      opt.value = t.freq;
      opt.textContent = `${t.name} (${t.label})`;
      if (t.name === 'C#') opt.selected = true;
      this.tonicSelect.appendChild(opt);
    });

    // Populate Raga Selector
    RAGA_LIBRARY.forEach((r) => {
      const opt = document.createElement('option');
      opt.value = r.id;
      opt.textContent = `${r.name} (${r.category})`;
      this.ragaSelect.appendChild(opt);
    });

    // Populate Song Tutor Selector
    SONG_LESSONS.forEach((l) => {
      const opt = document.createElement('option');
      opt.value = l.id;
      opt.textContent = `${l.title} [${l.raga} - ${l.difficulty}]`;
      this.lessonSelect.appendChild(opt);
    });

    if (window.innerWidth < 768) {
      this.toggleView(true);
    }
  }

  renderFretboard() {
    this.veenaNeckContainer.innerHTML = '';

    const fretColumns = [];
    const markerFrets = [3, 5, 7, 9, 12, 15, 17, 19, 21, 24];

    for (let fret = 0; fret <= 24; fret++) {
      const col = document.createElement('div');
      col.className = 'fret-column';
      col.dataset.fret = fret;

      const hdr = document.createElement('div');
      hdr.className = 'fret-header';
      hdr.textContent = fret === 0 ? 'Open' : `Fret ${fret}`;
      col.appendChild(hdr);

      if (markerFrets.includes(fret)) {
        const dot = document.createElement('div');
        dot.className = 'fret-marker-dot';
        col.appendChild(dot);
      } else {
        const emptyDot = document.createElement('div');
        emptyDot.style.height = '10px';
        col.appendChild(emptyDot);
      }

      fretColumns.push(col);
      this.veenaNeckContainer.appendChild(col);
    }

    // Render Melody Strings
    const stringsContainer = document.createElement('div');
    stringsContainer.className = 'strings-container';

    for (let strIdx = 0; strIdx < 4; strIdx++) {
      const stringEl = document.createElement('div');
      stringEl.className = `melody-string string-${strIdx + 1}`;
      stringEl.dataset.string = strIdx;

      const wire = document.createElement('div');
      wire.className = 'string-wire';
      stringEl.appendChild(wire);

      for (let fret = 0; fret <= 24; fret++) {
        const swaraInfo = getSwaraForFret(fret);
        const node = document.createElement('div');
        node.className = 'fret-node';
        node.dataset.string = strIdx;
        node.dataset.fret = fret;
        node.textContent = swaraInfo.displayShort;
        node.title = `${swaraInfo.name} (${swaraInfo.code}) - Fret ${fret}`;

        // Integrated pointerdown and drag deflection handler
        let isDragging = false;
        let startY = 0;

        node.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          isDragging = true;
          startY = e.clientY;

          this.setLHPosition(fret, strIdx);

          if (this.playMode === 'direct') {
            this.triggerPluck(strIdx, fret, stringEl, node);
          } else {
            this.updateFretHighlighting();
            this.rhStrikeIndicator.textContent = `LH set at Fret ${fret} (${swaraInfo.code}) - Pluck at Bridge 👉`;
          }
        });

        node.addEventListener('pointermove', (e) => {
          if (!isDragging) return;
          const diffY = startY - e.clientY;
          const bendVal = Math.min(3.5, Math.max(0, diffY / 18));
          this.audio.bendPitch(bendVal);
          this.gamakaVal.textContent = `+${bendVal.toFixed(1)} semitones (Gamaka)`;
        });

        node.addEventListener('pointerup', () => {
          if (isDragging) {
            isDragging = false;
            this.audio.bendPitch(0);
            this.gamakaVal.textContent = '0 semitones';
          }
        });

        node.addEventListener('pointercancel', () => {
          if (isDragging) {
            isDragging = false;
            this.audio.bendPitch(0);
            this.gamakaVal.textContent = '0 semitones';
          }
        });

        const targetCol = fretColumns[fret];
        targetCol.appendChild(node);
      }

      stringsContainer.appendChild(stringEl);
    }

    this.veenaNeckContainer.appendChild(stringsContainer);
  }

  renderPocketView() {
    this.pocketOctavesContainer.innerHTML = '';

    const octaves = [
      { name: 'Madhya Sthanama (Middle Octave)', minFret: 0, maxFret: 11, string: 2 },
      { name: 'Tara Sthanama (High Octave)', minFret: 12, maxFret: 24, string: 2 }
    ];

    octaves.forEach((oct) => {
      const block = document.createElement('div');
      block.className = 'octave-block';

      const title = document.createElement('div');
      title.className = 'octave-title';
      title.textContent = oct.name;
      block.appendChild(title);

      const grid = document.createElement('div');
      grid.className = 'swara-grid';

      for (let fret = oct.minFret; fret <= oct.maxFret; fret++) {
        const swara = getSwaraForFret(fret);
        const card = document.createElement('div');
        card.className = 'swara-touch-card';
        card.dataset.string = oct.string;
        card.dataset.fret = fret;
        card.innerHTML = `
          <span style="font-size: 1rem; color: var(--gold-glow);">${swara.devanagariDisplay}</span>
          <span style="font-size: 0.75rem;">${swara.displayCode}</span>
        `;

        card.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          this.setLHPosition(fret, oct.string);
          this.triggerPluck(oct.string, fret, null, card);
        });

        grid.appendChild(card);
      }

      block.appendChild(grid);
      this.pocketOctavesContainer.appendChild(block);
    });
  }

  setLHPosition(fret, strIdx) {
    this.selectedLHFret = fret;
    this.selectedLHString = strIdx;
    this.updateLHBadge();
    this.updateFretHighlighting();
  }

  updateLHBadge() {
    const swara = getSwaraForFret(this.selectedLHFret);
    this.leftHandStatus.textContent = `Fret ${this.selectedLHFret} (${swara.code}) • ${swara.name}`;
  }

  updateFretHighlighting() {
    document.querySelectorAll('.fret-column').forEach((col) => {
      const fret = parseInt(col.dataset.fret);
      col.classList.toggle('active-lh-fret', fret === this.selectedLHFret);
    });

    document.querySelectorAll('.fret-node').forEach((node) => {
      const fret = parseInt(node.dataset.fret);
      const str = parseInt(node.dataset.string);
      const isSelected = (fret === this.selectedLHFret && str === this.selectedLHString);
      node.classList.toggle('lh-selected', isSelected);
    });
  }

  triggerPluck(stringIdx, fret, stringEl, nodeEl) {
    const bendVal = parseFloat(this.gamakaSlider.value) || 0;
    this.audio.pluckString(stringIdx, fret, bendVal, 0.9);

    if (stringEl) {
      stringEl.classList.add('plucked');
      setTimeout(() => stringEl.classList.remove('plucked'), 300);
    }

    if (nodeEl) {
      nodeEl.style.transform = 'scale(1.3)';
      setTimeout(() => nodeEl.style.transform = 'none', 200);
    }

    // Right-Hand Strike Indicator Animation
    this.rhStrikeIndicator.textContent = `⚡ Plucked String ${stringIdx + 1} at Fret ${fret}!`;
    this.rhStrikeIndicator.style.background = 'rgba(255, 215, 0, 0.35)';
    setTimeout(() => {
      this.rhStrikeIndicator.style.background = 'rgba(255, 215, 0, 0.15)';
    }, 250);

    const swara = getSwaraForFret(fret);
    const baseFreq = (this.audio.tonicFreq * this.audio.stringTuningRatios[stringIdx] * Math.pow(2, fret / 12)).toFixed(1);
    this.activeSwaraInfo.textContent = `${swara.name} (${swara.code}) • ${swara.devanagariDisplay} • Fret ${fret} • ${baseFreq} Hz`;

    this.checkLessonStep(stringIdx, fret);
  }

  setupEventListeners() {
    // Play Mode Selector
    this.playModeSelect.addEventListener('change', (e) => {
      this.playMode = e.target.value;
    });

    // Shruti / Tonic selector
    this.tonicSelect.addEventListener('change', (e) => {
      const freq = parseFloat(e.target.value);
      const name = e.target.options[e.target.selectedIndex].text.split(' ')[0];
      this.audio.setTonic(freq, name);
    });

    // Volume Slider
    this.volumeSlider.addEventListener('input', (e) => {
      this.audio.setMasterVolume(parseFloat(e.target.value));
    });

    // Tanpura Drone Toggle
    this.droneBtn.addEventListener('click', () => {
      const isPlaying = this.audio.toggleDrone();
      this.droneBtn.classList.toggle('btn-active', isPlaying);
    });

    // View Switcher (Desktop vs Pocket)
    this.viewToggleBtn.addEventListener('click', () => {
      this.toggleView(!this.isPocketView);
    });

    // Octave Jump Buttons for Neck Navigation
    document.querySelectorAll('.jump-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fretTarget = parseInt(btn.dataset.jumpFret);
        this.setLHPosition(fretTarget, this.selectedLHString);
        
        // Scroll neck view to target fret column
        const targetCol = document.querySelector(`.fret-column[data-fret="${fretTarget}"]`);
        if (targetCol && this.veenaNeckWrapper) {
          this.veenaNeckWrapper.scrollTo({
            left: targetCol.offsetLeft - 60,
            behavior: 'smooth'
          });
        }
      });
    });

    // Right-Hand Pluck Station Buttons
    document.querySelectorAll('.melody-pluck').forEach((btn) => {
      btn.addEventListener('click', () => {
        const strIdx = parseInt(btn.dataset.pluckStr);
        btn.classList.add('plucking-active');
        setTimeout(() => btn.classList.remove('plucking-active'), 180);

        // Pluck current Left-Hand fret note on clicked string
        const stringEl = document.querySelector(`.melody-string.string-${strIdx + 1}`);
        this.triggerPluck(strIdx, this.selectedLHFret, stringEl, null);
      });
    });

    document.querySelectorAll('.tala-pluck').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.talaIdx);
        this.audio.pluckTalaString(idx);
      });
    });

    // Raga Selector
    this.ragaSelect.addEventListener('change', (e) => {
      const ragaId = e.target.value;
      this.applyRagaFilter(ragaId);
    });

    this.clearRagaBtn.addEventListener('click', () => {
      this.ragaSelect.value = '';
      this.applyRagaFilter('');
    });

    // Gamaka Slider
    this.gamakaSlider.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      this.audio.bendPitch(val);
      this.gamakaVal.textContent = `${val >= 0 ? '+' : ''}${val.toFixed(1)} semitones`;
    });

    this.resetGamakaBtn.addEventListener('click', () => {
      this.gamakaSlider.value = 0;
      this.audio.bendPitch(0);
      this.gamakaVal.textContent = '0 semitones';
    });

    // Lesson Tutor Select & Toggle
    this.toggleTutorBtn.addEventListener('click', () => {
      const lessonId = this.lessonSelect.value;
      if (!lessonId) {
        alert('Please choose a lesson from the dropdown menu first!');
        return;
      }
      this.toggleLesson(lessonId);
    });

    // Tala Metronome
    this.talaSelect.addEventListener('change', (e) => {
      this.tala.setTala(e.target.value);
    });

    this.bpmInput.addEventListener('change', (e) => {
      this.tala.setBpm(parseInt(e.target.value));
    });

    this.talaBtn.addEventListener('click', () => {
      if (this.tala.isPlaying) {
        this.tala.stop();
        this.talaBtn.textContent = 'Start Tala';
        this.talaBtn.classList.remove('btn-active');
        this.talaBeatDisplay.textContent = 'Beat: --';
      } else {
        this.tala.start((beat, pattern) => {
          this.talaBeatDisplay.textContent = `Beat: ${beat + 1} / ${pattern.beats}`;
        });
        this.talaBtn.textContent = 'Stop Tala';
        this.talaBtn.classList.add('btn-active');
      }
    });

    // Audio Recorder
    this.recordBtn.addEventListener('click', async () => {
      if (!this.audio.isRecording) {
        this.audio.startRecording();
        this.recordBtn.textContent = '⏹️ Stop & Save';
        this.recordBtn.classList.add('btn-active');
      } else {
        const recData = await this.audio.stopRecording();
        this.recordBtn.textContent = '🔴 Record';
        this.recordBtn.classList.remove('btn-active');
        if (recData && recData.url) {
          const a = document.createElement('a');
          a.href = recData.url;
          a.download = `Veena_Performance_${Date.now()}.webm`;
          a.click();
        }
      }
    });

    // Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;

      // Ignore key repeat events when holding down a key (e.g. key 'M')
      if (e.repeat) return;

      const keyMap = {
        'a': { fret: 0 },   // Sa
        's': { fret: 1 },   // Ri1
        'd': { fret: 2 },   // Ri2
        'f': { fret: 4 },   // Ga3
        'g': { fret: 5 },   // Ma1
        'h': { fret: 7 },   // Pa
        'j': { fret: 8 },   // Dha1
        'k': { fret: 9 },   // Dha2
        'l': { fret: 11 },  // Ni3
        ';': { fret: 12 },  // Sa'

        'q': { fret: 12 },  // High Sa'
        'w': { fret: 13 },  // High Ri1
        'e': { fret: 14 },  // High Ri2
        'r': { fret: 16 },  // High Ga3
        't': { fret: 17 },  // High Ma1
        'y': { fret: 19 },  // High Pa

        'z': 'pluck_0',
        'x': 'pluck_1',
        'c': 'pluck_2',
        'v': 'pluck_3',

        '1': 'tala_0',
        '2': 'tala_1',
        '3': 'tala_2',
        ' ': 'tala_-1'
      };

      const key = e.key.toLowerCase();
      if (keyMap[key]) {
        e.preventDefault();
        const action = keyMap[key];

        if (typeof action === 'string' && action.startsWith('pluck_')) {
          const strIdx = parseInt(action.split('_')[1]);
          const stringEl = document.querySelector(`.melody-string.string-${strIdx + 1}`);
          this.triggerPluck(strIdx, this.selectedLHFret, stringEl, null);
        } else if (typeof action === 'string' && action.startsWith('tala_')) {
          const tIdx = parseInt(action.split('_')[1]);
          this.audio.pluckTalaString(tIdx);
        } else {
          this.setLHPosition(action.fret, this.selectedLHString);
          if (this.playMode === 'direct') {
            this.triggerPluck(this.selectedLHString, action.fret, null, null);
          } else {
            const swara = getSwaraForFret(action.fret);
            this.rhStrikeIndicator.textContent = `LH set at Fret ${action.fret} (${swara.code}) - Press Z/X/C/V to Pluck 👉`;
          }
        }
      } else if (key === 'm') {
        e.preventDefault();
        const isPlaying = this.audio.toggleDrone();
        this.droneBtn.classList.toggle('btn-active', isPlaying);
      }
    });

    // Keyboard Modal Toggle
    this.keyboardHelpBtn.addEventListener('click', () => {
      this.keyboardModal.classList.add('open');
    });

    this.closeModalBtn.addEventListener('click', () => {
      this.keyboardModal.classList.remove('open');
    });
  }

  toggleView(toPocket) {
    this.isPocketView = toPocket;
    const viewLabel = document.getElementById('view-label');
    const viewIcon = document.getElementById('view-icon');

    if (toPocket) {
      this.fretboardView.style.display = 'none';
      this.pocketView.style.display = 'flex';
      viewLabel.textContent = 'Full Veena Anatomy View';
      viewIcon.textContent = '🖥️';
    } else {
      this.fretboardView.style.display = 'flex';
      this.pocketView.style.display = 'none';
      viewLabel.textContent = 'Mobile Pocket View';
      viewIcon.textContent = '📱';
    }
  }

  applyRagaFilter(ragaId) {
    const found = RAGA_LIBRARY.find(r => r.id === ragaId);
    this.selectedRaga = found || null;

    if (found) {
      this.ragaDesc.textContent = `${found.description} | Aarohanam: ${found.aarohanam}`;
      this.ragaSwaraCount.textContent = `${found.swaras.length} Swaras`;
    } else {
      this.ragaDesc.textContent = 'Highlights active swaras on frets.';
      this.ragaSwaraCount.textContent = 'All Swaras';
    }

    document.querySelectorAll('.fret-node, .swara-touch-card').forEach((node) => {
      const fret = parseInt(node.dataset.fret);
      const isAllowed = isFretInRaga(fret, found ? found.swaras : null);

      if (found && isAllowed) {
        node.classList.add('raga-highlight');
      } else {
        node.classList.remove('raga-highlight');
      }
    });

    document.querySelectorAll('.fret-column').forEach((col) => {
      const fret = parseInt(col.dataset.fret);
      const isAllowed = isFretInRaga(fret, found ? found.swaras : null);
      if (found && isAllowed) {
        col.classList.add('active-raga-swara');
      } else {
        col.classList.remove('active-raga-swara');
      }
    });
  }

  toggleLesson(lessonId) {
    if (this.activeLesson && this.activeLesson.id === lessonId) {
      this.activeLesson = null;
      this.tutorPrompt.textContent = '';
      this.toggleTutorBtn.textContent = 'Start';
      this.toggleTutorBtn.classList.remove('btn-active');
      this.clearPrompts();
      return;
    }

    const found = SONG_LESSONS.find(l => l.id === lessonId);
    if (!found) return;

    this.activeLesson = found;
    this.tutorStepIndex = 0;
    this.tutorScore = 0;
    this.tutorScoreEl.textContent = 'Score: 0';
    this.toggleTutorBtn.textContent = 'Stop Lesson';
    this.toggleTutorBtn.classList.add('btn-active');

    const matchedRaga = RAGA_LIBRARY.find(r => r.name.toLowerCase().includes(found.raga.toLowerCase().split(' ')[0]));
    if (matchedRaga) {
      this.ragaSelect.value = matchedRaga.id;
      this.applyRagaFilter(matchedRaga.id);
    }

    this.updateTutorPrompt();
  }

  updateTutorPrompt() {
    if (!this.activeLesson) return;

    if (this.tutorStepIndex >= this.activeLesson.notes.length) {
      this.tutorPrompt.innerHTML = `🎉 Lesson Completed! Final Score: ${this.tutorScore}`;
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      setTimeout(() => this.toggleLesson(this.activeLesson.id), 4000);
      return;
    }

    const note = this.activeLesson.notes[this.tutorStepIndex];
    this.tutorPrompt.innerHTML = `Play: <span style="color:#ffd700; font-size:1rem;">${note.swara}</span> (${note.lyrics}) • Step ${this.tutorStepIndex + 1}/${this.activeLesson.notes.length}`;

    this.clearPrompts();
    document.querySelectorAll(`.fret-column[data-fret="${note.fret}"]`).forEach(col => {
      col.classList.add('active-target-prompt');
    });

    // Auto set LH position to prompt fret for convenience
    this.setLHPosition(note.fret, note.string);
  }

  checkLessonStep(stringIdx, fret) {
    if (!this.activeLesson) return;

    const currentNote = this.activeLesson.notes[this.tutorStepIndex];
    if (fret === currentNote.fret) {
      this.tutorScore += 10;
      this.tutorScoreEl.textContent = `Score: ${this.tutorScore}`;
      this.tutorStepIndex++;
      this.updateTutorPrompt();
    }
  }

  clearPrompts() {
    document.querySelectorAll('.active-target-prompt').forEach(el => el.classList.remove('active-target-prompt'));
  }

  setupVisualizer() {
    const canvas = this.visualizerCanvas;
    const ctx = canvas.getContext('2d');

    const render = () => {
      requestAnimationFrame(render);

      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (!this.audio.ctx) return;

      const now = performance.now() * 0.003;
      ctx.beginPath();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.75)';

      for (let x = 0; x < canvas.width; x += 4) {
        const y = canvas.height / 2 + Math.sin(x * 0.02 + now) * 12 * Math.cos(now * 0.5);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    render();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.veenaApp = new VeenaApp();
});
