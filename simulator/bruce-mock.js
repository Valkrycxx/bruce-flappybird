(function() {
  var canvas = document.getElementById('screen');
  var ctx = canvas.getContext('2d');

  var width = 240;
  var height = 135;

  var keysDown = {};
  var textColor = '#ffffff';

  function numToHexColor(num) {
    if (typeof num === 'string') return num;
    var hex = Number(num).toString(16);
    while (hex.length < 6) hex = '0' + hex;
    return '#' + hex;
  }

  window.display = {
    width: function() { return width; },
    height: function() { return height; },
    color: function(r, g, b) {
      return (r << 16) | (g << 8) | b;
    },
    fillScreen: function(c) {
      ctx.fillStyle = numToHexColor(c);
      ctx.fillRect(0, 0, width, height);
    },
    fill: function(c) {
      this.fillScreen(c);
    },
    drawFillRect: function(x, y, w, h, c) {
      ctx.fillStyle = numToHexColor(c);
      ctx.fillRect(x, y, w, h);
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
    setTextColor: function(c) {
      textColor = numToHexColor(c);
    },
    drawString: function(txt, x, y) {
      ctx.fillStyle = textColor;
      ctx.font = 'bold 11px monospace';
      ctx.textBaseline = 'top';
      ctx.fillText(txt, x, y);
    },
    drawText: function(txt, x, y, size, c) {
      ctx.fillStyle = numToHexColor(c);
      ctx.font = (size === 2 ? 'bold 12px monospace' : '9px monospace');
      ctx.textBaseline = 'top';
      ctx.fillText(txt, x, y);
    },
    update: function() {},
    flush: function() {}
  };

  window.keyboard = {
    getKeysPressed: function() {
      var arr = [];
      if (keysDown['Space'] || keysDown[' ']) arr.push(' ');
      if (keysDown['KeyW'] || keysDown['w']) arr.push('w');
      return arr;
    },
    getSelPress: function() {
      return !!keysDown['Enter'];
    },
    getEscPress: function() {
      return !!keysDown['Escape'];
    },
    isPressed: function(k) {
      if (k === 32 || k === ' ' || k === 'Space') return !!keysDown['Space'] || !!keysDown[' '];
      if (k === 13 || k === 'Enter') return !!keysDown['Enter'];
      return !!keysDown[k];
    },
    getPressed: function() {
      return keysDown['Space'] || keysDown['Enter'] || keysDown['ArrowUp'] || keysDown['KeyW'];
    }
  };

  window.delay = function(ms) {};

  window.addEventListener('keydown', function(e) {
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
    keysDown['Space'] = true;
    setTimeout(function() { keysDown['Space'] = false; }, 100);
  });

  canvas.addEventListener('touchstart', function(e) {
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
