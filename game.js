// game.js — estado central del juego
const canvas = document.getElementById( 'game' );
const ctx = canvas.getContext( '2d' );

const PADDLE_BOTTOM_MARGIN = 20;

const state = {
  screen: 'start', // 'start' | 'playing' | 'paused' | 'gameover' | 'victory'
  score: 0,
  highScore: 0, // cargado desde localStorage al iniciar
  lives: 3,
  paddle: { x: ( canvas.width - 162 ) / 2, y: canvas.height - 14 - PADDLE_BOTTOM_MARGIN, w: 162, h: 14, speed: 8 },
  ball: {
    x: 0, y: 0, radius: 8, dx: 0, dy: 0, speed: 5,
    attachedToPaddle: true, // true hasta que se lanza con Space/click
  },
  bricks: [
    // { x, y, w: 32, h: 16, color: 'red', alive: true, exploding: false, explosionFrame: 0, explosionStartedAt: 0 }
  ],
  particles: [
    // { x, y, dx, dy, size, color, life, maxLife }
  ],
};

state.ball.x = state.paddle.x + state.paddle.w / 2;
state.ball.y = state.paddle.y - state.ball.radius;

const HIGH_SCORE_KEY = 'arkanoid:highScore:v1';

function loadHighScore() {
  const stored = Number( localStorage.getItem( HIGH_SCORE_KEY ) );
  return Number.isFinite( stored ) ? stored : 0;
}

function saveHighScoreIfNeeded() {
  if ( state.score > state.highScore ) {
    state.highScore = state.score;
    localStorage.setItem( HIGH_SCORE_KEY, String( state.highScore ) );
  }
}

state.highScore = loadHighScore();

const BRICK_ROWS = 6;
const BRICK_COLS = 13;
const BRICK_W = 32;
const BRICK_H = 16;
const BRICK_MARGIN_X = 32;
const BRICK_MARGIN_TOP = 40;
const BRICK_ROW_COLORS = [ 'red', 'yellow', 'green', 'cyan', 'magenta', 'hotpink' ];

function createBricks() {
  const bricks = [];
  for ( let row = 0; row < BRICK_ROWS; row++ ) {
    for ( let col = 0; col < BRICK_COLS; col++ ) {
      bricks.push( {
        x: BRICK_MARGIN_X + col * BRICK_W,
        y: BRICK_MARGIN_TOP + row * BRICK_H,
        w: BRICK_W,
        h: BRICK_H,
        color: BRICK_ROW_COLORS[ row ],
        alive: true,
        exploding: false,
        explosionFrame: 0,
        explosionStartedAt: 0,
      } );
    }
  }
  return bricks;
}

state.bricks = createBricks();

const PARTICLE_COLORS = {
  red: '#e53935',
  yellow: '#fdd835',
  green: '#43a047',
  cyan: '#00acc1',
  magenta: '#d81b60',
  hotpink: '#ff4081',
};
const PARTICLE_MAX_COUNT = 150;
const PARTICLE_MIN_LIFE = 400;
const PARTICLE_MAX_LIFE = 600;
const PARTICLE_GRAVITY = 0.15;
const PARTICLE_FRAME_MS = 1000 / 60; // asume ~60fps, igual que la física del resto del juego

const keys = { left: false, right: false };

function isLeftKey( key ) {
  return key === 'ArrowLeft' || key === 'a' || key === 'A';
}

function isRightKey( key ) {
  return key === 'ArrowRight' || key === 'd' || key === 'D';
}

function startGame() {
  if ( state.screen !== 'start' ) return;
  state.screen = 'playing';
}

function togglePause() {
  if ( state.screen === 'playing' ) {
    state.screen = 'paused';
  } else if ( state.screen === 'paused' ) {
    state.screen = 'playing';
  }
}

function resetGame() {
  if ( state.screen !== 'gameover' && state.screen !== 'victory' ) return;

  state.score = 0;
  state.lives = 3;
  state.bricks = createBricks();
  state.particles = [];
  state.paddle.x = ( canvas.width - state.paddle.w ) / 2;
  state.paddle.y = canvas.height - state.paddle.h - PADDLE_BOTTOM_MARGIN;
  resetBallToPaddle();
  state.screen = 'start';
}

