const canvas = document.getElementById('ascii-canvas');
const ctx = canvas.getContext('2d', { alpha: false });
const video = document.createElement('video');
video.setAttribute('playsinline', ''); // Needed for some browsers
const offscreen = document.createElement('canvas');
const offCtx = offscreen.getContext('2d', { willReadFrequently: true });

let charsets = {
    SIMPLE: " .:-=+*#%@",
    COMPLEX: " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$",
    BINARY: " 01",
    BLOCKS: " ░▒▓█"
};

// Application State
let state = {
    fontSize: 12,
    gain: 1.0,
    contrast: 1.0,
    mode: 'MATRIX',
    charset: 'SIMPLE'
};

// UI Elements
const uiPanel = document.getElementById('ui-panel');
const btnToggleSettings = document.getElementById('toggle-settings');
const btnCloseSettings = document.getElementById('close-settings');
const btnCapture = document.getElementById('capture-btn');
const flashDiv = document.getElementById('flash');

const els = {
    font: document.getElementById('font-size'),
    fontVal: document.getElementById('font-val'),
    gain: document.getElementById('gain'),
    gainVal: document.getElementById('gain-val'),
    contrast: document.getElementById('contrast'),
    contrastVal: document.getElementById('contrast-val'),
    modes: document.querySelectorAll('#mode-group button'),
    charsets: document.querySelectorAll('#charset-group button')
};

// Panel minimize/maximize
btnToggleSettings.addEventListener('click', () => {
    uiPanel.classList.remove('minimized');
});

btnCloseSettings.addEventListener('click', () => {
    uiPanel.classList.add('minimized');
});

// Photo Capture
btnCapture.addEventListener('click', () => {
    // Flash effect
    flashDiv.classList.remove('flash-anim');
    void flashDiv.offsetWidth; // trigger reflow
    flashDiv.classList.add('flash-anim');
    
    // Save image
    const dataURL = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataURL;
    
    // Generate filename based on date
    const now = new Date();
    const ts = now.toISOString().replace(/T/, '_').replace(/:/g, '-').split('.')[0];
    a.download = `ASCII_Photo_${ts}.png`;
    
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
});

// Bind UI Interactions
els.font.addEventListener('input', (e) => {
    state.fontSize = parseInt(e.target.value);
    els.fontVal.innerText = state.fontSize + 'px';
    calculateGrid();
});

els.gain.addEventListener('input', (e) => {
    state.gain = parseFloat(e.target.value);
    els.gainVal.innerText = state.gain.toFixed(1);
});

els.contrast.addEventListener('input', (e) => {
    state.contrast = parseFloat(e.target.value);
    els.contrastVal.innerText = state.contrast.toFixed(1);
});

function bindButtonGroup(buttons, stateKey) {
    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state[stateKey] = btn.dataset.val;
        });
    });
}

bindButtonGroup(els.modes, 'mode');
bindButtonGroup(els.charsets, 'charset');

// Grid sizing and metrics
let cols = 0, rows = 0;
let charWidth = 0, charHeight = 0;

function calculateGrid() {
    // Make canvas fill the window
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    ctx.font = `bold ${state.fontSize}px 'JetBrains Mono', monospace`;
    ctx.textBaseline = 'top';
    
    // Measure actual character width
    const metrics = ctx.measureText('M');
    charWidth = metrics.width;
    charHeight = state.fontSize;
    
    // Calculate how many characters fit on screen
    cols = Math.ceil(canvas.width / charWidth);
    rows = Math.ceil(canvas.height / charHeight);
    
    // Resize offscreen canvas for downscaling the video
    offscreen.width = cols;
    offscreen.height = rows;
}

window.addEventListener('resize', calculateGrid);

// Camera Setup
navigator.mediaDevices.getUserMedia({ 
    video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' } 
})
.then(stream => {
    video.srcObject = stream;
    video.play();
    calculateGrid();
    requestAnimationFrame(render);
})
.catch(err => {
    console.error("Camera access denied:", err);
    alert("Please grant camera permissions in your browser to use the ASCII webcam.");
});

// Main Render Loop
function render() {
    if (video.readyState === video.HAVE_ENOUGH_DATA && cols > 0 && rows > 0) {
        
        // Clear main canvas background
        ctx.fillStyle = '#050505';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw video downscaled to our grid dimensions (and mirrored horizontally)
        offCtx.save();
        offCtx.scale(-1, 1);
        offCtx.drawImage(video, -cols, 0, cols, rows);
        offCtx.restore();
        
        const imgData = offCtx.getImageData(0, 0, cols, rows).data;
        const chars = charsets[state.charset];
        const numChars = chars.length;
        
        // Ensure font is set (it resets when canvas resizes)
        ctx.font = `bold ${state.fontSize}px 'JetBrains Mono', monospace`;
        ctx.textBaseline = 'top';
        
        // Set solid color for non-color modes
        if (state.mode === 'MATRIX') ctx.fillStyle = '#e0e0e0';
        else if (state.mode === 'BW') ctx.fillStyle = '#ffffff';
        else if (state.mode === 'RETRO') ctx.fillStyle = '#ffb000';

        let r, g, b, brightness, adjusted;
        let charIndex;
        
        for (let y = 0; y < rows; y++) {
            
            // Highly optimized rendering path for solid color modes
            // We build the entire row as a string and render it in one call
            if (state.mode !== 'COLOR') {
                let rowStr = '';
                for (let x = 0; x < cols; x++) {
                    const i = (y * cols + x) * 4;
                    r = imgData[i];
                    g = imgData[i + 1];
                    b = imgData[i + 2];
                    
                    // Luminance formula
                    brightness = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0;
                    
                    // Contrast and Gain Math
                    adjusted = ((brightness - 0.5) * state.contrast + 0.5) * state.gain;
                    adjusted = Math.max(0, Math.min(1, adjusted)); // Clamp between 0 and 1
                    
                    charIndex = Math.floor(adjusted * (numChars - 1));
                    rowStr += chars[charIndex];
                }
                // Fill the whole row text at once
                ctx.fillText(rowStr, 0, y * charHeight);
            } 
            // Slower path for COLOR mode (must change fillStyle per pixel)
            else {
                for (let x = 0; x < cols; x++) {
                    const i = (y * cols + x) * 4;
                    r = imgData[i];
                    g = imgData[i + 1];
                    b = imgData[i + 2];
                    
                    brightness = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0;
                    adjusted = ((brightness - 0.5) * state.contrast + 0.5) * state.gain;
                    adjusted = Math.max(0, Math.min(1, adjusted));
                    
                    charIndex = Math.floor(adjusted * (numChars - 1));
                    const char = chars[charIndex];
                    
                    // Only draw if it's not a space
                    if (char !== ' ') {
                        ctx.fillStyle = `rgb(${r},${g},${b})`;
                        ctx.fillText(char, x * charWidth, y * charHeight);
                    }
                }
            }
        }
    }
    
    // Request next frame
    requestAnimationFrame(render);
}
