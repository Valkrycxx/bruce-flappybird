(function() {
  const canvas = document.getElementById('screen');
  const ctx = canvas.getContext('2d');

  let width = 240;
  let height = 135;

  const keysDown = {};
  let audioCtx = null;

  function initAudio() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window['webkitAudioContext'];
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
  }

  function numToHexColor(num) {
    if (typeof num === 'string') return num;
    let hex = Number(num).toString(16);
    while (hex.length < 6) hex = '0' + hex;
    return '#' + hex;
  }

  window.display = {
    width: function() { return width; },
    height: function() { return height; },
    fillScreen: function(c) {
      ctx.fillStyle = numToHexColor(c);
      ctx.fillRect(0, 0, width, height);
    },
    fill: function(c) {
      this.fillScreen(c);
    },
    fillRect: function(x, y, w, h, c) {
      ctx.fillStyle = numToHexColor(c);
      ctx.fillRect(x, y, w, h);
    },
    drawRect: function(x, y, w, h, c) {
      ctx.strokeStyle = numToHexColor(c);
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    },
    drawString: function(txt, x, y, size) {
      ctx.fillStyle = '#ffffff';
      ctx.font = (size === 2 ? 'bold 12px monospace' : '9px monospace');
      ctx.textBaseline = 'top';
      ctx.fillText(txt, x, y);
    },
    drawText: function(txt, x, y, size, c) {
      ctx.fillStyle = numToHexColor(c);
      ctx.font = (size === 2 ? 'bold 12px monospace' : '9px monospace');
      ctx.textBaseline = 'top';
      ctx.fillText(txt, x, y);
    },
    print: function(txt, x, y) {
      this.drawString(txt, x, y, 1);
    },
    update: function() {},
    flush: function() {}
  };

  window.keyboard = {
    isPressed: function(k) {
      if (k === 32 || k === ' ' || k === 'Space') return !!keysDown['Space'] || !!keysDown[' '];
      if (k === 13 || k === 'Enter') return !!keysDown['Enter'];
      return !!keysDown[k];
    },
    getPressed: function() {
      return keysDown['Space'] || keysDown['Enter'] || keysDown['ArrowUp'] || keysDown['KeyW'];
    },
    getKey: function() {
      return this.getPressed() ? 32 : 0;
    }
  };

  window.button = {
    isPressed: function() {
      return window.keyboard.getPressed();
    },
    wasPressed: function() {
      return window.keyboard.getPressed();
    },
    getPressed: function() {
      return window.keyboard.getPressed();
    }
  };

  window.speaker = {
    tone: function(freq, durMs) {
      try {
        initAudio();
        if (!audioCtx) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'square';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (durMs / 1000));
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + (durMs / 1000));
      } catch (_) {}
    }
  };

  window.sound = window.speaker;

  window.bruce = {
    getPressedKey: function() { return window.keyboard.getPressed() ? 32 : 0; },
    isTouched: function() { return false; },
    beep: function(freq, dur) { window.speaker.tone(freq, dur); },
    delay: function() {}
  };

  window.delay = function() {};

  window.addEventListener('keydown', function(e) {
    initAudio();
    keysDown[e.code] = true;
    keysDown[e.key] = true;
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'Enter') {
      e.preventDefault();
    }
  });

  window.addEventListener('keyup', function(e) {
    keysDown[e.code] = false;
    keysDown[e.key] = false;
  });

  canvas.addEventListener('mousedown', function() {
    initAudio();
    keysDown['Space'] = true;
    setTimeout(function() { keysDown['Space'] = false; }, 100);
  });

  canvas.addEventListener('touchstart', function(e) {
    initAudio();
    keysDown['Space'] = true;
    setTimeout(function() { keysDown['Space'] = false; }, 100);
    e.preventDefault();
  });

  window.setDeviceResolution = function(w, h) {
    width = w;
    height = h;
    canvas.width = w;
    canvas.height = h;
  };
})();
