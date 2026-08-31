# Bruce Flappy Bird

Classic **Flappy Bird** arcade game built for **Bruce Firmware (BruceJS)** on ESP32 devices!

![Flappy Bird Icon](assets/logo.png)

## 🎮 Features
- **Responsive Layout:** Works smoothly on 240x135 (M5Stack Cardputer, M5StickC Plus/Plus2), 320x240 (CYD, M5Core), and 320x170 (Lilygo T-Embed).
- **Audio Feedback:** Real-time buzzer/speaker audio tones for flap, scoring, and collisions.
- **Score & High Score Tracking:** Keeps track of your current and best score.
- **Multiple Control Schemes:**
  - **M5Stack Cardputer:** Spacebar, Enter, `W`, or `O` to flap.
  - **M5StickC / M5Stick Plus 2:** Button A (Front Button) to flap.
  - **CYD / Touch Devices:** Screen tap to flap.
  - **Lilygo T-Embed:** Encoder click / Button.
- **Zero-Hardware Browser Simulator:** Test the exact BruceJS game script in your web browser before flashing or copying to device!

---

## 🕹️ Try It Locally (Browser Simulator)

You don't need a physical device to play and test this game!

1. Open `simulator/index.html` directly in your browser, or start a local server:
   ```bash
   python3 -m http.server 8000
   ```
2. Navigate to `http://localhost:8000/simulator/`
3. Use the dropdown to test different device screen resolutions (Cardputer, M5Stick, CYD).
4. Press <kbd>Space</kbd> or click the virtual screen to flap!

---

## 📦 How to Install on Bruce Device

1. Download `flappybird.js`.
2. Copy `flappybird.js` onto your device's SD Card or LittleFS in the folder:
   ```
   /BruceJS/Games/Flappy Bird.js
   ```
3. Open Bruce menu -> **Scripts** -> **Games** -> **Flappy Bird**.

---

## 📄 License
MIT License. Created by [Valkrycxx](https://github.com/Valkrycxx).