document.addEventListener( 'keydown', ( e ) => {
  if ( isLeftKey( e.key ) ) keys.left = true;
  if ( isRightKey( e.key ) ) keys.right = true;
  if ( e.key === ' ' ) {
    e.preventDefault();
    if ( state.screen === 'playing' ) launchBall();
  }
  if ( e.key === 'Enter' ) {
    if ( state.screen === 'start' ) startGame();
    if ( state.screen === 'gameover' || state.screen === 'victory' ) resetGame();
  }
  if ( e.key === 'Escape' ) {
    togglePause();
  }
} );

document.addEventListener( 'keyup', ( e ) => {
  if ( isLeftKey( e.key ) ) keys.left = false;
  if ( isRightKey( e.key ) ) keys.right = false;
} );

canvas.addEventListener( 'mousemove', ( e ) => {
  if ( state.screen !== 'playing' ) return;
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const mouseX = ( e.clientX - rect.left ) * scaleX;
  state.paddle.x = mouseX - state.paddle.w / 2;
  clampPaddle();
} );

canvas.addEventListener( 'click', () => {
  if ( state.screen === 'start' ) {
    startGame();
    return;
  }
  if ( state.screen === 'gameover' || state.screen === 'victory' ) {
    resetGame();
    return;
  }
  if ( state.screen === 'playing' ) {
    launchBall();
  }
} );

function clampPaddle() {
  if ( state.paddle.x < 0 ) state.paddle.x = 0;
  if ( state.paddle.x > canvas.width - state.paddle.w ) state.paddle.x = canvas.width - state.paddle.w;
}

const ballBounceSound = new Audio( 'assets/sounds/ball-bounce.mp3' );
const breakSound = new Audio( 'assets/sounds/break-sound.mp3' );

function playBallBounce() {
  ballBounceSound.currentTime = 0;
  ballBounceSound.play();
}

function playBreakSound() {
  breakSound.currentTime = 0;
  breakSound.play();
}

function launchBall() {
  if ( !state.ball.attachedToPaddle ) return;
  state.ball.attachedToPaddle = false;
  state.ball.dx = 0;
  state.ball.dy = -state.ball.speed;
}

function resetBallToPaddle() {
  state.ball.attachedToPaddle = true;
  state.ball.dx = 0;
  state.ball.dy = 0;
  state.ball.x = state.paddle.x + state.paddle.w / 2;
  state.ball.y = state.paddle.y - state.ball.radius;
}

function loseLife() {
  state.lives -= 1;
  resetBallToPaddle();
  if ( state.lives <= 0 ) {
    state.screen = 'gameover';
    saveHighScoreIfNeeded();
  }
}

function updateBall() {
  const ball = state.ball;
  ball.x += ball.dx;
  ball.y += ball.dy;

  if ( ball.y - ball.radius > canvas.height ) {
    loseLife();
    return;
  }

  if ( ball.x - ball.radius <= 0 ) {
    ball.x = ball.radius;
    ball.dx = -ball.dx;
    playBallBounce();
  } else if ( ball.x + ball.radius >= canvas.width ) {
    ball.x = canvas.width - ball.radius;
    ball.dx = -ball.dx;
    playBallBounce();
  }

  if ( ball.y - ball.radius <= 0 ) {
    ball.y = ball.radius;
    ball.dy = -ball.dy;
    playBallBounce();
  }

  checkPaddleCollision();
  checkBrickCollision();
}

const MAX_PADDLE_BOUNCE_ANGLE = Math.PI / 3; // 60°

function checkPaddleCollision() {
  const ball = state.ball;
  const paddle = state.paddle;

  if ( ball.dy <= 0 ) return;
  if ( ball.y + ball.radius < paddle.y ) return;
  if ( ball.y - ball.radius > paddle.y + paddle.h ) return;
  if ( ball.x + ball.radius < paddle.x || ball.x - ball.radius > paddle.x + paddle.w ) return;

  const hitPos = ( ball.x - ( paddle.x + paddle.w / 2 ) ) / ( paddle.w / 2 ); // -1..1
  const clampedHitPos = Math.max( -1, Math.min( 1, hitPos ) );
  const angle = clampedHitPos * MAX_PADDLE_BOUNCE_ANGLE;

  ball.dx = ball.speed * Math.sin( angle );
  ball.dy = -ball.speed * Math.cos( angle );
  ball.y = paddle.y - ball.radius;

  playBallBounce();
}

