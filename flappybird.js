var display = typeof require !== 'undefined' ? require('display') : window.display;
var keyboard = typeof require !== 'undefined' ? require('keyboard') : window.keyboard;

var SCREEN_W = display.width ? display.width() : 240;
var SCREEN_H = display.height ? display.height() : 135;

var COLOR_SKY = display.color ? display.color(78, 192, 202) : 0x4EC0CA;
var COLOR_GROUND = display.color ? display.color(222, 216, 149) : 0xDED895;
var COLOR_GRASS = display.color ? display.color(115, 191, 46) : 0x73BF2E;
var COLOR_PIPE = display.color ? display.color(116, 191, 46) : 0x74BF2E;
var COLOR_PIPE_DARK = display.color ? display.color(85, 128, 34) : 0x558022;
var COLOR_PIPE_LGT = display.color ? display.color(156, 230, 89) : 0x9CE659;
var COLOR_BIRD = display.color ? display.color(248, 224, 56) : 0xF8E038;
var COLOR_BIRD_ORANGE = display.color ? display.color(248, 88, 32) : 0xF85820;
var COLOR_BIRD_WHITE = display.color ? display.color(255, 255, 255) : 0xFFFFFF;
var COLOR_BLACK = display.color ? display.color(0, 0, 0) : 0x000000;
var COLOR_WHITE = display.color ? display.color(255, 255, 255) : 0xFFFFFF;
var COLOR_RED = display.color ? display.color(224, 60, 60) : 0xE03C3C;
var COLOR_GOLD = display.color ? display.color(248, 192, 0) : 0xF8C000;
var COLOR_BOX = display.color ? display.color(20, 20, 20) : 0x141414;

var STATE_MENU = 0;
var STATE_PLAYING = 1;
var STATE_GAMEOVER = 2;

var state = STATE_MENU;
var score = 0;
var highScore = 0;
var groundX = 0;
var groundH = 20;

var birdX = 45;
var birdY = Math.floor(SCREEN_H / 2);
var birdW = 12;
var birdH = 10;
var birdVy = 0;
var birdGravity = 0.42;
var birdJump = -4.0;
var wingFrame = 0;
var wingTimer = 0;

var pipes = [];
var pipeWidth = 24;
var pipeGap = SCREEN_H > 160 ? 55 : 38;
var pipeSpeed = 2;
var spawnTimer = 0;
var spawnInterval = 65;
var exitGame = 0;

function fillRect(x, y, w, h, color) {
  if (display.drawFillRect) {
    display.drawFillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h), color);
  } else if (display.fillRect) {
    display.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h), color);
  }
}

function drawRect(x, y, w, h, color) {
  if (display.drawRect) {
    display.drawRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h), color);
  } else {
    fillRect(x, y, w, h, color);
  }
}

