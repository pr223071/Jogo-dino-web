const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreElement = document.getElementById("score");
const scoreBar = document.getElementById("scoreBar");
const speedBar = document.getElementById("speedBar");
const bestBar = document.getElementById("bestBar");
const restartBtn = document.getElementById("restartBtn");
const diorginisBtn = document.getElementById("diorginisBtn");
const overlay = document.getElementById("overlay");
const overlayScore = document.getElementById("overlayScore");

const groundY = 220;
const gravity = 0.8;

let score = 0;
let bestScore = Number(localStorage.getItem("bestScore")) || 0;
let speed = 6;
let gameOver = false;
let obstacleTimer = 0;
let obstacleInterval = 95;
let diorginisMode = false;
let cTimer = 0;

const dino = {
  x: 80,
  y: groundY,
  width: 42,
  height: 42,
  velocityY: 0,
  jumping: false
};

const obstacles = [];
const cLetters = [];

bestBar.textContent = bestScore;

function jump() {
  if (gameOver) {
    restartGame();
    return;
  }

  if (!dino.jumping) {
    dino.velocityY = -14;
    dino.jumping = true;
  }
}

function toggleDiorginisMode() {
  diorginisMode = !diorginisMode;

  diorginisBtn.textContent = diorginisMode ? "Diorginis ativado!" : "Modo Diorginis";
  diorginisBtn.classList.toggle("active", diorginisMode);
  document.body.classList.toggle("diorginis-mode", diorginisMode);

  if (diorginisMode && !gameOver) {
    createCLetter();
    createCLetter();
    createObstacle();
  }
}

function createObstacle() {
  const height = Math.random() > 0.5 ? 38 : 52;
  const width = Math.random() > 0.5 ? 24 : 32;

  obstacles.push({
    x: canvas.width,
    y: groundY + dino.height - height,
    width,
    height
  });
}

function createCLetter() {
  const size = Math.floor(Math.random() * 18) + 28;

  cLetters.push({
    x: canvas.width + Math.random() * 120,
    y: 35 + Math.random() * 150,
    size,
    speed: 9 + Math.random() * 5
  });
}

function updateScore() {
  score++;
  scoreElement.textContent = score;
  scoreBar.textContent = score;

  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem("bestScore", bestScore);
    bestBar.textContent = bestScore;
  }
}

function updateSpeed() {
  if (diorginisMode) {
    speed = 11 + Math.floor(score / 250);
    obstacleInterval = Math.max(30, 60 - Math.floor(score / 100));
  } else {
    speed = 6 + Math.floor(score / 400);
    obstacleInterval = Math.max(55, 95 - Math.floor(score / 120));
  }

  speedBar.textContent = (speed / 6).toFixed(1) + "×";
}

function checkCollision(obstacle) {
  return (
    dino.x < obstacle.x + obstacle.width &&
    dino.x + dino.width > obstacle.x &&
    dino.y < obstacle.y + obstacle.height &&
    dino.y + dino.height > obstacle.y
  );
}

function finishGame() {
  if (gameOver) return;

  gameOver = true;

  if (typeof salvarPontuacao === "function") {
    salvarPontuacao(score);
  }

  overlayScore.textContent = diorginisMode
    ? "Pontuação final no Modo Diorginis: " + score
    : "Pontuação final: " + score;

  overlay.style.display = "grid";
}

function restartGame() {
  score = 0;
  speed = diorginisMode ? 11 : 6;
  obstacleTimer = 0;
  obstacleInterval = diorginisMode ? 60 : 95;
  cTimer = 0;
  gameOver = false;

  dino.y = groundY;
  dino.velocityY = 0;
  dino.jumping = false;

  obstacles.length = 0;
  cLetters.length = 0;

  scoreElement.textContent = "0";
  scoreBar.textContent = "0";
  speedBar.textContent = diorginisMode ? "1.8×" : "1.0×";
  overlay.style.display = "none";
}

