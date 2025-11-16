// Canvas setup
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

canvas.width = 800;
canvas.height = 600;

let keys = {};
let mouse = { x: 0, y: 0, down: false };

document.addEventListener("keydown", (e) => (keys[e.key] = true));
document.addEventListener("keyup", (e) => (keys[e.key] = false));

canvas.addEventListener("mousedown", () => (mouse.down = true));
canvas.addEventListener("mouseup", () => (mouse.down = false));
canvas.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = e.clientX - rect.left;
  mouse.y = e.clientY - rect.top;
});

// Player
let player = {
  x: canvas.width / 2,
  y: canvas.height / 2,
  speed: 250,
  r: 15,
  hp: 5,
  fireCooldown: 0,
};

let bullets = [];
let enemies = [];
let score = 0;
let spawnTimer = 0;

// Functions
function spawnEnemy() {
  let side = Math.floor(Math.random() * 4);
  let x, y;

  if (side === 0) {
    x = Math.random() * canvas.width;
    y = -20;
  } else if (side === 1) {
    x = canvas.width + 20;
    y = Math.random() * canvas.height;
  } else if (side === 2) {
    x = Math.random() * canvas.width;
    y = canvas.height + 20;
  } else {
    x = -20;
    y = Math.random() * canvas.height;
  }

  enemies.push({
    x,
    y,
    r: 18,
    speed: 60 + Math.random() * 40,
  });
}

function update(dt) {
  // Player movement
  let dx = 0,
    dy = 0;
  if (keys["w"] || keys["ArrowUp"]) dy = -1;
  if (keys["s"] || keys["ArrowDown"]) dy = 1;
  if (keys["a"] || keys["ArrowLeft"]) dx = -1;
  if (keys["d"] || keys["ArrowRight"]) dx = 1;

  if (dx !== 0 || dy !== 0) {
    let len = Math.hypot(dx, dy);
    dx /= len;
    dy /= len;

    player.x += dx * player.speed * dt;
    player.y += dy * player.speed * dt;
  }

  player.x = Math.max(player.r, Math.min(canvas.width - player.r, player.x));
  player.y = Math.max(player.r, Math.min(canvas.height - player.r, player.y));

  // Shooting
  player.fireCooldown -= dt;

  if (mouse.down && player.fireCooldown <= 0) {
    let angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);

    bullets.push({
      x: player.x,
      y: player.y,
      vx: Math.cos(angle) * 500,
      vy: Math.sin(angle) * 500,
      r: 5,
    });

    player.fireCooldown = 0.15;
  }

  // Bullets update
  for (let i = bullets.length - 1; i >= 0; i--) {
    let b = bullets[i];
    b.x += b.vx * dt;
    b.y += b.vy * dt;

    if (
      b.x < -10 ||
      b.x > canvas.width + 10 ||
      b.y < -10 ||
      b.y > canvas.height + 10
    ) {
      bullets.splice(i, 1);
    }
  }

  // Enemies update
  enemies.forEach((e, i) => {
    let angle = Math.atan2(player.y - e.y, player.x - e.x);
    e.x += Math.cos(angle) * e.speed * dt;
    e.y += Math.sin(angle) * e.speed * dt;

    // Enemy hits player
    if (Math.hypot(player.x - e.x, player.y - e.y) < player.r + e.r) {
      enemies.splice(i, 1);
      player.hp--;

      if (player.hp <= 0) {
        alert("GAME OVER! Score: " + score);
        restartGame();
      }
    }
  });

  // Bullet hits enemy
  for (let i = enemies.length - 1; i >= 0; i--) {
    for (let j = bullets.length - 1; j >= 0; j--) {
      let e = enemies[i];
      let b = bullets[j];

      if (Math.hypot(e.x - b.x, e.y - b.y) < e.r + b.r) {
        bullets.splice(j, 1);
        enemies.splice(i, 1);
        score += 10;
        break;
      }
    }
  }

  // Spawn control
  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    spawnEnemy();
    spawnTimer = 1 - Math.min(0.7, score / 500);
  }
}

function restartGame() {
  player.x = canvas.width / 2;
  player.y = canvas.height / 2;
  player.hp = 5;
  bullets = [];
  enemies = [];
  score = 0;
  spawnTimer = 0;
}

function render() {
  ctx.fillStyle = "#111";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Bullets
  ctx.fillStyle = "yellow";
  bullets.forEach((b) => {
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Player
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(Math.atan2(mouse.y - player.y, mouse.x - player.x));
  ctx.fillStyle = "lime";
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(-10, 10);
  ctx.lineTo(-10, -10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Enemies
  ctx.fillStyle = "red";
  enemies.forEach((e) => {
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
    ctx.fill();
  });

  // UI
  ctx.fillStyle = "white";
  ctx.font = "20px Arial";
  ctx.fillText("Score: " + score, 10, 25);
  ctx.fillText("HP: " + player.hp, 10, 50);
}

let lastTime = 0;

function gameLoop(timestamp) {
  let dt = (timestamp - lastTime) / 1000;
  lastTime = timestamp;

  if (dt > 0.1) dt = 0.1;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