function drawText(txt, x, y, color) {
  if (display.setTextColor) {
    display.setTextColor(color);
  }
  if (display.drawString) {
    display.drawString(txt, Math.floor(x), Math.floor(y));
  } else if (display.drawText) {
    display.drawText(txt, Math.floor(x), Math.floor(y), 2, color);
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
  var i, p, bottomY, bottomH;
  for (i = 0; i < pipes.length; i++) {
    p = pipes[i];
    fillRect(p.x, 0, pipeWidth, p.topH, COLOR_PIPE);
    fillRect(p.x + 2, 0, 3, p.topH, COLOR_PIPE_LGT);
    drawRect(p.x, 0, pipeWidth, p.topH, COLOR_PIPE_DARK);
    fillRect(p.x - 2, p.topH - 8, pipeWidth + 4, 8, COLOR_PIPE);
    drawRect(p.x - 2, p.topH - 8, pipeWidth + 4, 8, COLOR_PIPE_DARK);

    bottomY = p.topH + pipeGap;
    bottomH = SCREEN_H - groundH - bottomY;
    fillRect(p.x, bottomY, pipeWidth, bottomH, COLOR_PIPE);
    fillRect(p.x + 2, bottomY, 3, bottomH, COLOR_PIPE_LGT);
    drawRect(p.x, bottomY, pipeWidth, bottomH, COLOR_PIPE_DARK);
    fillRect(p.x - 2, bottomY, pipeWidth + 4, 8, COLOR_PIPE);
    drawRect(p.x - 2, bottomY, pipeWidth + 4, 8, COLOR_PIPE_DARK);
  }
}

function drawEnvironment() {
  var gx;
  fillRect(0, 0, SCREEN_W, SCREEN_H - groundH, COLOR_SKY);

  fillRect(20, 15, 30, 8, COLOR_WHITE);
  fillRect(30, 10, 18, 12, COLOR_WHITE);
  fillRect(140, 25, 40, 10, COLOR_WHITE);
  fillRect(155, 18, 20, 14, COLOR_WHITE);

  drawPipes();

  fillRect(0, SCREEN_H - groundH, SCREEN_W, groundH, COLOR_GROUND);
  fillRect(0, SCREEN_H - groundH, SCREEN_W, 3, COLOR_GRASS);
  drawRect(0, SCREEN_H - groundH, SCREEN_W, groundH, COLOR_BLACK);

  for (gx = -groundX; gx < SCREEN_W; gx += 12) {
    fillRect(gx, SCREEN_H - groundH + 5, 6, 2, COLOR_GRASS);
  }
}

function resetGame() {
  birdY = Math.floor((SCREEN_H - groundH) / 2);
  birdVy = 0;
  pipes = [];
  score = 0;
  spawnTimer = 0;
  groundX = 0;
}

function flap() {
  birdVy = birdJump;
  wingFrame = 2;
}

function checkActionInput() {
  var keys, i, k;

  if (keyboard) {
    if (keyboard.getEscPress && keyboard.getEscPress()) {
      exitGame = 1;
      return false;
    }
    if (keyboard.getSelPress && keyboard.getSelPress()) {
      return true;
    }
    if (keyboard.getPrevPress && keyboard.getPrevPress()) {
      return true;
    }
    if (keyboard.getNextPress && keyboard.getNextPress()) {
      return true;
    }
    if (keyboard.getKeysPressed) {
      keys = keyboard.getKeysPressed();
      if (keys && keys.length) {
        for (i = 0; i < keys.length; i++) {
          k = keys[i];
          if (k === ' ' || k === ';' || k === 'w' || k === 'W' || k === 'o' || k === 'O' || k === '\n' || k === '\r') {
            return true;
          }
        }
      }
    }
    if (keyboard.isPressed && (keyboard.isPressed(32) || keyboard.isPressed(13) || keyboard.isPressed(' '))) {
      return true;
    }
    if (keyboard.getPressed && keyboard.getPressed()) {
      return true;
    }
    if (keyboard.getKey && keyboard.getKey() > 0) {
      return true;
    }
  }

  if (typeof button !== 'undefined' && button) {
    if (button.isPressed && (button.isPressed('A') || button.isPressed(0) || button.isPressed())) {
      return true;
    }
    if (button.wasPressed && (button.wasPressed('A') || button.wasPressed())) {
      return true;
    }
    if (button.getPressed && button.getPressed()) {
      return true;
    }
  }

  return false;
}

function step() {
  var isActionPressed = checkActionInput();

  var minTop, maxTop, topH, i, p, j, pipe, inX, inTopPipe, inBottomPipe;

  if (state === STATE_MENU) {
    drawEnvironment();
    drawBird(birdX, birdY, 0);

    drawText("FLAPPY BIRD", Math.floor(SCREEN_W / 2) - 40, 20, COLOR_WHITE);
    drawText("Press M5/Key to Fly", Math.floor(SCREEN_W / 2) - 60, 65, COLOR_WHITE);
    if (highScore > 0) {
      drawText("BEST: " + highScore, Math.floor(SCREEN_W / 2) - 25, 85, COLOR_GOLD);
    }

    if (isActionPressed) {
      resetGame();
      flap();
      state = STATE_PLAYING;
    }
  } else if (state === STATE_PLAYING) {
    birdVy += birdGravity;
    birdY += birdVy;

    wingTimer++;
    if (wingTimer % 4 === 0) {
      wingFrame = (wingFrame + 1) % 3;
    }

    if (isActionPressed) {
      flap();
    }

    groundX = (groundX + pipeSpeed) % 12;

    spawnTimer++;
    if (spawnTimer >= spawnInterval) {
      spawnTimer = 0;
      minTop = 15;
      maxTop = SCREEN_H - groundH - pipeGap - 15;
      topH = Math.floor(Math.random() * (maxTop - minTop)) + minTop;
      pipes.push({
        x: SCREEN_W,
        topH: topH,
        scored: false
      });
    }

    for (i = pipes.length - 1; i >= 0; i--) {
      p = pipes[i];
      p.x -= pipeSpeed;

      if (!p.scored && p.x + pipeWidth < birdX) {
        p.scored = true;
        score = score + 1;
        if (score > highScore) {
          highScore = score;
        }
      }

      if (p.x + pipeWidth < -5) {
        pipes.splice(i, 1);
      }
    }

    if (birdY + birdH >= SCREEN_H - groundH || birdY < 0) {
      state = STATE_GAMEOVER;
    }

    for (j = 0; j < pipes.length; j++) {
      pipe = pipes[j];
      inX = (birdX + birdW > pipe.x) && (birdX < pipe.x + pipeWidth);
      if (inX) {
        inTopPipe = birdY < pipe.topH;
        inBottomPipe = birdY + birdH > pipe.topH + pipeGap;
        if (inTopPipe || inBottomPipe) {
          state = STATE_GAMEOVER;
        }
      }
    }

    drawEnvironment();
    drawBird(birdX, birdY, wingFrame);
    drawText("" + score, Math.floor(SCREEN_W / 2) - 4, 10, COLOR_WHITE);
  } else if (state === STATE_GAMEOVER) {
    drawEnvironment();
    drawBird(birdX, birdY, 1);

    fillRect(Math.floor(SCREEN_W / 2) - 55, 25, 110, 60, COLOR_BOX);
    drawRect(Math.floor(SCREEN_W / 2) - 55, 25, 110, 60, COLOR_WHITE);
    drawText("GAME OVER", Math.floor(SCREEN_W / 2) - 35, 32, COLOR_RED);
    drawText("SCORE: " + score, Math.floor(SCREEN_W / 2) - 30, 50, COLOR_WHITE);
    drawText("BEST:  " + highScore, Math.floor(SCREEN_W / 2) - 30, 63, COLOR_GOLD);

    drawText("Press M5 to Retry", Math.floor(SCREEN_W / 2) - 55, 95, COLOR_WHITE);

    if (isActionPressed) {
      resetGame();
      state = STATE_PLAYING;
      flap();
    }
  }

  if (display.update) display.update();
}

if (typeof window !== 'undefined') {
  window.runBruceGameStep = step;
} else {
  while (!exitGame) {
    step();
    delay(30);
  }
}