function updateDino() {
  dino.velocityY += gravity;
  dino.y += dino.velocityY;

  if (dino.y >= groundY) {
    dino.y = groundY;
    dino.velocityY = 0;
    dino.jumping = false;
  }
}

function updateObstacles() {
  obstacleTimer++;

  if (obstacleTimer >= obstacleInterval) {
    createObstacle();
    obstacleTimer = 0;
  }

  for (const obstacle of obstacles) {
    obstacle.x -= speed;

    if (checkCollision(obstacle)) {
      finishGame();
    }
  }

  while (obstacles.length > 0 && obstacles[0].x + obstacles[0].width < 0) {
    obstacles.shift();
  }
}

function updateCLetters() {
  if (!diorginisMode) return;

  cTimer++;

  if (cTimer >= 22) {
    createCLetter();
    cTimer = 0;
  }

  for (const letter of cLetters) {
    letter.x -= letter.speed;

    const hitbox = {
      x: letter.x,
      y: letter.y - letter.size,
      width: letter.size,
      height: letter.size
    };

    if (checkCollision(hitbox)) {
      finishGame();
    }
  }

  while (cLetters.length > 0 && cLetters[0].x < -80) {
    cLetters.shift();
  }
}

function update() {
  if (gameOver) return;

  updateDino();
  updateObstacles();
  updateCLetters();
  updateScore();
  updateSpeed();
}

function drawBackground() {
  ctx.fillStyle = diorginisMode ? "#fff7ed" : "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = diorginisMode ? "#dc2626" : "#d1d5db";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, groundY + dino.height);
  ctx.lineTo(canvas.width, groundY + dino.height);
  ctx.stroke();

  ctx.fillStyle = diorginisMode ? "#fecaca" : "#bbf7d0";
  ctx.fillRect(0, groundY + dino.height + 2, canvas.width, 20);
}

function drawDino() {
  ctx.fillStyle = diorginisMode ? "#b91c1c" : "#16a34a";
  ctx.fillRect(dino.x, dino.y, dino.width, dino.height);

  ctx.fillStyle = diorginisMode ? "#facc15" : "#14532d";
  ctx.fillRect(dino.x + 26, dino.y + 8, 6, 6);

  ctx.fillStyle = diorginisMode ? "#7f1d1d" : "#166534";
  ctx.fillRect(dino.x + 8, dino.y + 32, 8, 10);
  ctx.fillRect(dino.x + 26, dino.y + 32, 8, 10);
}

function drawObstacles() {
  for (const obstacle of obstacles) {
    ctx.fillStyle = diorginisMode ? "#111827" : "#7f1d1d";
    ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);

    ctx.fillStyle = diorginisMode ? "#dc2626" : "#ef4444";
    ctx.fillRect(obstacle.x + 4, obstacle.y + 6, obstacle.width - 8, 6);
  }
}

function drawCLetters() {
  if (!diorginisMode) return;

  ctx.font = "900 42px Arial";
  ctx.fillStyle = "#dc2626";
  ctx.strokeStyle = "#7f1d1d";
  ctx.lineWidth = 2;

  for (const letter of cLetters) {
    ctx.font = "900 " + letter.size + "px Arial";
    ctx.strokeText("C", letter.x, letter.y);
    ctx.fillText("C", letter.x, letter.y);
  }
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBackground();
  drawCLetters();
  drawDino();
  drawObstacles();
}

function gameLoop() {
  update();
  render();
  requestAnimationFrame(gameLoop);
}

document.addEventListener("keydown", function (event) {
  if (event.code === "Space" || event.code === "ArrowUp") {
    event.preventDefault();
    jump();
  }
});

canvas.addEventListener("touchstart", function (event) {
  event.preventDefault();
  jump();
});

canvas.addEventListener("click", jump);

restartBtn.addEventListener("click", restartGame);

if (diorginisBtn) {
  diorginisBtn.addEventListener("click", toggleDiorginisMode);
}

gameLoop();