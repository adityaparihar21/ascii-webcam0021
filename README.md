# 📸 Pro ASCII Webcam

A highly aesthetic, hardware-accelerated real-time ASCII webcam application built with HTML5 Canvas and JavaScript. It runs directly in your browser with a premium "Glassmorphism" UI and buttery-smooth 60 FPS performance.

## ✨ Features

- **Live ASCII Rendering**: Converts your webcam feed into text characters in real time.
- **Photo Booth Mode**: Click the center camera button to take an ASCII selfie (with a screen flash effect) and download it instantly as a `.png`.
- **4 Color Modes**:
  - `MATRIX` (Sleek light grey/white aesthetic)
  - `BW` (Pure Black & White)
  - `RETRO` (Amber terminal look)
  - `COLOR` (Full RGB per-pixel coloring based on your webcam feed)
- **Customizable Charsets**: Switch between `SIMPLE`, `COMPLEX`, `BINARY`, and `BLOCKS` characters.
- **Real-Time Sliders**: Adjust font size, gain (brightness), and contrast on the fly.
- **Collapsible UI**: Minimize the settings panel out of the way for an uninterrupted full-screen view.

## 🚀 How to Run

Because this is a static web app, no installation is required!

1. Clone or download this repository.
2. Open `index.html` in any modern web browser (Chrome, Safari, Firefox, Edge).
3. Click **"Allow"** when the browser asks for camera permissions.
4. Enjoy!

## 🛠️ Technologies Used

- **HTML5 `<canvas>`**: For ultra-fast pixel processing and text rendering.
- **Vanilla JavaScript**: Zero dependencies. Uses the `navigator.mediaDevices.getUserMedia` API.
- **CSS3**: Backdrop filters for the glass effect, CSS variables, and flexbox layouts.

## 💡 Hosting on GitHub Pages

Since this project is pure HTML/CSS/JS, you can host it entirely for free on GitHub Pages!

1. Go to your repository settings on GitHub.
2. Click on **Pages** in the left sidebar.
3. Under "Source", select the `main` branch.
4. Click **Save**. Within a minute, your ASCII webcam will be live on the internet!
