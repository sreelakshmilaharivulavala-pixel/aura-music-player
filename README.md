# AURA Music Player 🎵

A **premium, glassmorphism-style music player** built with vanilla HTML, CSS, and JavaScript. No frameworks, no dependencies — fully client-side.

![AURA Sound Banner](assets/album1.png)

---

## ✨ Features

- 🎨 **Glassmorphism UI** — Frosted glass cards, glowing orbs, animated background
- 🌙 **Dark Theme** — Deep navy with neon purple, cyan, and pink accents
- 🎵 **Full Playback Controls** — Play, Pause, Next, Previous, Autoplay
- 🔀 **Shuffle Mode** — Randomised track selection
- 🔁 **Repeat Modes** — Off → Repeat All → Repeat One
- ❤️ **Like / Favorite** — Animated heart burst on like
- 📊 **Interactive Progress Bar** — Click-to-seek, drag handle, remaining time
- 🔊 **Volume Controls** — Adaptive icon (High / Medium / Low / Muted) with smooth crossfade
- 📋 **Playlist Sidebar** — Active highlight, auto-scroll, mini equalizer animation
- 🕐 **Recently Played** — Auto-tracked, clearable history
- 🪟 **Mini Player** — Slides up when you scroll down the page
- ⌨️ **Keyboard Shortcuts** — Full shortcut strip

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Space` | Play / Pause |
| `←` / `→` | Previous / Next |
| `M` | Mute / Unmute |
| `S` | Toggle Shuffle |
| `R` | Cycle Repeat (Off → All → One) |
| `F` | Toggle Favorite |

---

## 📁 Project Structure

```
aura-music-player/
├── index.html          # Main markup
├── style.css           # All styles (glassmorphism, animations, responsive)
├── app.js              # Full client-side logic
└── assets/
    ├── album1.png      # Synthwave cover
    ├── album2.png      # Lofi Chill cover
    ├── album3.png      # Cyberpunk cover
    ├── album4.png      # Deep House cover
    ├── album5.png      # Synthpop cover
    └── music/
        ├── song1.mp3   # Midnight City Lights
        ├── song2.mp3   # Celestial Drift
        ├── song3.mp3   # Cybernetic Pulse
        ├── song4.mp3   # Solar Flares
        └── song5.mp3   # Starlight Echoes
```

---

## 🚀 Getting Started

### Run locally

```bash
# Using Python (no install needed)
python -m http.server 8080
```

Then open [http://localhost:8080](http://localhost:8080) in your browser.

> ⚠️ Must be served via HTTP (not opened as a file) so audio files load correctly.

---

## 📱 Responsive Layout

| Viewport | Layout |
|----------|--------|
| Desktop (≥ 1025px) | Player + Playlist side by side |
| Tablet (641–1024px) | Playlist stacks below player |
| Mobile (≤ 640px) | Single column, touch-friendly controls |

---

## 🛠️ Tech Stack

- **HTML5** — Semantic markup, native `<audio>` element
- **CSS3** — Custom properties, `clamp()`, `backdrop-filter`, keyframe animations
- **Vanilla JavaScript** — No frameworks, no build step

---

## 📄 License

MIT — free to use and modify.

---

Made with ❤️ by [sreelakshmilaharivulavala-pixel](https://github.com/sreelakshmilaharivulavala-pixel)
