# 🪕 Saraswati Veena Studio — A Carnatic Veena Simulator in the Browser

![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?logo=javascript&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Web Audio API](https://img.shields.io/badge/Web%20Audio-Karplus--Strong-1E88E5)
![GitHub Pages](https://img.shields.io/badge/Live-GitHub%20Pages-222?logo=github)

**[▶ Play it live](https://k-jyothish.github.io/VeenaApp/)**

A playable **Saraswati Veena** (सरस्वती वीणा) in the browser, with no plugins or samples. The sound is synthesised in real time with the **Web Audio API**: Karplus-Strong string modelling, a *Javari* bridge buzz, Kudam body resonance and a Tanpura drone. It includes a raga guide, gamaka pitch bending, a tala metronome, a guided song tutor and a recorder.

<p align="center">
  <img src="docs/screenshot.png" width="90%" alt="Saraswati Veena Studio: 24-fret neck, raga guide, tutor and plucking zone">
</p>

---

## ✨ Features

| | |
|---|---|
| 🎸 **Physical-model sound engine** | Karplus-Strong strings, Javari metallic buzz, Kudam formants, reverb – all synthesised live |
| 🖐️ **Two-hand realism mode** | Left hand picks a fret on the 24-fret neck, right hand plucks one of 4 strings at the bridge |
| ⚡ **Direct touch mode** | Tap any fret to play instantly – ideal for tablets |
| 📱 **Pocket view** | Compact portrait grid of large touch cards, grouped by octave |
| 🎶 **Raga visual guide** | Highlights the allowed swaras for 9 ragas (Mayamalavagowla, Shankarabharanam, Kalyani, Mohanam, Hamsadhvani, Hindolam, Todi, Kharaharapriya, Revati) |
| 〰️ **Gamaka** | Pitch-bend slider, or hold <kbd>Shift</kbd> while playing |
| 📖 **Guided song tutor** | Step-by-step lessons with scoring: *Kunda Gowra*, *Rara Venu*, *Vatapi Ganapatim* |
| 🥁 **Tala engine** | Adi, Rupaka, Misra Chapu and Khanda Chapu with adjustable tempo |
| 🪕 **Tanpura drone + Shruti selector** | 12 tonic options (1 to 7 kattai) |
| 🔴 **Recorder** | Records your performance and downloads it as `.webm` |

## ⌨️ Keyboard controls

| Keys | Action |
|---|---|
| <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> <kbd>F</kbd> <kbd>G</kbd> <kbd>H</kbd> <kbd>J</kbd> <kbd>K</kbd> <kbd>L</kbd> | Middle-octave swaras (Sa → Ni) |
| <kbd>Q</kbd> <kbd>W</kbd> <kbd>E</kbd> <kbd>R</kbd> <kbd>T</kbd> <kbd>Y</kbd> | Upper-octave swaras |
| <kbd>Z</kbd> <kbd>X</kbd> <kbd>C</kbd> <kbd>V</kbd> | Pluck strings 1 – 4 |
| <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> / <kbd>Space</kbd> | Tala side strings / full strum |
| <kbd>Shift</kbd> + key | Gamaka pitch bend |
| <kbd>M</kbd> | Toggle Tanpura drone |

## 🛠️ Tech stack

Vanilla JavaScript (ES modules) · Web Audio API · MediaRecorder API · HTML5 / CSS3 · Vite · canvas-confetti · Lucide icons · GitHub Pages

## 🚀 Run locally

```bash
git clone https://github.com/K-Jyothish/VeenaApp.git
cd VeenaApp
npm install
npm run dev        # http://localhost:5173
```

Build and deploy to GitHub Pages:
```bash
npm run build      # outputs to dist/
npm run deploy     # publishes dist/ to the gh-pages branch
```

## 🗂️ Project structure

```
VeenaApp/
├── index.html
├── src/
│   ├── main.js              # entry point
│   ├── app.js               # UI, input handling, tutor, recorder
│   ├── style.css
│   ├── audio/
│   │   └── veena-synth.js   # Web Audio synthesis engine
│   └── data/
│       ├── swaras.js        # 12-swara system, fret mapping, tonic options
│       ├── ragas.js         # raga library
│       ├── tala.js          # tala patterns + metronome engine
│       └── lessons.js       # song tutor lessons
└── public/images/           # Yali headstock and Kudam artwork
```

## 🔮 Roadmap

- More ragas and lessons, plus a notation (swara) import
- MIDI input / output
- Installable PWA with offline support

## 📜 License

MIT License – see [LICENSE](LICENSE).

---

<p align="center">Built by <a href="https://github.com/K-Jyothish">Jyothish K</a></p>
