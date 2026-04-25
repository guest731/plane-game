const canvas = document.getElementById('battleCanvas');
const ctx = canvas.getContext('2d');
const hpFill = document.getElementById('hp-bar-fill');
const hpText = document.getElementById('hp-text');
const overlay = document.getElementById('overlay');
const retryMenu = document.getElementById('retry-menu');
const retryBtn = document.getElementById('btn-retry');

canvas.width = 280;
canvas.height = 280;

// 1. Initial State
let soul = { x: 140, y: 140, size: 7, speed: 4, hp: 20, maxHp: 20 };
let bullets = [];
let frameCount = 0;
let gameActive = false;
const keys = {};

// 2. Input Handling
window.addEventListener('keydown', e => { keys[e.key] = true; });
window.addEventListener('keyup', e => { keys[e.key] = false; });

// 3. Start & Retry Logic
overlay.addEventListener('click', startGame);
retryBtn.addEventListener('click', startGame);

function startGame() {
  soul.hp = 20; soul.x = 140; soul.y = 140; bullets = []; frameCount = 0;
  hpFill.style.width = "100%"; hpText.innerText = "HP 20 / 20";
  overlay.style.display = 'none'; retryMenu.style.display = 'none';
  gameActive = true; 
  requestAnimationFrame(loop);
}

function spawnBullet() {
  const side = Math.floor(Math.random() * 4);
  let x, y, vx, vy;
  if (side === 0) { x = Math.random() * canvas.width; y = -10; vx = (Math.random()-0.5)*2; vy = 3; }
  else if (side === 1) { x = Math.random() * canvas.width; y = canvas.height+10; vx = (Math.random()-0.5)*2; vy = -3; }
  else if (side === 2) { x = -10; y = Math.random() * canvas.height; vx = 3; vy = (Math.random()-0.5)*2; }
  else { x = canvas.width+10; y = Math.random() * canvas.height; vx = -3; vy = (Math.random()-0.5)*2; }
  bullets.push({ x, y, vx, vy, size: 4 });
}

function update() {
  // Move Heart
  if ((keys['ArrowUp'] || keys['w']) && soul.y > soul.size) soul.y -= soul.speed;
  if ((keys['ArrowDown'] || keys['s']) && soul.y < canvas.height - soul.size) soul.y += soul.speed;
  if ((keys['ArrowLeft'] || keys['a']) && soul.x > soul.size) soul.x -= soul.speed;
  if ((keys['ArrowRight'] || keys['d']) && soul.x < canvas.width - soul.size) soul.x += soul.speed;

  // Move & Check Bullets
  bullets.forEach((b, index) => {
    b.x += b.vx; b.y += b.vy;
    if (Math.hypot(b.x - soul.x, b.y - soul.y) < soul.size + b.size) {
      bullets.splice(index, 1);
      soul.hp = Math.max(0, soul.hp - 2);
      hpFill.style.width = (soul.hp / soul.maxHp * 100) + "%";
      hpText.innerText = `HP ${soul.hp} / ${soul.maxHp}`;
    }
  });

  // Remove out of bounds bullets
  bullets = bullets.filter(b => b.x > -50 && b.x < canvas.width + 50 && b.y > -50 && b.y < canvas.height + 50);

  if (soul.hp <= 0) { gameActive = false; retryMenu.style.display = 'flex'; }
  if (frameCount % 12 === 0) spawnBullet();
  frameCount++;
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Draw Soul (Upside down heart)
  ctx.fillStyle = '#ff0000';
  ctx.beginPath();
  ctx.moveTo(soul.x, soul.y + soul.size);
  ctx.lineTo(soul.x - soul.size, soul.y - soul.size/2);
  ctx.lineTo(soul.x + soul.size, soul.y - soul.size/2);
  ctx.fill();

  // Draw Bullets
  ctx.fillStyle = 'white';
  bullets.forEach(b => { ctx.beginPath(); ctx.arc(b.x, b.y, b.size, 0, Math.PI*2); ctx.fill(); });
}

function loop() {
  if (gameActive) {
    update();
    draw();
    requestAnimationFrame(loop);
  }
}