function spawnParticles( brick ) {
  const count = 6 + Math.floor( Math.random() * 3 ); // 6-8
  const centerX = brick.x + brick.w / 2;
  const centerY = brick.y + brick.h / 2;

  for ( let i = 0; i < count; i++ ) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1 + Math.random() * 2;
    const maxLife = PARTICLE_MIN_LIFE + Math.random() * ( PARTICLE_MAX_LIFE - PARTICLE_MIN_LIFE );

    state.particles.push( {
      x: centerX,
      y: centerY,
      dx: Math.cos( angle ) * speed,
      dy: Math.sin( angle ) * speed,
      size: 2 + Math.random() * 2,
      color: PARTICLE_COLORS[ brick.color ],
      life: maxLife,
      maxLife,
    } );
  }

  if ( state.particles.length > PARTICLE_MAX_COUNT ) {
    state.particles.splice( 0, state.particles.length - PARTICLE_MAX_COUNT );
  }
}

function explodeBrick( brick ) {
  brick.exploding = true;
  brick.explosionStartedAt = performance.now();
  brick.explosionFrame = 0;
  state.score += 10;
  spawnParticles( brick );
  playBreakSound();
}

function checkBrickCollision() {
  const ball = state.ball;

  for ( const brick of state.bricks ) {
    if ( !brick.alive || brick.exploding ) continue;

    const closestX = Math.max( brick.x, Math.min( ball.x, brick.x + brick.w ) );
    const closestY = Math.max( brick.y, Math.min( ball.y, brick.y + brick.h ) );
    const dx = ball.x - closestX;
    const dy = ball.y - closestY;

    if ( dx * dx + dy * dy > ball.radius * ball.radius ) continue;

    const overlapX = ball.radius - Math.abs( dx );
    const overlapY = ball.radius - Math.abs( dy );
    if ( overlapX < overlapY ) {
      ball.dx = -ball.dx;
    } else {
      ball.dy = -ball.dy;
    }

    explodeBrick( brick );
    break;
  }
}

function updateBricks() {
  const now = performance.now();
  state.bricks.forEach( ( brick ) => {
    if ( !brick.exploding ) return;

    const elapsed = now - brick.explosionStartedAt;
    if ( elapsed >= EXPLOSION_DURATION ) {
      brick.alive = false;
      brick.exploding = false;
      return;
    }
    brick.explosionFrame = Math.min( 3, Math.floor( elapsed / ( EXPLOSION_DURATION / 4 ) ) );
  } );
}

function updateParticles() {
  for ( let i = state.particles.length - 1; i >= 0; i-- ) {
    const particle = state.particles[ i ];
    particle.dy += PARTICLE_GRAVITY;
    particle.x += particle.dx;
    particle.y += particle.dy;
    particle.life -= PARTICLE_FRAME_MS;

    if ( particle.life <= 0 ) {
      state.particles.splice( i, 1 );
    }
  }
}

function checkVictory() {
  if ( state.screen === 'gameover' ) return;

  const anyAlive = state.bricks.some( ( brick ) => brick.alive );
  if ( !anyAlive ) {
    state.screen = 'victory';
    saveHighScoreIfNeeded();
  }
}

function update() {
  if ( state.screen !== 'playing' ) return;

  if ( keys.left ) state.paddle.x -= state.paddle.speed;
  if ( keys.right ) state.paddle.x += state.paddle.speed;
  clampPaddle();

  if ( state.ball.attachedToPaddle ) {
    state.ball.x = state.paddle.x + state.paddle.w / 2;
    state.ball.y = state.paddle.y - state.ball.radius;
  } else {
    updateBall();
  }

  updateBricks();
  updateParticles();
  checkVictory();
}

