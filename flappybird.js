(function() {
  const SCREEN_W = (typeof display !== 'undefined' && display.width) ? display.width() : 240;
  const SCREEN_H = (typeof display !== 'undefined' && display.height) ? display.height() : 135;

  const COLOR_SKY = 0x4EC0CA;
  const COLOR_GROUND = 0xDED895;
  const COLOR_GRASS = 0x73BF2E;
  const COLOR_PIPE = 0x74BF2E;
  const COLOR_PIPE_DARK = 0x558022;
  const COLOR_PIPE_LGT = 0x9CE659;
  const COLOR_BIRD = 0xF8E038;
  const COLOR_BIRD_ORANGE = 0xF85820;
  const COLOR_BIRD_WHITE = 0xFFFFFF;
  const COLOR_BLACK = 0x000000;
  const COLOR_WHITE = 0xFFFFFF;
  const COLOR_RED = 0xE03C3C;
  const COLOR_GOLD = 0xF8C000;

  const STATE_MENU = 0;
  const STATE_PLAYING = 1;
  const STATE_GAMEOVER = 2;

  let state = STATE_MENU;
  let score = 0;
  let highScore = 0;
  let groundX = 0;
  const groundH = 20;

  const bird = {
    x: 45,
    y: SCREEN_H / 2,
    w: 12,
    h: 10,
    vy: 0,
    gravity: 0.38,
    jump: -3.8,
    wingFrame: 0,
    wingTimer: 0
  };

  let pipes = [];
  const pipeWidth = 24;
  const pipeGap = SCREEN_H > 160 ? 55 : 38;
  const pipeSpeed = 1.8;
  let spawnTimer = 0;
  const spawnInterval = 70;

  function playTone(freq, duration) {
    try {
      if (typeof speaker !== 'undefined' && speaker.tone) {
        speaker.tone(freq, duration);
      } else if (typeof sound !== 'undefined' && sound.tone) {
        sound.tone(freq, duration);
      } else if (typeof bruce !== 'undefined' && bruce.beep) {
        bruce.beep(freq, duration);
      }
    } catch (_) {}
  }

  function fillRect(x, y, w, h, color) {
    if (typeof display !== 'undefined' && display.fillRect) {
      display.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h), color);
    }
  }

  function drawRect(x, y, w, h, color) {
    if (typeof display !== 'undefined') {
      if (display.drawRect) {
        display.drawRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h), color);
      } else {
        fillRect(x, y, w, h, color);
      }
    }
  }

  function drawText(txt, x, y, size, color) {
    if (typeof display !== 'undefined') {
      if (display.drawString) {
        display.drawString(txt, Math.floor(x), Math.floor(y), size || 2);
      } else if (display.drawText) {
        display.drawText(txt, Math.floor(x), Math.floor(y), size || 2, color || COLOR_WHITE);
      } else if (display.print) {
        display.print(txt, Math.floor(x), Math.floor(y));
      }
    }
  }

  function renderUpdate() {
    if (typeof display !== 'undefined') {
      if (display.update) display.update();
      else if (display.flush) display.flush();
    }
  }

  function drawBird(x, y, frame) {
    fillRect(x + 2, y, 8, 8, COLOR_BIRD);
    fillRect(x, y + 2, 12, 6, COLOR_BIRD);

    fillRect(x + 7, y + 1, 3, 3, COLOR_BIRD_WHITE);
    fillRect(x + 9, y + 2, 1, 2, COLOR_BLACK);

    fillRect(x + 9, y + 4, 3, 3, COLOR_BIRD_ORANGE);

    if (frame === 0) {
      fillRect(x + 1, y + 4, 4, 2, COLOR_WHITE);
    } else if (frame === 1) {
      fillRect(x + 1, y + 5, 4, 3, COLOR_WHITE);
    } else {
      fillRect(x + 1, y + 2, 4, 3, COLOR_WHITE);
    }

    drawRect(x, y, 12, 9, COLOR_BLACK);
  }

  function drawPipes() {
    for (let i = 0; i < pipes.length; i++) {
      const p = pipes[i];
      fillRect(p.x, 0, pipeWidth, p.topH, COLOR_PIPE);
      fillRect(p.x + 2, 0, 3, p.topH, COLOR_PIPE_LGT);
      drawRect(p.x, 0, pipeWidth, p.topH, COLOR_PIPE_DARK);
      fillRect(p.x - 2, p.topH - 8, pipeWidth + 4, 8, COLOR_PIPE);
      drawRect(p.x - 2, p.topH - 8, pipeWidth + 4, 8, COLOR_PIPE_DARK);

      const bottomY = p.topH + pipeGap;
      const bottomH = SCREEN_H - groundH - bottomY;
      fillRect(p.x, bottomY, pipeWidth, bottomH, COLOR_PIPE);
      fillRect(p.x + 2, bottomY, 3, bottomH, COLOR_PIPE_LGT);
      drawRect(p.x, bottomY, pipeWidth, bottomH, COLOR_PIPE_DARK);
      fillRect(p.x - 2, bottomY, pipeWidth + 4, 8, COLOR_PIPE);
      drawRect(p.x - 2, bottomY, pipeWidth + 4, 8, COLOR_PIPE_DARK);
    }
  }

  function drawEnvironment() {
    fillRect(0, 0, SCREEN_W, SCREEN_H - groundH, COLOR_SKY);

    fillRect(20, 15, 30, 8, COLOR_WHITE);
    fillRect(30, 10, 18, 12, COLOR_WHITE);
    fillRect(140, 25, 40, 10, COLOR_WHITE);
    fillRect(155, 18, 20, 14, COLOR_WHITE);

    drawPipes();

    fillRect(0, SCREEN_H - groundH, SCREEN_W, groundH, COLOR_GROUND);
    fillRect(0, SCREEN_H - groundH, SCREEN_W, 3, COLOR_GRASS);
    drawRect(0, SCREEN_H - groundH, SCREEN_W, groundH, COLOR_BLACK);

    for (let gx = -groundX; gx < SCREEN_W; gx += 12) {
      fillRect(gx, SCREEN_H - groundH + 5, 6, 2, 0xCEAF65);
    }
  }

  function resetGame() {
    bird.y = (SCREEN_H - groundH) / 2;
    bird.vy = 0;
    pipes = [];
    score = 0;
    spawnTimer = 0;
    groundX = 0;
  }

  function flap() {
    bird.vy = bird.jump;
    bird.wingFrame = 2;
    playTone(700, 30);
  }

  function checkActionInput() {
    if (typeof keyboard !== 'undefined') {
      if (keyboard.isPressed && (keyboard.isPressed(32) || keyboard.isPressed(13) || keyboard.isPressed(' '))) return true;
      if (keyboard.getPressed && keyboard.getPressed()) return true;
      if (keyboard.getKey && keyboard.getKey() > 0) return true;
    }

    if (typeof button !== 'undefined') {
      if (button.isPressed && (button.isPressed('A') || button.isPressed(0) || button.isPressed())) return true;
      if (button.wasPressed && (button.wasPressed('A') || button.wasPressed())) return true;
      if (button.getPressed && button.getPressed()) return true;
    }

    if (typeof bruce !== 'undefined') {
      if (bruce.getPressedKey && bruce.getPressedKey() > 0) return true;
      if (bruce.isTouched && bruce.isTouched()) return true;
    }

    return false;
  }

  let wasActionPressed = false;

  function gameLoop() {
    const isActionPressed = checkActionInput();
    const actionJustPressed = isActionPressed && !wasActionPressed;
    wasActionPressed = isActionPressed;

    if (state === STATE_MENU) {
      drawEnvironment();
      drawBird(bird.x, bird.y, 0);

      drawText("FLAPPY BIRD", SCREEN_W / 2 - 50, 20, 2, COLOR_WHITE);
      drawText("Press Space/Btn to Fly", SCREEN_W / 2 - 62, 70, 1, COLOR_WHITE);
      if (highScore > 0) {
        drawText("BEST: " + highScore, SCREEN_W / 2 - 25, 90, 1, COLOR_GOLD);
      }

      if (actionJustPressed) {
        resetGame();
        flap();
        state = STATE_PLAYING;
      }
    } else if (state === STATE_PLAYING) {
      bird.vy += bird.gravity;
      bird.y += bird.vy;

      bird.wingTimer++;
      if (bird.wingTimer % 4 === 0) {
        bird.wingFrame = (bird.wingFrame + 1) % 3;
      }

      if (actionJustPressed) {
        flap();
      }

      groundX = (groundX + pipeSpeed) % 12;

      spawnTimer++;
      if (spawnTimer >= spawnInterval) {
        spawnTimer = 0;
        const minTop = 15;
        const maxTop = SCREEN_H - groundH - pipeGap - 15;
        const topH = Math.floor(Math.random() * (maxTop - minTop)) + minTop;
        pipes.push({
          x: SCREEN_W,
          topH: topH,
          scored: false
        });
      }

      for (let i = pipes.length - 1; i >= 0; i--) {
        const p = pipes[i];
        p.x -= pipeSpeed;

        if (!p.scored && p.x + pipeWidth < bird.x) {
          p.scored = true;
          score++;
          if (score > highScore) highScore = score;
          playTone(1200, 50);
        }

        if (p.x + pipeWidth < -5) {
          pipes.splice(i, 1);
        }
      }

      if (bird.y + bird.h >= SCREEN_H - groundH || bird.y < 0) {
        playTone(200, 200);
        state = STATE_GAMEOVER;
      }

      for (let j = 0; j < pipes.length; j++) {
        const pipe = pipes[j];
        const inX = (bird.x + bird.w > pipe.x) && (bird.x < pipe.x + pipeWidth);
        if (inX) {
          const inTopPipe = bird.y < pipe.topH;
          const inBottomPipe = bird.y + bird.h > pipe.topH + pipeGap;
          if (inTopPipe || inBottomPipe) {
            playTone(200, 200);
            state = STATE_GAMEOVER;
          }
        }
      }

      drawEnvironment();
      drawBird(bird.x, bird.y, bird.wingFrame);
      drawText("" + score, SCREEN_W / 2 - 6, 12, 2, COLOR_WHITE);
    } else if (state === STATE_GAMEOVER) {
      drawEnvironment();
      drawBird(bird.x, bird.y, 1);

      fillRect(SCREEN_W / 2 - 55, 25, 110, 60, 0x111111);
      drawRect(SCREEN_W / 2 - 55, 25, 110, 60, COLOR_WHITE);
      drawText("GAME OVER", SCREEN_W / 2 - 42, 32, 2, COLOR_RED);
      drawText("SCORE: " + score, SCREEN_W / 2 - 30, 52, 1, COLOR_WHITE);
      drawText("BEST:  " + highScore, SCREEN_W / 2 - 30, 65, 1, COLOR_GOLD);

      drawText("Press Space to Retry", SCREEN_W / 2 - 56, 95, 1, COLOR_WHITE);

      if (actionJustPressed) {
        resetGame();
        state = STATE_PLAYING;
        flap();
      }
    }

    renderUpdate();

    if (typeof delay !== 'undefined') {
      delay(30);
    } else if (typeof bruce !== 'undefined' && bruce.delay) {
      bruce.delay(30);
    }
  }

  if (typeof window !== 'undefined') {
    window.runBruceGameStep = gameLoop;
  } else {
    while (true) {
      gameLoop();
    }
  }
})();