function renderBricks() {
  state.bricks.forEach( ( brick ) => {
    if ( !brick.alive ) return;
    if ( brick.exploding ) {
      const frame = EXPLOSION_FRAMES[ brick.color ][ brick.explosionFrame ];
      drawFrame( ctx, frame, brick.x, brick.y, brick.w, brick.h );
      return;
    }
    drawSprite( ctx, 'block_' + brick.color, brick.x, brick.y, brick.w, brick.h );
  } );
}

function drawParticles() {
  state.particles.forEach( ( particle ) => {
    ctx.globalAlpha = particle.life / particle.maxLife;
    ctx.fillStyle = particle.color;
    ctx.fillRect( particle.x - particle.size / 2, particle.y - particle.size / 2, particle.size, particle.size );
  } );
  ctx.globalAlpha = 1;
}

function renderHUD() {
  ctx.fillStyle = '#fff';
  ctx.font = '16px sans-serif';
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillText( 'Score: ' + state.score, 8, 8 );
  ctx.textAlign = 'left';

  const lifeSize = 16;
  const lifeGap = 6;
  for ( let i = 0; i < state.lives; i++ ) {
    const x = canvas.width - 8 - lifeSize - i * ( lifeSize + lifeGap );
    drawSprite( ctx, 'ball', x, 8, lifeSize, lifeSize );
  }
}

function renderStartOverlay() {
  if ( state.screen !== 'start' ) return;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
  ctx.fillRect( 0, 0, canvas.width, canvas.height );
  ctx.fillStyle = '#fff';
  ctx.font = '24px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText( 'Presiona Enter para jugar', canvas.width / 2, canvas.height / 2 );
  ctx.font = '16px sans-serif';
  ctx.fillText( 'High Score: ' + state.highScore, canvas.width / 2, canvas.height / 2 + 32 );
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function renderPauseOverlay() {
  if ( state.screen !== 'paused' ) return;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
  ctx.fillRect( 0, 0, canvas.width, canvas.height );
  ctx.fillStyle = '#fff';
  ctx.font = '32px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText( 'PAUSA', canvas.width / 2, canvas.height / 2 );
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function renderGameOverOverlay() {
  if ( state.screen !== 'gameover' ) return;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
  ctx.fillRect( 0, 0, canvas.width, canvas.height );
  ctx.fillStyle = '#fff';
  ctx.font = '32px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText( 'GAME OVER', canvas.width / 2, canvas.height / 2 );
  ctx.font = '16px sans-serif';
  ctx.fillText( 'Score: ' + state.score, canvas.width / 2, canvas.height / 2 + 32 );
  ctx.fillText( 'High Score: ' + state.highScore, canvas.width / 2, canvas.height / 2 + 56 );
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function renderVictoryOverlay() {
  if ( state.screen !== 'victory' ) return;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
  ctx.fillRect( 0, 0, canvas.width, canvas.height );
  ctx.fillStyle = '#fff';
  ctx.font = '32px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText( 'VICTORY', canvas.width / 2, canvas.height / 2 );
  ctx.font = '16px sans-serif';
  ctx.fillText( 'Score: ' + state.score, canvas.width / 2, canvas.height / 2 + 32 );
  ctx.fillText( 'High Score: ' + state.highScore, canvas.width / 2, canvas.height / 2 + 56 );
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function render() {
  ctx.clearRect( 0, 0, canvas.width, canvas.height );

  renderBricks();
  drawParticles();
  drawSprite( ctx, 'paddle', state.paddle.x, state.paddle.y, state.paddle.w, state.paddle.h );
  drawSprite( ctx, 'ball', state.ball.x - state.ball.radius, state.ball.y - state.ball.radius, state.ball.radius * 2, state.ball.radius * 2 );
  renderHUD();
  renderStartOverlay();
  renderPauseOverlay();
  renderGameOverOverlay();
  renderVictoryOverlay();
}

function loop() {
  update();
  render();
  requestAnimationFrame( loop );
}

loadSpritesheet( () => {
  requestAnimationFrame( loop );
} );
